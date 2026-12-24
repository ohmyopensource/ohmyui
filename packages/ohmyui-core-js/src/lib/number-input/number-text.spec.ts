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
 * @file number-text.spec.ts
 * @description Unit tests of the numbers of a number field: the typed texts,
 * the text of a value in each language, the limits, the steps and the
 * keyboard of touch devices.
 */

import { describe, expect, it } from 'vitest';
import {
  addNumberSteps,
  formatNumberText,
  limitNumber,
  numberInputMode,
  parseNumberText,
} from './number-text.js';

describe('parseNumberText', () => {
  it('should read numbers with a point or a comma', () => {
    expect(parseNumberText('12')).toBe(12);
    expect(parseNumberText(' -3,5 ')).toBe(-3.5);
    expect(parseNumberText('.5')).toBe(0.5);
    expect(parseNumberText('1.234,56')).toBe(1234.56);
    expect(parseNumberText('1,234.56')).toBe(1234.56);
    expect(parseNumberText('1 000')).toBe(1000);
  });

  it('should tell an empty text from a text that is not a number', () => {
    expect(parseNumberText('  ')).toBeNull();
    expect(parseNumberText('abc')).toBeUndefined();
    expect(parseNumberText('1-2')).toBeUndefined();
  });
});

describe('formatNumberText', () => {
  it('should show the decimals of the precision, or of the step', () => {
    expect(formatNumberText(2, 1, null, 'en')).toBe('2');
    expect(formatNumberText(2, 0.5, null, 'en')).toBe('2.0');
    expect(formatNumberText(2.25, 0.5, null, 'en')).toBe('2.25');
    expect(formatNumberText(2.25, 0.5, 1, 'en')).toBe('2.3');
    expect(formatNumberText(null, 1, null, 'en')).toBe('');
  });

  it('should use the decimal separator of the language', () => {
    expect(formatNumberText(2.5, 1, null, 'it')).toBe('2,5');
  });
});

describe('limitNumber', () => {
  it('should round the value and keep it inside the limits', () => {
    const limits = { min: 0, max: 10, precision: 1 };
    expect(limitNumber(2.46, limits)).toBe(2.5);
    expect(limitNumber(-4, limits)).toBe(0);
    expect(limitNumber(12, limits)).toBe(10);
    expect(limitNumber(12, { min: null, max: null, precision: null })).toBe(12);
  });
});

describe('addNumberSteps', () => {
  it('should add steps without the errors of binary decimals', () => {
    expect(addNumberSteps(0.1, 2, 0.1)).toBe(0.3);
    expect(addNumberSteps(5, -10, 1)).toBe(-5);
  });

  it('should start from 0 when the field is empty', () => {
    expect(addNumberSteps(null, 1, 5)).toBe(0);
  });
});

describe('numberInputMode', () => {
  it('should show only digits for positive integers', () => {
    expect(numberInputMode(0, 1, null)).toBe('numeric');
    expect(numberInputMode(0, 0.5, 0)).toBe('numeric');
    expect(numberInputMode(0, 0.5, null)).toBe('decimal');
    expect(numberInputMode(0, 1, 2)).toBe('decimal');
    expect(numberInputMode(null, 1, null)).toBe('decimal');
    expect(numberInputMode(-5, 1, null)).toBe('decimal');
  });
});
