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
 * @description Vitest configuration of the React library: the unit tests run
 * in jsdom with the React plugin, and the TypeScript paths lead to the
 * sources of the JavaScript core.
 */

import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  root: import.meta.dirname,
  cacheDir: '../../node_modules/.vite/packages/ohmyui-react',
  plugins: [react()],
  resolve: { tsconfigPaths: true },
  test: {
    name: 'ohmyui-react',
    watch: false,
    environment: 'jsdom',
    // Lint and builds that run at the same time can slow the tests down.
    testTimeout: 20_000,
    include: ['src/**/*.spec.ts', 'src/**/*.spec.tsx'],
    reporters: ['default'],
    coverage: {
      reportsDirectory: '../../coverage/packages/ohmyui-react',
      provider: 'v8' as const,
    },
  },
});
