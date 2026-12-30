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
 * @file wrap-index.spec.ts
 * @description Unit tests of the position reached in a row, with and without
 * `loop`.
 */

import { describe, expect, it } from 'vitest';
import { wrapIndex } from './wrap-index.js';

describe('wrapIndex', () => {
  it('should stop at the ends without loop', () => {
    expect([-2, 0, 3, 4, 9].map((i) => wrapIndex(i, 4, false))).toEqual([
      0, 0, 3, 3, 3,
    ]);
  });

  it('should go on from the other side with loop', () => {
    expect([-5, -1, 2, 4, 9].map((i) => wrapIndex(i, 4, true))).toEqual([
      3, 3, 2, 0, 1,
    ]);
  });

  it('should give 0 for an empty row', () => {
    expect(wrapIndex(2, 0, true)).toBe(0);
    expect(wrapIndex(2, 0, false)).toBe(0);
  });
});
