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
 * @file rating-values.spec.ts
 * @description Unit tests of the values of a rating: the icons, the texts and
 * the numbers, and the names for screen readers in each language.
 */

import { describe, expect, it } from 'vitest';
import { OHMYUI_TRANSLATIONS } from '../i18n/messages.js';
import {
  ratingIcons,
  ratingImageName,
  ratingLabel,
  ratingNumber,
  ratingValueName,
} from './rating-values.js';

const english = OHMYUI_TRANSLATIONS.en.rating;
const italian = OHMYUI_TRANSLATIONS.it.rating;

describe('ratingIcons', () => {
  it('should fill the icons up to the value, also in part', () => {
    const fills = (value: number | null) =>
      ratingIcons(value, 5, false).map((icon) => icon.fill);
    expect(fills(4.3)).toEqual([100, 100, 100, 100, 30]);
    expect(fills(null)).toEqual([0, 0, 0, 0, 0]);
    expect(fills(9)).toEqual([100, 100, 100, 100, 100]);
  });

  it('should have one value for each icon, or two with half values', () => {
    const values = (allowHalf: boolean) =>
      ratingIcons(null, 2, allowHalf).map((icon) => icon.values);
    expect(values(false)).toEqual([[1], [2]]);
    expect(values(true)).toEqual([
      [0.5, 1],
      [1.5, 2],
    ]);
  });
});

describe('ratingLabel', () => {
  it('should give a half value the text of its icon', () => {
    const labels = ['Poor', 'Good'];
    expect(ratingLabel(1.5, labels)).toBe('Good');
    expect(ratingLabel(2, labels)).toBe('Good');
    expect(ratingLabel(3, labels)).toBe('');
    expect(ratingLabel(0, labels)).toBe('');
    expect(ratingLabel(null, labels)).toBe('');
  });
});

describe('ratingNumber', () => {
  it('should use the decimal separator of the language', () => {
    expect(ratingNumber(3.75, 'en')).toBe('3.8');
    expect(ratingNumber(1.5, 'it')).toBe('1,5');
  });
});

describe('ratingValueName', () => {
  it('should count the stars, or the values of another icon', () => {
    expect(ratingValueName(1, 5, true, english, 'en')).toBe('1 star');
    expect(ratingValueName(0.5, 5, true, english, 'en')).toBe('0.5 stars');
    expect(ratingValueName(3, 5, false, english, 'en')).toBe('3 out of 5');
    expect(ratingValueName(1.5, 5, true, italian, 'it')).toBe('1,5 stelle');
  });
});

describe('ratingImageName', () => {
  it('should read the rating and the highest one', () => {
    expect(ratingImageName(4.3, 5, english, 'en')).toBe('Rated 4.3 out of 5');
    expect(ratingImageName(7, 5, english, 'en')).toBe('Rated 5 out of 5');
    expect(ratingImageName(null, 5, english, 'en')).toBe('Not rated');
    expect(ratingImageName(1.5, 2, italian, 'it')).toBe(
      'Valutazione: 1,5 su 2',
    );
  });
});
