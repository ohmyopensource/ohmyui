/**
 * Copyright 2026 The OhMyOpenSource! Authors
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/.
 *
 * SPDX-License-Identifier: MPL-2.0
 */

/**
 * @file package-check.mjs
 * @description Check of the packages as they would be published: the token,
 * JavaScript core and Angular packages are packed with npm, their files and
 * manifests are checked, then they are installed in a new Angular
 * application, which is built once with the lowest versions of Angular and
 * Lucide that the Angular package accepts and once with the latest ones. The
 * check fails if a package has a file too many or too few, if the application
 * does not install or build, or if its bundle holds code of components that
 * it does not use.
 *
 * Usage: node tools/package-check.mjs [--versions minimum,latest] [--keep]
 *
 * - `--versions` chooses the versions to install: `minimum`, `latest` or both.
 * - `--keep` leaves the packages and the applications in the temporary folder.
 *
 * Build the packages first (`pnpm nx run ohmyui-angular:package-check` does
 * it). The applications are installed with npm, from the npm registry.
 */

import { spawnSync } from 'node:child_process';
import {
  copyFileSync,
  existsSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

/* Settings */

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const ANGULAR_DIR = join(ROOT, 'dist/packages/ohmyui-angular');
const CORE_DIR = join(ROOT, 'dist/packages/ohmyui-core-js');
const CORE_SOURCE_DIR = join(ROOT, 'packages/ohmyui-core-js/src');
const TOKENS_DIR = join(ROOT, 'packages/ohmyui-tokens');
const NG_BIN = join(ROOT, 'node_modules/@angular/cli/bin/ng.js');

/** Every file that the token package must contain, and nothing else. */
const TOKEN_FILES = [
  'LICENSE',
  'README.md',
  'package.json',
  'build/css/styles.css',
  'build/css/variables.css',
  'build/css/theme-dark.css',
  'build/css/fonts/fonts.css',
  'build/css/fonts/Outfit-VariableFont_wght.woff2',
  'build/css/fonts/Outfit-OFL.txt',
  'build/css/fonts/Quicksand-VariableFont_wght.woff2',
  'build/css/fonts/Quicksand-OFL.txt',
];

/** Every file that the Angular package must contain, and nothing else. */
const ANGULAR_FILES = [
  'LICENSE',
  'README.md',
  'package.json',
  'fesm2022/ohmyopensource-ohmyui-angular.mjs',
  'fesm2022/ohmyopensource-ohmyui-angular.mjs.map',
  'types/ohmyopensource-ohmyui-angular.d.ts',
];

/**
 * Every file that the JavaScript core must contain, and nothing else: the
 * compiled code, its source map and its types for each source file.
 *
 * @returns {string[]} The files.
 */
function coreFiles() {
  const modules = readdirSync(CORE_SOURCE_DIR, { recursive: true })
    .map((path) => path.split('\\').join('/'))
    .filter((path) => path.endsWith('.ts') && !path.endsWith('.spec.ts'))
    .map((path) => path.slice(0, -'.ts'.length));
  return [
    'LICENSE',
    'README.md',
    'package.json',
    ...modules.flatMap((path) => [
      `${path}.js`,
      `${path}.js.map`,
      `${path}.d.ts`,
    ]),
  ];
}

/** Smallest README that is more than a placeholder, in bytes. */
const MIN_README_SIZE = 1000;

/**
 * Text that the bundle of the application must not contain: the selector of a
 * component that it does not use, and an icon used only by such components.
 */
const UNUSED_CODE = ['ohmyui-data-table', 'lucideFileImage'];

/** Global styles of the application. */
const APP_STYLES = `@import '@ohmyopensource/ohmyui-tokens/styles.css';
`;

/** Configuration of the application, with the Italian texts. */
const APP_CONFIG = `import { ApplicationConfig } from '@angular/core';
import { provideOhmyuiI18n } from '@ohmyopensource/ohmyui-angular';

export const appConfig: ApplicationConfig = {
  providers: [provideOhmyuiI18n({ locale: 'it' })],
};
`;

/** Root component of the application: a form field and a button with an icon. */
const APP_COMPONENT = `import { Component } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { LucideSend } from '@lucide/angular';
import {
  ButtonComponent,
  InputComponent,
} from '@ohmyopensource/ohmyui-angular';

@Component({
  selector: 'app-root',
  imports: [ReactiveFormsModule, ButtonComponent, InputComponent],
  template: \`
    <ohmyui-input label="Email" type="email" [formControl]="email" />
    <ohmyui-button label="Send" [icon]="sendIcon" />
  \`,
})
export class App {
  readonly email = new FormControl('');
  readonly sendIcon = LucideSend.icon;
}
`;

/* Arguments */

const {
  values: { versions, keep },
} = parseArgs({
  options: {
    versions: { type: 'string', default: 'minimum,latest' },
    keep: { type: 'boolean', default: false },
  },
});

const scenarios = versions.split(',').map((name) => name.trim());
if (!scenarios.every((name) => name === 'minimum' || name === 'latest')) {
  console.error(
    'Usage: node tools/package-check.mjs [--versions minimum,latest] [--keep]',
  );
  process.exit(2);
}

if (
  !existsSync(join(ANGULAR_DIR, 'package.json')) ||
  !existsSync(join(CORE_DIR, 'package.json'))
) {
  console.error(
    'Build the packages first: pnpm nx run-many -t build -p ohmyui-tokens,ohmyui-core-js,ohmyui-angular',
  );
  process.exit(2);
}

/* Helpers */

const errors = [];

/**
 * Runs a command and returns its output; on failure prints the output and
 * stops the check.
 *
 * @param {string} command The executable.
 * @param {string[]} args The arguments.
 * @param {string} cwd The working folder.
 * @returns {string} The standard output.
 */
function run(command, args, cwd) {
  // npm is a batch file on Windows, which runs only through the shell. Give the
  // shell one command line: Node.js deprecates separate arguments with it.
  const shell = process.platform === 'win32' && command === 'npm';
  const line = [command, ...args.map((arg) => `"${arg}"`)].join(' ');
  const result = spawnSync(shell ? line : command, shell ? [] : args, {
    cwd,
    shell,
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
    env: { ...process.env, NG_CLI_ANALYTICS: 'false', CI: 'true' },
  });
  if (result.status !== 0) {
    console.error(result.stdout, result.stderr, result.error ?? '');
    console.error(`\nPackage check failed: ${command} ${args.join(' ')}`);
    process.exit(1);
  }
  return result.stdout;
}

/**
 * Packs a package with npm into a folder.
 *
 * @param {string} dir The folder of the package.
 * @param {string} destination The folder of the archive.
 * @returns {{ filename: string, files: string[] }} The archive and its files.
 */
function pack(dir, destination) {
  const output = run(
    'npm',
    ['pack', '--json', '--pack-destination', destination],
    dir,
  );
  // npm 10 and 11 print an array, npm 12 an object by package name.
  const data = JSON.parse(output.slice(output.search(/^[[{]/m)));
  const info = Array.isArray(data) ? data[0] : Object.values(data)[0];
  return {
    filename: join(destination, info.filename),
    files: info.files.map((file) => file.path).sort(),
  };
}

/**
 * Compares the files of a package with the expected ones.
 *
 * @param {string} name The package.
 * @param {string[]} files Its files.
 * @param {string[]} expected The files it must contain.
 */
function checkFiles(name, files, expected) {
  for (const file of files.filter((file) => !expected.includes(file))) {
    errors.push(`${name} contains a file that it should not: ${file}`);
  }
  for (const file of expected.filter((file) => !files.includes(file))) {
    errors.push(`${name} misses ${file}`);
  }
}

/**
 * Lowest version of a caret range, such as `22.0.0` for `^22.0.0`.
 *
 * @param {string} range The range.
 * @returns {string} The version.
 */
function lowest(range) {
  if (!/^\^\d+\.\d+\.\d+$/.test(range)) {
    console.error(`Package check failed: unexpected peer range ${range}`);
    process.exit(1);
  }
  return range.slice(1);
}

/**
 * Text of the files of a folder whose name ends with a suffix.
 *
 * @param {string} dir The folder.
 * @param {string} suffix The end of the names.
 * @returns {string} The files, joined.
 */
function readAll(dir, suffix) {
  return readdirSync(dir)
    .filter((name) => name.endsWith(suffix))
    .map((name) => readFileSync(join(dir, name), 'utf8'))
    .join('\n');
}

/* Packages */

const work = mkdtempSync(join(tmpdir(), 'ohmyui-package-'));
const angularManifest = JSON.parse(
  readFileSync(join(ANGULAR_DIR, 'package.json'), 'utf8'),
);
const coreManifest = JSON.parse(
  readFileSync(join(CORE_DIR, 'package.json'), 'utf8'),
);
const tokensManifest = JSON.parse(
  readFileSync(join(TOKENS_DIR, 'package.json'), 'utf8'),
);

console.log('Packing the packages');
const angular = pack(ANGULAR_DIR, work);
const core = pack(CORE_DIR, work);
const tokens = pack(TOKENS_DIR, work);
checkFiles(angularManifest.name, angular.files, ANGULAR_FILES);
checkFiles(coreManifest.name, core.files, coreFiles());
checkFiles(tokensManifest.name, tokens.files, TOKEN_FILES);

for (const [dir, manifest] of [
  [ANGULAR_DIR, angularManifest],
  [CORE_DIR, coreManifest],
  [TOKENS_DIR, tokensManifest],
]) {
  if (JSON.stringify(manifest).includes('workspace:')) {
    errors.push(`${manifest.name} refers to a workspace package`);
  }
  if (manifest.publishConfig?.access !== 'public') {
    errors.push(`${manifest.name} has no public access in publishConfig`);
  }
  if (readFileSync(join(dir, 'README.md')).length < MIN_README_SIZE) {
    errors.push(`${manifest.name} has a placeholder README`);
  }
}
const packageVersions = [angularManifest, coreManifest, tokensManifest].map(
  (manifest) => manifest.version,
);
if (new Set(packageVersions).size > 1) {
  errors.push(`The versions differ: ${packageVersions.join(', ')}`);
}
if (angularManifest.dependencies[coreManifest.name] !== coreManifest.version) {
  errors.push(`${angularManifest.name} does not require the same core`);
}
if (
  angularManifest.peerDependencies[tokensManifest.name] !==
  tokensManifest.version
) {
  errors.push(`${angularManifest.name} does not require the same tokens`);
}
for (const target of Object.values(tokensManifest.exports)) {
  if (!tokens.files.includes(target.slice(2))) {
    errors.push(`${tokensManifest.name} exports a missing file: ${target}`);
  }
}

/* Applications */

const angularRange = angularManifest.peerDependencies['@angular/core'];
const lucideRange = angularManifest.peerDependencies['@lucide/angular'];

for (const scenario of scenarios) {
  const name = `app-${scenario}`;
  const app = join(work, name);
  const angularVersion =
    scenario === 'minimum' ? `~${lowest(angularRange)}` : angularRange;
  const lucideVersion =
    scenario === 'minimum' ? `~${lowest(lucideRange)}` : lucideRange;

  console.log(
    `${scenario}: new application with Angular ${angularVersion} and Lucide ${lucideVersion}`,
  );
  run(
    process.execPath,
    [
      NG_BIN,
      'new',
      name,
      '--defaults',
      '--skip-install',
      '--skip-git',
      '--skip-tests',
      '--style=css',
      '--ssr=false',
      '--ai-config=none',
    ],
    work,
  );

  // Keep only Angular and TypeScript among the tools, and add the packages.
  const manifestPath = join(app, 'package.json');
  const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
  for (const field of ['dependencies', 'devDependencies']) {
    for (const dependency of Object.keys(manifest[field])) {
      if (dependency.startsWith('@angular/')) {
        manifest[field][dependency] = angularVersion;
      } else if (field === 'devDependencies' && dependency !== 'typescript') {
        delete manifest[field][dependency];
      }
    }
  }
  copyFileSync(angular.filename, join(app, 'ohmyui-angular.tgz'));
  copyFileSync(core.filename, join(app, 'ohmyui-core-js.tgz'));
  copyFileSync(tokens.filename, join(app, 'ohmyui-tokens.tgz'));
  // Install the packed core too: it satisfies the dependency of the Angular
  // package without the registry.
  Object.assign(manifest.dependencies, {
    '@lucide/angular': lucideVersion,
    [angularManifest.name]: 'file:ohmyui-angular.tgz',
    [coreManifest.name]: 'file:ohmyui-core-js.tgz',
    [tokensManifest.name]: 'file:ohmyui-tokens.tgz',
  });
  delete manifest.scripts.test;
  writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));
  writeFileSync(join(app, 'src/styles.css'), APP_STYLES);
  writeFileSync(join(app, 'src/app/app.config.ts'), APP_CONFIG);
  writeFileSync(join(app, 'src/app/app.ts'), APP_COMPONENT);

  console.log(`${scenario}: installing`);
  run('npm', ['install', '--no-audit', '--no-fund', '--loglevel=error'], app);

  console.log(`${scenario}: building`);
  run(
    process.execPath,
    [join(app, 'node_modules/@angular/cli/bin/ng.js'), 'build'],
    app,
  );

  const browser = join(app, 'dist', name, 'browser');
  const fonts = readdirSync(join(browser, 'media'));
  if (fonts.length !== 2 || !fonts.every((font) => font.endsWith('.woff2'))) {
    errors.push(`${scenario}: the build copies the fonts ${fonts.join(', ')}`);
  }
  const styles = readAll(browser, '.css');
  if (!styles.includes('--ohmyui-color-primary-500:')) {
    errors.push(`${scenario}: the styles miss the tokens`);
  }
  if (!styles.includes('.dark-theme')) {
    errors.push(`${scenario}: the styles miss the dark theme`);
  }
  const scripts = readAll(browser, '.js');
  if (!scripts.includes('ohmyui-button')) {
    errors.push(`${scenario}: the bundle misses Button`);
  }
  for (const text of UNUSED_CODE.filter((text) => scripts.includes(text))) {
    errors.push(`${scenario}: the bundle holds unused code (${text})`);
  }
}

/* Report */

if (errors.length) {
  for (const error of errors) console.error(`  ${error}`);
  console.error(
    `\nPackage check failed: ${errors.length} problems. Files in ${work}.`,
  );
  process.exit(1);
}
if (!keep) rmSync(work, { recursive: true, force: true });
console.log(
  `\nPackage check passed: ${angularManifest.name} (${angular.files.length} files), ${coreManifest.name} (${core.files.length} files) and ${tokensManifest.name} (${tokens.files.length} files), applications built with the ${scenarios.join(' and the ')} versions.${keep ? ` Files in ${work}.` : ''}`,
);
