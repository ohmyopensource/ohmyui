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
 * @description Vitest configuration of the JavaScript core: the unit tests run
 * in jsdom, because the overlay, scroll and keyboard helpers use the DOM.
 */

import { defineConfig } from 'vitest/config';

export default defineConfig({
  root: import.meta.dirname,
  cacheDir: '../../node_modules/.vite/packages/ohmyui-core-js',
  test: {
    name: 'ohmyui-core-js',
    watch: false,
    environment: 'jsdom',
    // Lint and builds that run at the same time can slow the tests down.
    testTimeout: 20_000,
    include: ['src/**/*.spec.ts'],
    reporters: ['default'],
    coverage: {
      reportsDirectory: '../../coverage/packages/ohmyui-core-js',
      provider: 'v8' as const,
    },
  },
});
