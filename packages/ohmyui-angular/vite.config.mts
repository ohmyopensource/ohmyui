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
 * @file vite.config.mts
 * @description Vite configuration of the Angular library, used by Vitest to run
 * the unit tests in jsdom with the Analog Angular plugin.
 */

import { defineConfig } from 'vitest/config';
import angular from '@analogjs/vite-plugin-angular';

export default defineConfig(() => ({
  root: import.meta.dirname,
  cacheDir: '../../node_modules/.vite/packages/ohmyui-angular',
  resolve: {
    tsconfigPaths: true,
  },
  plugins: [angular({ tsconfig: 'tsconfig.spec.json' })],
  test: {
    name: 'ohmyui-angular',
    watch: false,
    globals: true,
    environment: 'jsdom',
    include: ['{src,tests}/**/*.{test,spec}.{js,mjs,cjs,ts,mts,cts,jsx,tsx}'],
    setupFiles: ['src/test-setup.ts'],
    reporters: ['default'],
    coverage: {
      reportsDirectory: '../../coverage/packages/ohmyui-angular',
      provider: 'v8' as const,
    },
  },
}));
