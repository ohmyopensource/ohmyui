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
 * @file color-panel.spec.ts
 * @description Unit tests of the dialog of a color picker: the chosen and the
 * typed color, the color that the dialog shows, the moves with the pointer
 * and with the keys, the suggested colors and the eye dropper.
 */

import { describe, expect, it } from 'vitest';
import {
  EMPTY_COLOR,
  chosenColor,
  colorAfterKey,
  colorAtPointer,
  colorSwatches,
  dialogColor,
  eyeDropperOf,
  swatchAfterKey,
  typedColor,
} from './color-panel.js';

const middle = { h: 200, s: 0.5, v: 0.5, a: 1 };

describe('chosen color', () => {
  it('should drop the opacity without alpha', () => {
    expect(chosenColor('#ff000080', false)).toEqual({
      r: 255,
      g: 0,
      b: 0,
      a: 1,
    });
    expect(chosenColor('#ff000080', true)?.a).toBe(0.5);
    expect(chosenColor('nope', true)).toBeNull();
    expect(typedColor('hsl(120 50% 40%)', 'hex', false, 0)).toBe('#339933');
    expect(typedColor('#808080', 'hsl', false, 210)).toBe('hsl(210, 0%, 50%)');
    expect(typedColor('blue-ish', 'hex', false, 0)).toBeNull();
  });

  it('should keep the place in the area and the hue', () => {
    const red = { r: 255, g: 0, b: 0, a: 1 };
    const exact = { h: 0, s: 0.999, v: 1, a: 1 };
    expect(dialogColor(red, exact)).toBe(exact);
    expect(dialogColor(red, middle)).toEqual({ h: 0, s: 1, v: 1, a: 1 });
    expect(dialogColor({ r: 0, g: 0, b: 0, a: 1 }, middle)).toEqual({
      h: 200,
      s: 0,
      v: 0,
      a: 1,
    });
    expect(dialogColor(null, middle)).toEqual({ ...EMPTY_COLOR, h: 200 });
  });
});

describe('moves in the area', () => {
  it('should follow the pointer inside the area', () => {
    const box = { left: 10, top: 20, width: 200, height: 100 };
    expect(colorAtPointer(middle, box, 60, 45)).toEqual({
      ...middle,
      s: 0.25,
      v: 0.75,
    });
    expect(colorAtPointer(middle, box, 500, -30)).toEqual({
      ...middle,
      s: 1,
      v: 1,
    });
    expect(colorAtPointer(middle, { ...box, width: 0 }, 60, 45)).toBeNull();
  });

  it('should move with the keys', () => {
    expect(colorAfterKey(middle, 'ArrowRight', false)?.s).toBeCloseTo(0.51);
    expect(colorAfterKey(middle, 'ArrowLeft', true)?.s).toBeCloseTo(0.4);
    expect(colorAfterKey(middle, 'ArrowUp', false)?.v).toBeCloseTo(0.51);
    expect(colorAfterKey(middle, 'PageDown', false)?.v).toBeCloseTo(0.4);
    expect(colorAfterKey(middle, 'Home', false)?.s).toBe(0);
    expect(colorAfterKey(middle, 'End', false)?.s).toBe(1);
    expect(colorAfterKey({ ...middle, v: 1 }, 'PageUp', false)?.v).toBe(1);
    expect(colorAfterKey(middle, 'Enter', false)).toBeNull();
  });
});

describe('suggested colors', () => {
  it('should be ready to show, without the wrong ones', () => {
    const swatches = colorSwatches(
      [
        { color: '#ef4444', label: 'Red' },
        '#3b82f6',
        { color: 'nope', label: 'Broken' },
        { color: '#111827', label: 'Ink' },
      ],
      chosenColor('rgb(59, 130, 246)', false),
      'hex',
      false,
    );
    expect(swatches.map((swatch) => swatch.label)).toEqual([
      'Red',
      '#3b82f6',
      'Ink',
    ]);
    expect(swatches.map((swatch) => swatch.selected)).toEqual([
      false,
      true,
      false,
    ]);
    expect(swatches[1].css).toBe('rgb(59, 130, 246)');
    expect(swatches[2].dark).toBe(true);
  });

  it('should move with the keys and stop at the ends', () => {
    expect(swatchAfterKey(1, 3, 'ArrowRight')).toBe(2);
    expect(swatchAfterKey(2, 3, 'ArrowDown')).toBe(2);
    expect(swatchAfterKey(0, 3, 'ArrowLeft')).toBe(0);
    expect(swatchAfterKey(1, 3, 'End')).toBe(2);
    expect(swatchAfterKey(1, 3, 'Tab')).toBeNull();
  });
});

describe('eyeDropperOf', () => {
  it('should give the eye dropper of the browser', async () => {
    expect(eyeDropperOf(null)).toBeNull();
    expect(eyeDropperOf(window)).toBeNull();
    const view = {
      EyeDropper: class {
        open() {
          return Promise.resolve({ sRGBHex: '#22c55e' });
        }
      },
    };
    const picked = eyeDropperOf(view as unknown as Window)?.open();
    await expect(picked).resolves.toEqual({ sRGBHex: '#22c55e' });
  });
});
