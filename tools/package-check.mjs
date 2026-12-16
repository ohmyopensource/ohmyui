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
 * JavaScript core, Angular and React packages are packed with npm and their
 * files and manifests are checked. Then each library is installed in a new
 * application, an Angular one for the Angular package and a Vite one for the
 * React package, which is built once with the lowest versions of the
 * framework and of Lucide that the library accepts and once with the latest
 * ones. The check fails if a package has a file too many or too few, if an
 * application does not install, type-check or build, or if its bundle holds
 * code of components that it does not use.
 *
 * Usage: node tools/package-check.mjs [--apps angular,react]
 * [--versions minimum,latest] [--keep]
 *
 * - `--apps` chooses the libraries to check: `angular`, `react` or both. The
 *   token and core packages are always checked.
 * - `--versions` chooses the versions to install: `minimum`, `latest` or both.
 * - `--keep` leaves the packages and the applications in the temporary folder.
 *
 * A private package, not published yet, is packed with its workspace
 * dependencies replaced by their versions, as a release writes them, and
 * skips the checks that only a published package must pass.
 *
 * Build the packages first (`pnpm nx run ohmyui-angular:package-check` and
 * `pnpm nx run ohmyui-react:package-check` do it). The applications are
 * installed with npm, from the npm registry.
 */

import { spawnSync } from 'node:child_process';
import {
  copyFileSync,
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

/* Settings */

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const ANGULAR_DIR = join(ROOT, 'dist/packages/ohmyui-angular');
const CORE_DIR = join(ROOT, 'dist/packages/ohmyui-core-js');
const CORE_SOURCE_DIR = join(ROOT, 'packages/ohmyui-core-js/src');
const REACT_DIR = join(ROOT, 'dist/packages/ohmyui-react');
const REACT_SOURCE_DIR = join(ROOT, 'packages/ohmyui-react/src');
const TOKENS_DIR = join(ROOT, 'packages/ohmyui-tokens');
const NG_BIN = join(ROOT, 'node_modules/@angular/cli/bin/ng.js');

/** Manifest of the workspace, for the versions of Vite and TypeScript. */
const WORKSPACE_MANIFEST = JSON.parse(
  readFileSync(join(ROOT, 'package.json'), 'utf8'),
);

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

/** Files that every package compiled with tsc contains besides the code. */
const MANIFEST_FILES = ['LICENSE', 'README.md', 'package.json'];

/**
 * Every file that a package compiled with tsc must contain, and nothing else:
 * the compiled code, its source map and its types for each source file other
 * than tests and stories, and the files copied as they are.
 *
 * @param {string} sourceDir The source folder.
 * @param {string[]} copied The files copied as they are.
 * @returns {string[]} The files.
 */
function compiledFiles(sourceDir, copied) {
  const modules = readdirSync(sourceDir, { recursive: true })
    .map((path) => path.split('\\').join('/'))
    .filter(
      (path) => /\.tsx?$/.test(path) && !/\.(spec|stories)\.tsx?$/.test(path),
    )
    .map((path) => path.replace(/\.tsx?$/, ''));
  return [
    ...copied,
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
 * Text that the bundle of the Angular application must not contain: the
 * selector of a component that it does not use, and an icon used only by
 * such components.
 */
const UNUSED_ANGULAR_CODE = ['ohmyui-data-table', 'lucideFileImage'];

/** Text that the bundle of the React application must not contain. */
const UNUSED_REACT_CODE = ['ohmyui-badge'];

/**
 * `'use client'` at the top of a file, after the comments: a source file of
 * the React library that starts with it must keep it when compiled.
 */
const USE_CLIENT = /^(?:\s*\/\*[\s\S]*?\*\/)*\s*['"]use client['"]/;

/** Global styles of the Angular application. */
const ANGULAR_APP_STYLES = `@import '@ohmyopensource/ohmyui-tokens/styles.css';
`;

/** Configuration of the Angular application, with the Italian texts. */
const ANGULAR_APP_CONFIG = `import { ApplicationConfig } from '@angular/core';
import { provideOhmyuiI18n } from '@ohmyopensource/ohmyui-angular';

export const appConfig: ApplicationConfig = {
  providers: [provideOhmyuiI18n({ locale: 'it' })],
};
`;

/** Root component of the Angular application: a form field and a button with an icon. */
const ANGULAR_APP_COMPONENT = `import { Component } from '@angular/core';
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

/** Page of the React application. */
const REACT_APP_HTML = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <title>OhMyUI! package check</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
`;

/** Vite configuration of the React application. */
const REACT_APP_VITE_CONFIG = `import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({ plugins: [react()] });
`;

/** TypeScript configuration of the React application, as in the Vite template. */
const REACT_APP_TSCONFIG = `{
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["ES2022", "DOM"],
    "module": "ESNext",
    "moduleResolution": "bundler",
    "jsx": "react-jsx",
    "strict": true,
    "noEmit": true,
    "skipLibCheck": true,
    "types": ["vite/client"]
  },
  "include": ["src"]
}
`;

/**
 * Entry of the React application: the styles, the Italian texts and a button
 * with an icon.
 */
const REACT_APP_MAIN = `import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Send } from 'lucide-react';
import { Button, OhmyuiI18nProvider } from '@ohmyopensource/ohmyui-react';
import '@ohmyopensource/ohmyui-tokens/styles.css';
import '@ohmyopensource/ohmyui-react/styles.css';

createRoot(document.getElementById('root') as HTMLElement).render(
  <StrictMode>
    <OhmyuiI18nProvider locale="it">
      <Button label="Send" icon={<Send />} />
    </OhmyuiI18nProvider>
  </StrictMode>,
);
`;

/* Arguments */

const {
  values: { apps: appsArg, versions, keep },
} = parseArgs({
  options: {
    apps: { type: 'string', default: 'angular,react' },
    versions: { type: 'string', default: 'minimum,latest' },
    keep: { type: 'boolean', default: false },
  },
});

const apps = appsArg.split(',').map((name) => name.trim());
const scenarios = versions.split(',').map((name) => name.trim());
if (
  !apps.every((name) => name === 'angular' || name === 'react') ||
  !scenarios.every((name) => name === 'minimum' || name === 'latest')
) {
  console.error(
    'Usage: node tools/package-check.mjs [--apps angular,react] [--versions minimum,latest] [--keep]',
  );
  process.exit(2);
}

const builtDirs = [
  CORE_DIR,
  ...(apps.includes('angular') ? [ANGULAR_DIR] : []),
  ...(apps.includes('react') ? [REACT_DIR] : []),
];
if (!builtDirs.every((dir) => existsSync(join(dir, 'package.json')))) {
  console.error(
    'Build the packages first: pnpm nx run-many -t build -p ohmyui-tokens,ohmyui-core-js,ohmyui-angular,ohmyui-react',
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
function npmPack(dir, destination) {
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
 * Paths of the files of a package named in its `exports`, without the
 * patterns.
 *
 * @param {unknown} exports The `exports` field, or one of its values.
 * @returns {string[]} The paths, without the leading `./`.
 */
function exportedFiles(exports) {
  if (typeof exports === 'string') {
    return exports.startsWith('./') && !exports.includes('*')
      ? [exports.slice(2)]
      : [];
  }
  if (exports && typeof exports === 'object') {
    return Object.values(exports).flatMap(exportedFiles);
  }
  return [];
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

/**
 * Reads the manifest of a package.
 *
 * @param {string} dir The folder of the package.
 * @returns {object} The manifest.
 */
function readManifest(dir) {
  return JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8'));
}

const tokensManifest = readManifest(TOKENS_DIR);
const coreManifest = readManifest(CORE_DIR);
const angularManifest = apps.includes('angular')
  ? readManifest(ANGULAR_DIR)
  : null;
const reactManifest = apps.includes('react') ? readManifest(REACT_DIR) : null;

/** Packages to check, with the files that each one must contain. */
const packages = [
  { key: 'tokens', dir: TOKENS_DIR, expected: TOKEN_FILES },
  {
    key: 'core',
    dir: CORE_DIR,
    expected: compiledFiles(CORE_SOURCE_DIR, MANIFEST_FILES),
  },
  ...(angularManifest
    ? [{ key: 'angular', dir: ANGULAR_DIR, expected: ANGULAR_FILES }]
    : []),
  ...(reactManifest
    ? [
        {
          key: 'react',
          dir: REACT_DIR,
          expected: compiledFiles(REACT_SOURCE_DIR, [
            ...MANIFEST_FILES,
            'styles.css',
          ]),
        },
      ]
    : []),
];

/** Versions of the workspace packages, by name. */
const workspaceVersions = Object.fromEntries(
  [tokensManifest, coreManifest, angularManifest, reactManifest]
    .filter(Boolean)
    .map((manifest) => [manifest.name, manifest.version]),
);

/**
 * Packs a package. A private one is copied first, with its workspace
 * dependencies replaced by their versions, as a release writes them.
 *
 * @param {{ key: string, dir: string }} item The package.
 * @returns {{ filename: string, files: string[], manifest: object }} The
 *   archive, its files and the manifest that it contains.
 */
function pack(item) {
  const manifest = readManifest(item.dir);
  if (!manifest.private) {
    return { ...npmPack(item.dir, work), manifest };
  }
  const copy = join(work, 'private', basename(item.dir));
  cpSync(item.dir, copy, { recursive: true });
  for (const field of [
    'dependencies',
    'peerDependencies',
    'optionalDependencies',
    'devDependencies',
  ]) {
    for (const [name, range] of Object.entries(manifest[field] ?? {})) {
      if (range.startsWith('workspace:')) {
        manifest[field][name] = workspaceVersions[name] ?? range;
      }
    }
  }
  writeFileSync(join(copy, 'package.json'), JSON.stringify(manifest, null, 2));
  return { ...npmPack(copy, work), manifest };
}

console.log('Packing the packages');
const packed = {};
for (const item of packages) {
  const result = pack(item);
  packed[item.key] = result;
  const { manifest, files } = result;
  checkFiles(manifest.name, files, item.expected);
  if (!manifest.private) {
    if (JSON.stringify(readManifest(item.dir)).includes('workspace:')) {
      errors.push(`${manifest.name} refers to a workspace package`);
    }
    if (manifest.publishConfig?.access !== 'public') {
      errors.push(`${manifest.name} has no public access in publishConfig`);
    }
  }
  if (readFileSync(join(item.dir, 'README.md')).length < MIN_README_SIZE) {
    errors.push(`${manifest.name} has a placeholder README`);
  }
  for (const file of exportedFiles(manifest.exports)) {
    if (!files.includes(file)) {
      errors.push(`${manifest.name} exports a missing file: ./${file}`);
    }
  }
}

const packageVersions = packages.map(
  (item) => packed[item.key].manifest.version,
);
if (new Set(packageVersions).size > 1) {
  errors.push(`The versions differ: ${packageVersions.join(', ')}`);
}
for (const key of ['angular', 'react']) {
  const manifest = packed[key]?.manifest;
  if (!manifest) continue;
  if (manifest.dependencies[coreManifest.name] !== coreManifest.version) {
    errors.push(`${manifest.name} does not require the same core`);
  }
  if (
    manifest.peerDependencies[tokensManifest.name] !== tokensManifest.version
  ) {
    errors.push(`${manifest.name} does not require the same tokens`);
  }
}
if (reactManifest) {
  // Keep 'use client' at the top of the compiled components, for React
  // Server Components.
  const sources = readdirSync(REACT_SOURCE_DIR, { recursive: true })
    .map((path) => path.split('\\').join('/'))
    .filter(
      (path) => path.endsWith('.tsx') && !/\.(spec|stories)\.tsx$/.test(path),
    );
  for (const path of sources) {
    const source = readFileSync(join(REACT_SOURCE_DIR, path), 'utf8');
    if (!USE_CLIENT.test(source)) continue;
    const compiled = path.replace(/\.tsx$/, '.js');
    const code = readFileSync(join(REACT_DIR, compiled), 'utf8');
    if (!USE_CLIENT.test(code)) {
      errors.push(`${reactManifest.name}: ${compiled} loses 'use client'`);
    }
  }
}

/* Applications */

/**
 * Checks the styles of a built application: the tokens, the dark theme and
 * the two woff2 fonts, and nothing else among the fonts.
 *
 * @param {string} label The application and the versions, for the messages.
 * @param {string} cssDir The folder of the built styles.
 * @param {string[]} fonts The font files of the build.
 * @returns {string} The styles.
 */
function checkStyles(label, cssDir, fonts) {
  if (fonts.length !== 2 || !fonts.every((font) => font.endsWith('.woff2'))) {
    errors.push(`${label}: the build copies the fonts ${fonts.join(', ')}`);
  }
  const styles = readAll(cssDir, '.css');
  if (!styles.includes('--ohmyui-color-primary-500:')) {
    errors.push(`${label}: the styles miss the tokens`);
  }
  if (!styles.includes('.dark-theme')) {
    errors.push(`${label}: the styles miss the dark theme`);
  }
  return styles;
}

/**
 * Checks the scripts of a built application: Button is there, the code of
 * the components that it does not use is not.
 *
 * @param {string} label The application and the versions, for the messages.
 * @param {string} scriptDir The folder of the built scripts.
 * @param {string[]} unused Text of the code that must not be there.
 */
function checkScripts(label, scriptDir, unused) {
  const scripts = readAll(scriptDir, '.js');
  if (!scripts.includes('ohmyui-button')) {
    errors.push(`${label}: the bundle misses Button`);
  }
  for (const text of unused.filter((text) => scripts.includes(text))) {
    errors.push(`${label}: the bundle holds unused code (${text})`);
  }
}

/**
 * Copies the packed token and core packages and a packed library into an
 * application, and returns its dependencies on them. The packed core
 * satisfies the dependency of the library without the registry.
 *
 * @param {string} app The folder of the application.
 * @param {string} key The library: `angular` or `react`.
 * @returns {Record<string, string>} The dependencies.
 */
function addPackages(app, key) {
  const dependencies = {};
  for (const item of [packed[key], packed.core, packed.tokens]) {
    const file = basename(item.filename);
    copyFileSync(item.filename, join(app, file));
    dependencies[item.manifest.name] = `file:${file}`;
  }
  return dependencies;
}

/**
 * Creates an Angular application with the packages, installs it and builds
 * it.
 *
 * @param {string} scenario The versions: `minimum` or `latest`.
 */
function checkAngularApp(scenario) {
  const name = `angular-${scenario}`;
  const app = join(work, name);
  const angularRange = angularManifest.peerDependencies['@angular/core'];
  const lucideRange = angularManifest.peerDependencies['@lucide/angular'];
  const angularVersion =
    scenario === 'minimum' ? `~${lowest(angularRange)}` : angularRange;
  const lucideVersion =
    scenario === 'minimum' ? `~${lowest(lucideRange)}` : lucideRange;

  console.log(
    `${name}: new application with Angular ${angularVersion} and Lucide ${lucideVersion}`,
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
  Object.assign(manifest.dependencies, {
    '@lucide/angular': lucideVersion,
    ...addPackages(app, 'angular'),
  });
  delete manifest.scripts.test;
  writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));
  writeFileSync(join(app, 'src/styles.css'), ANGULAR_APP_STYLES);
  writeFileSync(join(app, 'src/app/app.config.ts'), ANGULAR_APP_CONFIG);
  writeFileSync(join(app, 'src/app/app.ts'), ANGULAR_APP_COMPONENT);

  console.log(`${name}: installing`);
  run('npm', ['install', '--no-audit', '--no-fund', '--loglevel=error'], app);

  console.log(`${name}: building`);
  run(
    process.execPath,
    [join(app, 'node_modules/@angular/cli/bin/ng.js'), 'build'],
    app,
  );

  const browser = join(app, 'dist', name, 'browser');
  checkStyles(name, browser, readdirSync(join(browser, 'media')));
  checkScripts(name, browser, UNUSED_ANGULAR_CODE);
}

/**
 * Creates a React application with Vite and the packages, installs it,
 * type-checks it and builds it.
 *
 * @param {string} scenario The versions: `minimum` or `latest`.
 */
function checkReactApp(scenario) {
  const name = `react-${scenario}`;
  const app = join(work, name);
  const reactRange = reactManifest.peerDependencies.react;
  const lucideRange = reactManifest.peerDependencies['lucide-react'];
  const reactVersion =
    scenario === 'minimum' ? `~${lowest(reactRange)}` : reactRange;
  const lucideVersion =
    scenario === 'minimum' ? `~${lowest(lucideRange)}` : lucideRange;
  const tools = WORKSPACE_MANIFEST.devDependencies;

  console.log(
    `${name}: new Vite application with React ${reactVersion} and lucide-react ${lucideVersion}`,
  );
  mkdirSync(join(app, 'src'), { recursive: true });
  const manifest = {
    name,
    private: true,
    type: 'module',
    dependencies: {
      'lucide-react': lucideVersion,
      react: reactVersion,
      'react-dom': reactVersion,
      ...addPackages(app, 'react'),
    },
    devDependencies: {
      '@types/react': reactVersion,
      '@types/react-dom': reactVersion,
      '@vitejs/plugin-react': tools['@vitejs/plugin-react'],
      typescript: tools.typescript,
      vite: tools.vite,
    },
  };
  writeFileSync(join(app, 'package.json'), JSON.stringify(manifest, null, 2));
  writeFileSync(join(app, 'index.html'), REACT_APP_HTML);
  writeFileSync(join(app, 'vite.config.js'), REACT_APP_VITE_CONFIG);
  writeFileSync(join(app, 'tsconfig.json'), REACT_APP_TSCONFIG);
  writeFileSync(join(app, 'src/main.tsx'), REACT_APP_MAIN);

  console.log(`${name}: installing`);
  run('npm', ['install', '--no-audit', '--no-fund', '--loglevel=error'], app);

  console.log(`${name}: type-checking`);
  run(
    process.execPath,
    [join(app, 'node_modules/typescript/bin/tsc'), '-p', 'tsconfig.json'],
    app,
  );

  console.log(`${name}: building`);
  run(
    process.execPath,
    [join(app, 'node_modules/vite/bin/vite.js'), 'build', '--logLevel=warn'],
    app,
  );

  const assets = join(app, 'dist', 'assets');
  const fonts = readdirSync(assets).filter((file) =>
    /\.(woff2?|ttf|otf)$/.test(file),
  );
  const styles = checkStyles(name, assets, fonts);
  if (!styles.includes('.ohmyui-btn')) {
    errors.push(`${name}: the styles miss the stylesheet of the library`);
  }
  checkScripts(name, assets, UNUSED_REACT_CODE);
}

for (const scenario of scenarios) {
  if (apps.includes('angular')) checkAngularApp(scenario);
  if (apps.includes('react')) checkReactApp(scenario);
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
const summary = packages
  .map((item) => {
    const { manifest, files } = packed[item.key];
    return `${manifest.name} (${files.length} files)`;
  })
  .join(', ');
console.log(
  `\nPackage check passed: ${summary}; ${apps.join(' and ')} applications built with the ${scenarios.join(' and the ')} versions.${keep ? ` Files in ${work}.` : ''}`,
);
