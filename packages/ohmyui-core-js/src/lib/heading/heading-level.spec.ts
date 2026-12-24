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
 * @file heading-level.spec.ts
 * @description Unit tests of clampHeadingLevel.
 */

import { describe, expect, it } from 'vitest';
import { clampHeadingLevel } from './heading-level.js';

describe('clampHeadingLevel', () => {
  it('should be a whole number from 1 to 6', () => {
    expect([1, 2.4, 6, 9, -2].map(clampHeadingLevel)).toEqual([1, 2, 6, 6, 1]);
  });

  it('should be 3 without a level', () => {
    expect(clampHeadingLevel(Number.NaN)).toBe(3);
    expect(clampHeadingLevel(0)).toBe(3);
  });
});
