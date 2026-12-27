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
 * @file vitest.config.mts
 * @description Vitest configuration of the Angular library: the unit tests run
 * in jsdom with the Analog Angular plugin.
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
    // Lint and builds that run at the same time can slow the tests down.
    testTimeout: 20_000,
    include: ['{src,tests}/**/*.{test,spec}.{js,mjs,cjs,ts,mts,cts,jsx,tsx}'],
    setupFiles: ['src/test-setup.ts'],
    reporters: ['default'],
    coverage: {
      reportsDirectory: '../../coverage/packages/ohmyui-angular',
      provider: 'v8' as const,
    },
  },
}));
