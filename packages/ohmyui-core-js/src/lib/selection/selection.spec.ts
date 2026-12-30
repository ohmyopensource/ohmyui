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
 * @file selection.spec.ts
 * @description Unit tests of the keys of the chosen rows: one row and all the
 * rows, with the rows that are not shown.
 */

import { describe, expect, it } from 'vitest';
import { toggleAllKeys, toggleKey } from './selection.js';

describe('toggleKey', () => {
  it('should add a row at the end, or remove it', () => {
    expect(toggleKey([3], 1)).toEqual([3, 1]);
    expect(toggleKey([3, 1], 3)).toEqual([1]);
  });

  it('should set the state of a row', () => {
    expect(toggleKey(['a', 'b'], 'a', true)).toEqual(['b', 'a']);
    expect(toggleKey(['b'], 'a', false)).toEqual(['b']);
  });
});

describe('toggleAllKeys', () => {
  it('should choose every row shown, or none when they all are', () => {
    expect(toggleAllKeys([2], [1, 2, 3])).toEqual([1, 2, 3]);
    expect(toggleAllKeys([3, 1, 2], [1, 2, 3])).toEqual([]);
  });

  it('should keep the rows that are not shown', () => {
    expect(toggleAllKeys([9, 2], [1, 2])).toEqual([9, 1, 2]);
    expect(toggleAllKeys([9, 1, 2], [1, 2])).toEqual([9]);
  });
});
