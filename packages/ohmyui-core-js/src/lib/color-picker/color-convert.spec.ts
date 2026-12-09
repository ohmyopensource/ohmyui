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
 * @file color-convert.spec.ts
 * @description Unit tests of the colors of ColorPicker: the typed CSS colors,
 * the conversions between RGB, HSV and HSL and the written colors.
 */

import { describe, it, expect } from 'vitest';
import {
  formatColor,
  hsvToRgb,
  luminance,
  parseColor,
  rgbToHsl,
  rgbToHsv,
} from './color-convert.js';

const blue = { r: 59, g: 130, b: 246, a: 1 };

describe('color convert', () => {
  it('should read typed colors', () => {
    expect(parseColor('#3b82f6')).toEqual(blue);
    expect(parseColor(' 3B82F6 ')).toEqual(blue);
    expect(parseColor('#abc')).toEqual({ r: 170, g: 187, b: 204, a: 1 });
    expect(parseColor('#3b82f680')).toEqual({ ...blue, a: 0.5 });
    expect(parseColor('rgb(59, 130, 246)')).toEqual(blue);
    expect(parseColor('rgb(59 130 246 / 50%)')).toEqual({ ...blue, a: 0.5 });
    expect(parseColor('rgba(100%, 0%, 0%, 0.25)')).toEqual({
      r: 255,
      g: 0,
      b: 0,
      a: 0.25,
    });
    expect(parseColor('hsl(217, 91%, 60%)')).toEqual({
      r: 60,
      g: 131,
      b: 246,
      a: 1,
    });
    expect(parseColor('hsla(120deg 100% 25% / 0.8)')).toEqual({
      r: 0,
      g: 128,
      b: 0,
      a: 0.8,
    });
    for (const text of ['#12', 'rgb(300, 0, 0)', 'hsl(0, 120%, 50%)', 'red']) {
      expect(parseColor(text)).toBeNull();
    }
  });

  it('should convert between RGB, HSV and HSL', () => {
    const hsv = rgbToHsv(blue);
    expect(Math.round(hsv.h)).toBe(217);
    expect(hsv.v).toBeCloseTo(0.965, 3);
    expect(hsvToRgb(hsv)).toEqual(blue);
    expect(rgbToHsv({ r: 128, g: 128, b: 128, a: 1 }, 200).h).toBe(200);
    expect(rgbToHsl(blue)).toEqual({ h: 217, s: 91, l: 60 });
    expect(luminance({ r: 255, g: 255, b: 255, a: 1 })).toBeCloseTo(1, 5);
    expect(luminance({ r: 0, g: 0, b: 0, a: 1 })).toBe(0);
  });

  it('should write colors in each form', () => {
    expect(formatColor(blue, 'hex', false)).toBe('#3b82f6');
    expect(formatColor(blue, 'rgb', false)).toBe('rgb(59, 130, 246)');
    expect(formatColor(blue, 'hsl', false)).toBe('hsl(217, 91%, 60%)');
    const half = { ...blue, a: 0.5 };
    expect(formatColor(half, 'hex', true)).toBe('#3b82f680');
    expect(formatColor(half, 'rgb', true)).toBe('rgba(59, 130, 246, 0.5)');
    expect(formatColor(half, 'hsl', true)).toBe('hsla(217, 91%, 60%, 0.5)');
    expect(formatColor(half, 'hex', false)).toBe('#3b82f6');
    expect(
      formatColor({ r: 128, g: 128, b: 128, a: 1 }, 'hsl', false, 40),
    ).toBe('hsl(40, 0%, 50%)');
  });
});
