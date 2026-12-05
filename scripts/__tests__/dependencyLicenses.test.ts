/**
 * @jest-environment node
 */
import { readFileSync } from 'node:fs';
import path from 'node:path';

import {
  groupByLicenseText,
  isNoticeFree,
  mavenRuleFor,
  packageDirsFromSources,
  parseGradleDependencies,
  parseMavenLicenseTable,
  ruleForName,
} from '../lib/dependencyLicenses';

describe('packageDirsFromSources', () => {
  it('finds each package a bundle draws code from, nested and scoped ones too', () => {
    expect(
      packageDirsFromSources([
        '/node_modules/react/index.js',
        '/node_modules/react/cjs/react.production.js',
        '../../node_modules/expo/node_modules/@expo/cli/build/a.js',
        'src\\app\\index.tsx',
        '/node_modules/@noble/ed25519/index.js',
      ]),
    ).toEqual([
      'node_modules/@noble/ed25519',
      'node_modules/expo/node_modules/@expo/cli',
      'node_modules/react',
    ]);
  });
});

describe('parseGradleDependencies', () => {
  it('keeps resolved versions and replacements, and skips constraints and projects', () => {
    const output = [
      '+--- org.jetbrains.kotlin:kotlin-stdlib:2.2.10 -> 2.2.20',
      '|    +--- org.jetbrains:annotations:13.0 -> 23.0.0',
      '|    +--- org.jetbrains.kotlin:kotlin-stdlib-jdk7:1.8.0 -> 2.2.10 (c)',
      '+--- project :expo',
      '\\--- androidx.core:core:1.18.0 (*)',
      '+--- com.facebook.react:react-native -> com.facebook.react:react-android:0.88.1',
    ].join('\n');
    expect(parseGradleDependencies(output)).toEqual([
      'androidx.core:core:1.18.0',
      'com.facebook.react:react-android:0.88.1',
      'org.jetbrains.kotlin:kotlin-stdlib:2.2.20',
      'org.jetbrains:annotations:23.0.0',
    ]);
  });
});

describe('Maven license table', () => {
  const rules = parseMavenLicenseTable(
    [
      '# comment',
      'com.facebook.react:hermes-android\tMIT\thermes.txt',
      'com.facebook.react\tcovered\treact-native (npm)',
      'androidx.\tApache-2.0\tapache-2.0.txt',
      '',
    ].join('\n'),
  );

  it('reads rows and skips comments and blank lines', () => {
    expect(rules).toHaveLength(3);
    expect(rules[2]).toEqual({
      prefix: 'androidx.',
      license: 'Apache-2.0',
      detail: 'apache-2.0.txt',
    });
  });

  it('picks the longest matching prefix', () => {
    expect(mavenRuleFor('com.facebook.react:hermes-android:1.0', rules)?.license).toBe('MIT');
    expect(mavenRuleFor('com.facebook.react:react-android:0.88.1', rules)?.license).toBe('covered');
    expect(mavenRuleFor('androidx.core:core:1.18.0', rules)?.license).toBe('Apache-2.0');
    expect(mavenRuleFor('org.example:thing:1', rules)).toBeUndefined();
  });

  it('matches npm package names by prefix too', () => {
    const fallbacks = parseMavenLicenseTable('@react-native/\tnpm:react-native\n');
    expect(ruleForName('@react-native/js-polyfills', fallbacks)?.license).toBe('npm:react-native');
    expect(ruleForName('react-native', fallbacks)).toBeUndefined();
  });

  it('has a row for every library the real table is checked against', () => {
    const table = readFileSync(path.join(__dirname, '..', 'data', 'maven-licenses.tsv'), 'utf8');
    const realRules = parseMavenLicenseTable(table);
    for (const rule of realRules) {
      expect(['covered', 'omit'].includes(rule.license) || rule.detail.endsWith('.txt')).toBe(true);
    }
  });
});

describe('isNoticeFree', () => {
  it.each(['0BSD', 'CC0-1.0', 'Unlicense', '(MIT OR CC0-1.0)'])('is true for %s', (license) => {
    expect(isNoticeFree(license)).toBe(true);
  });

  it.each(['MIT', 'Apache-2.0', 'BSD-3-Clause', '(MIT OR Apache-2.0)', 'ISC'])(
    'is false for %s',
    (license) => {
      expect(isNoticeFree(license)).toBe(false);
    },
  );
});

describe('groupByLicenseText', () => {
  it('lists libraries sharing a text together, biggest group first', () => {
    const groups = groupByLicenseText([
      { library: 'b 1', license: 'MIT', text: 'mit text' },
      { library: 'c 1', license: 'ISC', text: 'isc text' },
      { library: 'a 1', license: 'MIT', text: 'mit text' },
      { library: 'a 1', license: 'MIT', text: 'mit text' },
    ]);
    expect(groups).toEqual([
      { license: 'MIT', libraries: ['a 1', 'b 1'], text: 'mit text' },
      { license: 'ISC', libraries: ['c 1'], text: 'isc text' },
    ]);
  });
});
