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
 * @file generate.mjs
 * @description Generator of the Flutter package: it writes the design tokens and
 * the colors of the themes from packages/ohmyui-tokens, the icons from Lucide,
 * and copies the fonts of both. With --check it only reports the files that are
 * not up to date. The texts are written by packages/ohmyui-i18n.
 */

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ICON_FONT_FILES, iconsSource } from './icons.mjs';
import { colorsSource, tokensSource } from './tokens.mjs';

const WORKSPACE = join(dirname(fileURLToPath(import.meta.url)), '../..');
const PACKAGE = join(WORKSPACE, 'packages/ohmyui_flutter');
const FONTS = join(WORKSPACE, 'packages/ohmyui-tokens/src/fonts');

/** Fonts of the text, with their licenses. */
const TEXT_FONT_FILES = [
  'Outfit-VariableFont_wght.ttf',
  'Outfit-OFL.txt',
  'Quicksand-VariableFont_wght.ttf',
  'Quicksand-OFL.txt',
];

/** Contents of the generated files, by their path in the package. */
const files = {
  'lib/src/tokens/tokens.dart': Buffer.from(tokensSource()),
  'lib/src/tokens/colors.dart': Buffer.from(colorsSource()),
  'lib/src/icons/icons.dart': Buffer.from(iconsSource()),
};
for (const name of TEXT_FONT_FILES) {
  files[`fonts/${name}`] = readFileSync(join(FONTS, name));
}
for (const [name, path] of Object.entries(ICON_FONT_FILES)) {
  files[`fonts/${name}`] = readFileSync(path);
}

const check = process.argv.includes('--check');
let outdated = 0;
for (const [path, content] of Object.entries(files)) {
  const output = join(PACKAGE, path);
  if (existsSync(output) && readFileSync(output).equals(content)) continue;
  outdated += 1;
  const name = relative(WORKSPACE, output);
  if (check) {
    console.error(`${name} is not up to date`);
  } else {
    mkdirSync(dirname(output), { recursive: true });
    writeFileSync(output, content);
    console.log(`Wrote ${name}`);
  }
}
if (outdated === 0) {
  console.log('The generated files of ohmyui_flutter are up to date');
} else if (check) {
  console.error('Run pnpm nx run ohmyui_flutter:generate');
  process.exit(1);
}
