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
 * the Accessibility addon, the framework, the token stylesheets served
 * under /tokens and the resolution of the `.js` imports of the JavaScript
 * core.
 */

import { fileURLToPath } from 'node:url';
import { dirname } from 'node:path';
import type { StorybookConfig } from '@storybook/angular';

const config: StorybookConfig = {
  stories: ['../**/*.@(mdx|stories.@(js|jsx|ts|tsx))'],
  addons: [getAbsolutePath('@storybook/addon-a11y')],
  framework: {
    name: getAbsolutePath('@storybook/angular'),
    options: {},
  },
  staticDirs: [{ from: '../../ohmyui-tokens/build/css', to: '/tokens' }],
  webpackFinal: (webpackConfig) => {
    // The core imports its files with `.js`, as Node.js wants: let webpack
    // find the TypeScript sources behind them.
    webpackConfig.resolve = {
      ...webpackConfig.resolve,
      extensionAlias: {
        ...webpackConfig.resolve?.extensionAlias,
        '.js': ['.ts', '.js'],
      },
    };
    return webpackConfig;
  },
};

export default config;

function getAbsolutePath(value: string): string {
  return dirname(fileURLToPath(import.meta.resolve(`${value}/package.json`)));
}
