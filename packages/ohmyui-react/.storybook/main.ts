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
 * @description Storybook configuration of the React library: the story files,
 * the Accessibility addon, the Vite framework with the React plugin and the
 * TypeScript paths, the token stylesheets served under /tokens and the
 * stylesheet of the components, converted from the Angular styles, under
 * /ohmyui.
 */

import { fileURLToPath } from 'node:url';
import { dirname } from 'node:path';

import type { StorybookConfig } from '@storybook/react-vite';

import { mergeConfig } from 'vite';
import react from '@vitejs/plugin-react';

const config: StorybookConfig = {
  stories: ['../src/lib/**/*.@(mdx|stories.@(js|jsx|ts|tsx))'],
  addons: [getAbsolutePath('@storybook/addon-a11y')],
  framework: {
    name: getAbsolutePath('@storybook/react-vite'),
    options: {},
  },
  staticDirs: [
    { from: '../../ohmyui-tokens/build/css', to: '/tokens' },
    { from: '../build', to: '/ohmyui' },
  ],
  viteFinal: async (config) =>
    mergeConfig(config, {
      resolve: { tsconfigPaths: true },
      plugins: [react()],
    }),
};

function getAbsolutePath(value: string): string {
  return dirname(fileURLToPath(import.meta.resolve(`${value}/package.json`)));
}

export default config;
