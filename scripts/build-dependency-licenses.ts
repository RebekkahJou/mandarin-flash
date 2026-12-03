/**
 * Writes src/ui/dependencyLicenses.json: the license texts of the open-source libraries the
 * Android release build ships, shown on About → Open-source libraries. Run before a release, and
 * after adding, removing or updating a dependency:
 *
 *   npm run build:dependency-licenses
 *
 * It finds what ships rather than what is installed:
 * - JavaScript packages: those the release bundle draws code from (its source map), via
 *   `expo export`;
 * - native modules: those Expo autolinking links into the Android app;
 * - Android (Maven) libraries: the release runtime classpath from Gradle, credited through
 *   scripts/data/maven-licenses.tsv. It stops on a library with no row there.
 * Each npm package is credited with its own LICENSE, NOTICE and third-party license files.
 * Left out, as apps usually do: build tools that never ship, this project's own modules, licenses
 * that ask for no notice (0BSD, CC0, Unlicense), and Google's proprietary SDK terms. Native code
 * none of these lists know about (ncnn, SQLCipher, OpenSSL) and the fonts and OCR models are in
 * src/ui/licenseTexts.json instead.
 */
import { execSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import path from 'node:path';

import type { LibraryLicense } from './lib/dependencyLicenses';
import {
  groupByLicenseText,
  isNoticeFree,
  mavenRuleFor,
  packageDirsFromSources,
  parseGradleDependencies,
  parseMavenLicenseTable,
  ruleForName,
} from './lib/dependencyLicenses';

const PROJECT_ROOT = path.join(__dirname, '..');
const BUNDLE_DIR = path.join(PROJECT_ROOT, 'dist', 'license-bundle');
const ANDROID_BUNDLE_DIR = path.join(BUNDLE_DIR, '_expo', 'static', 'js', 'android');
const LOCAL_MODULES_DIR = path.join(PROJECT_ROOT, 'modules');
const LICENSE_TEXTS_DIR = path.join(__dirname, 'data', 'licenses');
const MAVEN_TABLE_PATH = path.join(__dirname, 'data', 'maven-licenses.tsv');
const NPM_FALLBACKS_PATH = path.join(__dirname, 'data', 'npm-license-fallbacks.tsv');
const NPM_PACKAGE_PREFIX = 'npm:';
const OUTPUT_PATH = path.join(PROJECT_ROOT, 'src', 'ui', 'dependencyLicenses.json');
const LICENSE_FILE_PATTERN = /^(licen[cs]e|copying|notice|third_party_licenses)/i;
const COMMAND_OUTPUT_LIMIT = 64 * 1024 * 1024;

interface PackageJson {
  name: string;
  version: string;
  license?: string;
}

function run(command: string, cwd = PROJECT_ROOT): string {
  return execSync(command, { cwd, encoding: 'utf8', maxBuffer: COMMAND_OUTPUT_LIMIT });
}

function normalizedText(text: string): string {
  return `${text.replace(/\r\n/g, '\n').trim()}\n`;
}

function bundledPackageDirs(): string[] {
  rmSync(BUNDLE_DIR, { recursive: true, force: true });
  run(`npx expo export --platform android --source-maps --output-dir "${BUNDLE_DIR}"`);
  const mapName = readdirSync(ANDROID_BUNDLE_DIR).find((name) => name.endsWith('.map'));
  if (!mapName) throw new Error('expo export wrote no source map');
  const sourceMap = JSON.parse(readFileSync(path.join(ANDROID_BUNDLE_DIR, mapName), 'utf8'));
  return packageDirsFromSources(sourceMap.sources).map((dir) => path.join(PROJECT_ROOT, dir));
}

/** The folder holding the package.json of the package a native module's android folder is in. */
function packageRootOf(dir: string): string {
  let current = dir;
  while (!existsSync(path.join(current, 'package.json'))) {
    const parent = path.dirname(current);
    if (parent === current) throw new Error(`No package.json above ${dir}`);
    current = parent;
  }
  return current;
}

function linkedNativePackageDirs(): string[] {
  const expoModules = JSON.parse(
    run('npx expo-modules-autolinking resolve --platform android --json'),
  ) as { modules: { projects: { sourceDir: string }[] }[] };
  const reactNativeConfig = JSON.parse(
    run('npx expo-modules-autolinking react-native-config --platform android --json'),
  ) as { dependencies: Record<string, { root: string }> };
  return [
    ...expoModules.modules.map((module) => packageRootOf(module.projects[0].sourceDir)),
    ...Object.values(reactNativeConfig.dependencies).map((dependency) => dependency.root),
  ];
}

/** A package's license files, including those in a LICENSES folder. */
function licenseFilesIn(packageDir: string): string[] {
  return readdirSync(packageDir)
    .filter((name) => LICENSE_FILE_PATTERN.test(name))
    .sort()
    .flatMap((name) => {
      const filePath = path.join(packageDir, name);
      if (!statSync(filePath).isDirectory()) return [filePath];
      return readdirSync(filePath)
        .sort()
        .map((inner) => path.join(filePath, inner));
    });
}

/** The repository's license file for a package published without one (npm-license-fallbacks.tsv). */
function fallbackLicenseFiles(packageName: string): string[] {
  const rule = ruleForName(
    packageName,
    parseMavenLicenseTable(readFileSync(NPM_FALLBACKS_PATH, 'utf8')),
  );
  if (!rule) return [];
  const source = rule.license;
  if (!source.startsWith(NPM_PACKAGE_PREFIX)) return [path.join(LICENSE_TEXTS_DIR, source)];
  const sourcePackage = source.slice(NPM_PACKAGE_PREFIX.length);
  return licenseFilesIn(path.join(PROJECT_ROOT, 'node_modules', sourcePackage));
}

function npmLicense(packageDir: string, problems: string[]): LibraryLicense | null {
  const packageJson = JSON.parse(
    readFileSync(path.join(packageDir, 'package.json'), 'utf8'),
  ) as PackageJson;
  const license = packageJson.license ?? 'UNKNOWN';
  if (isNoticeFree(license)) return null;
  const files = licenseFilesIn(packageDir);
  if (files.length === 0) files.push(...fallbackLicenseFiles(packageJson.name));
  if (files.length === 0) {
    problems.push(`${packageJson.name}: no license file (${license})`);
    return null;
  }
  const text = files.map((file) => readFileSync(file, 'utf8')).join('\n\n');
  return {
    library: `${packageJson.name} ${packageJson.version}`,
    license,
    text: normalizedText(text),
  };
}

function npmLicenses(problems: string[]): LibraryLicense[] {
  const dirs = new Set(
    [...bundledPackageDirs(), ...linkedNativePackageDirs()].map((dir) => path.resolve(dir)),
  );
  return [...dirs]
    .filter((dir) => !dir.startsWith(LOCAL_MODULES_DIR))
    .map((dir) => npmLicense(dir, problems))
    .filter((entry): entry is LibraryLicense => entry !== null);
}

function mavenLicenses(problems: string[]): LibraryLicense[] {
  const gradlew = process.platform === 'win32' ? '.\\gradlew.bat' : './gradlew';
  const output = run(
    `${gradlew} :app:dependencies --configuration releaseRuntimeClasspath -q`,
    path.join(PROJECT_ROOT, 'android'),
  );
  const rules = parseMavenLicenseTable(readFileSync(MAVEN_TABLE_PATH, 'utf8'));
  const entries: LibraryLicense[] = [];
  for (const coordinate of parseGradleDependencies(output)) {
    const rule = mavenRuleFor(coordinate, rules);
    if (!rule) {
      problems.push(`${coordinate}: no row in scripts/data/maven-licenses.tsv`);
      continue;
    }
    if (rule.license === 'covered' || rule.license === 'omit') continue;
    const text = rule.detail
      .split(',')
      .map((name) => readFileSync(path.join(LICENSE_TEXTS_DIR, name), 'utf8'))
      .join('\n\n');
    const [group, artifact, version] = coordinate.split(':');
    entries.push({
      library: `${group}:${artifact} ${version}`,
      license: rule.license,
      text: normalizedText(text),
    });
  }
  return entries;
}

function main(): void {
  const problems: string[] = [];
  const entries = [...npmLicenses(problems), ...mavenLicenses(problems)];
  if (problems.length > 0) {
    console.error(`Not written; fix these first:\n${problems.join('\n')}`);
    process.exit(1);
  }
  const groups = groupByLicenseText(entries);
  writeFileSync(OUTPUT_PATH, `${JSON.stringify(groups, null, 2)}\n`);
  // Formatted like the rest of the repository, so a rerun with no changes leaves no diff.
  run(`npx prettier --write "${OUTPUT_PATH}"`);
  const sizeInKilobytes = Math.round(readFileSync(OUTPUT_PATH).length / 1024);
  console.log(
    `Wrote ${entries.length} libraries in ${groups.length} license groups → ${OUTPUT_PATH} (${sizeInKilobytes} KB).`,
  );
}

main();
