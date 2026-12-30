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
 * @file description-pairs.spec.ts
 * @description Unit tests of the pairs of a description list: the values, the
 * columns of a grid and its first row.
 */

import { describe, expect, it } from 'vitest';
import {
  clampDescriptionColumns,
  descriptionSpan,
  descriptionValues,
  firstDescriptionRow,
  fittingDescriptionColumns,
} from './description-pairs.js';

describe('descriptionValues', () => {
  it('should list the values of a pair', () => {
    expect(descriptionValues('Ada')).toEqual(['Ada']);
    expect(descriptionValues(0)).toEqual([0]);
    expect(descriptionValues(['Analysis', '', 'Algebra'])).toEqual([
      'Analysis',
      'Algebra',
    ]);
  });

  it('should be empty without a value', () => {
    for (const value of [undefined, null, '', []]) {
      expect(descriptionValues(value)).toEqual([]);
    }
  });
});

describe('columns of a grid', () => {
  it('should keep the columns from 1 to 6', () => {
    expect([0, 2.4, 12, Number.NaN].map(clampDescriptionColumns)).toEqual([
      1, 2, 6, 1,
    ]);
  });

  it('should give each pair one column or more', () => {
    expect([undefined, 0, -1, 2.6].map(descriptionSpan)).toEqual([1, 1, 1, 3]);
  });

  it('should fit columns of at least 12em', () => {
    // Columns of 192 pixels with 24 pixels between them.
    expect(fittingDescriptionColumns(624, 24, 16)).toBe(3);
    expect(fittingDescriptionColumns(623, 24, 16)).toBe(2);
    expect(fittingDescriptionColumns(100, 24, 16)).toBe(1);
  });

  it('should count the pairs of the first row', () => {
    expect(firstDescriptionRow([1, 1, 1, 1, 1], 3)).toBe(3);
    expect(firstDescriptionRow([1, 2, 1], 2)).toBe(1);
    expect(firstDescriptionRow([4, 1], 2)).toBe(1);
    expect(firstDescriptionRow([1, 1], 4)).toBe(2);
    expect(firstDescriptionRow([], 2)).toBe(0);
  });
});
