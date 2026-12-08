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
 * @file sd.config.js
 * @description Style Dictionary configuration of the light theme and of the
 * shared tokens. It writes the CSS custom properties on :root
 * (build/css/variables.css) and the Dart class (build/dart/tokens.dart), and
 * copies the entry stylesheet (build/css/styles.css) and the fonts. The dark
 * theme is built by sd.dark.config.js.
 */

import { copyFileSync, mkdirSync, rmSync } from 'fs';
import { join } from 'path';
import StyleDictionary from 'style-dictionary';

/**
 * Font files and their licenses, copied from src/fonts. The TrueType files stay
 * in src/fonts: every browser reads WOFF2.
 */
const FONT_FILES = [
  'Outfit-VariableFont_wght.woff2',
  'Quicksand-VariableFont_wght.woff2',
  'fonts.css',
  'Outfit-OFL.txt',
  'Quicksand-OFL.txt',
];

/**
 * Copies the entry stylesheet to build/css and the fonts with their licenses to
 * build/css/fonts, and removes them when the build is cleaned.
 */
StyleDictionary.registerAction({
  name: 'copy-assets',
  do: () => {
    const fontsDir = 'build/css/fonts';
    // Empty the folder, so that no file of an earlier build ends up in the
    // package.
    rmSync(fontsDir, { recursive: true, force: true });
    mkdirSync(fontsDir, { recursive: true });
    copyFileSync('src/styles.css', 'build/css/styles.css');
    for (const f of FONT_FILES) {
      copyFileSync(join('src/fonts', f), join(fontsDir, f));
    }
    console.log('✓ styles.css and fonts copied to build/css/');
  },
  undo: () => {
    rmSync('build/css/styles.css', { force: true });
    rmSync('build/css/fonts', { recursive: true, force: true });
    console.log('✓ styles.css and fonts removed from build/css/');
  },
});

export default {
  source: [
    'src/border.json',
    'src/colors.json',
    'src/control.json',
    'src/icon.json',
    'src/radius.json',
    'src/semantic.json',
    'src/shadow.json',
    'src/spacing.json',
    'src/transition.json',
    'src/typescale.json',
    'src/typography.json',
    'src/z-index.json',
  ],
  platforms: {
    css: {
      transformGroup: 'css',
      prefix: 'ohmyui',
      buildPath: 'build/css/',
      options: {
        outputReferences: true,
      },
      files: [
        {
          destination: 'variables.css',
          format: 'css/variables',
        },
      ],
      actions: ['copy-assets'],
    },
    dart: {
      transformGroup: 'flutter',
      buildPath: 'build/dart/',
      files: [
        {
          destination: 'tokens.dart',
          format: 'flutter/class.dart',
        },
      ],
    },
  },
};
