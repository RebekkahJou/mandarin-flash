// Pure helpers for scripts/build-dependency-licenses.ts: which packages ship, how each is
// licensed, and grouping libraries that share a license text.

const NODE_MODULES = 'node_modules/';

/**
 * Licenses with no condition to pass a notice on, so apps leave them out: public-domain-like
 * dedications and 0BSD.
 */
const NOTICE_FREE_LICENSES = new Set(['0BSD', 'CC0-1.0', 'Unlicense', 'WTFPL']);

/** A row of scripts/data/maven-licenses.tsv. */
export interface MavenLicenseRule {
  /** A Maven group or group:artifact prefix. */
  prefix: string;
  /** A license id, or "covered" or "omit". */
  license: string;
  /** For a license, its text files; for covered or omit, the reason. */
  detail: string;
}

/** One shipped library and the text that credits it. */
export interface LibraryLicense {
  /** e.g. "react 19.1.0" or "androidx.core:core 1.18.0". */
  library: string;
  license: string;
  text: string;
}

/** Libraries that share one license text, shown together. */
export interface LicenseGroup {
  license: string;
  libraries: string[];
  text: string;
}

/**
 * The package folders (relative to the project, e.g. "node_modules/expo/node_modules/@expo/cli")
 * that a bundle's source map draws code from.
 */
export function packageDirsFromSources(sources: readonly string[]): string[] {
  const dirs = new Set<string>();
  for (const source of sources) {
    const normalized = source.replace(/\\/g, '/');
    const start = normalized.indexOf(NODE_MODULES);
    if (start < 0) continue;
    const relative = normalized.slice(start);
    const lastStart = relative.lastIndexOf(NODE_MODULES);
    const segments = relative.slice(lastStart + NODE_MODULES.length).split('/');
    const nameLength = segments[0].startsWith('@') ? 2 : 1;
    dirs.add(
      relative.slice(0, lastStart + NODE_MODULES.length) + segments.slice(0, nameLength).join('/'),
    );
  }
  return [...dirs].sort();
}

/**
 * The "group:artifact:version" of every library in `gradlew dependencies` output, at the version
 * Gradle resolved (or of the library that replaced it). Version constraints "(c)" and project
 * modules are left out.
 */
export function parseGradleDependencies(output: string): string[] {
  const coordinates = new Set<string>();
  for (const line of output.split(/\r?\n/)) {
    const match = /[+\\]--- (\S+)(?: -> (\S+))?/.exec(line);
    if (!match || line.trimEnd().endsWith('(c)') || match[1] === 'project') continue;
    const replacement = match[2]?.includes(':') ? match[2] : undefined;
    const [group, artifact, requestedVersion] = (replacement ?? match[1]).split(':');
    if (!artifact) continue;
    const version = replacement ? requestedVersion : (match[2] ?? requestedVersion);
    coordinates.add(`${group}:${artifact}:${version}`);
  }
  return [...coordinates].sort();
}

export function parseMavenLicenseTable(text: string): MavenLicenseRule[] {
  return text
    .split(/\r?\n/)
    .filter((line) => line.trim().length > 0 && !line.startsWith('#'))
    .map((line) => {
      const [prefix, license, detail] = line.split('\t');
      return { prefix, license, detail: detail ?? '' };
    });
}

/** The rule with the longest prefix that the name starts with, if any. */
export function ruleForName(
  name: string,
  rules: readonly MavenLicenseRule[],
): MavenLicenseRule | undefined {
  return rules
    .filter((rule) => name.startsWith(rule.prefix))
    .reduce<MavenLicenseRule | undefined>(
      (best, rule) => (!best || rule.prefix.length > best.prefix.length ? rule : best),
      undefined,
    );
}

/** The rule for a "group:artifact:version" coordinate, matched on its group and artifact. */
export function mavenRuleFor(
  coordinate: string,
  rules: readonly MavenLicenseRule[],
): MavenLicenseRule | undefined {
  const [group, artifact] = coordinate.split(':');
  return ruleForName(`${group}:${artifact}`, rules);
}

/** True when the license, or one of an "OR" expression's choices, asks for no notice. */
export function isNoticeFree(licenseExpression: string): boolean {
  return licenseExpression
    .replace(/[()]/g, '')
    .split(/\s+OR\s+/)
    .some((choice) => NOTICE_FREE_LICENSES.has(choice.trim()));
}

/** Groups libraries by identical text, largest groups first, libraries sorted by name. */
export function groupByLicenseText(entries: readonly LibraryLicense[]): LicenseGroup[] {
  const groups = new Map<string, LicenseGroup>();
  for (const entry of entries) {
    const group = groups.get(entry.text) ?? {
      license: entry.license,
      libraries: [],
      text: entry.text,
    };
    if (!group.libraries.includes(entry.library)) group.libraries.push(entry.library);
    groups.set(entry.text, group);
  }
  return [...groups.values()]
    .map((group) => ({ ...group, libraries: [...group.libraries].sort() }))
    .sort(
      (first, second) =>
        second.libraries.length - first.libraries.length ||
        first.libraries[0].localeCompare(second.libraries[0]),
    );
}
