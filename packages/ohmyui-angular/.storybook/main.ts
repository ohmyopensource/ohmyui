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
 * @file main.ts
 * @description Storybook configuration of the Angular library: the story files,
 * the Accessibility addon, the Vite framework, the token stylesheets served
 * under /tokens and the component styles left as they are written.
 */

import { fileURLToPath } from 'node:url';
import { dirname } from 'node:path';

import type { StorybookConfig } from '@storybook/angular-vite';

import { mergeConfig } from 'vite';

const config: StorybookConfig = {
  stories: ['../src/lib/**/*.@(mdx|stories.@(js|jsx|ts|tsx))'],
  addons: [getAbsolutePath('@storybook/addon-a11y')],
  framework: {
    name: getAbsolutePath('@storybook/angular-vite'),
    options: {},
  },
  staticDirs: [{ from: '../../ohmyui-tokens/build/css', to: '/tokens' }],
  viteFinal: (config) =>
    mergeConfig(config, {
      // Do not minify the component styles: for older browsers the minifier
      // turns `:dir(rtl)` into a list of languages, which ignores `dir`.
      build: { cssMinify: false },
    }),
};

export default config;

function getAbsolutePath(value: string): string {
  return dirname(fileURLToPath(import.meta.resolve(`${value}/package.json`)));
}
