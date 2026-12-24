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
 * @file color-panel.ts
 * @description Dialog of a color picker: the color that its area and its
 * sliders show, the moves with the pointer and with the keys, the typed
 * color, the suggested colors and the eye dropper of the browser.
 */

import {
  formatColor,
  hsvToRgb,
  luminance,
  parseColor,
  rgbToHsv,
  type ColorFormat,
  type HsvaColor,
  type RgbaColor,
} from './color-convert.js';

/** A suggested color: a CSS color, or a color with a name. */
export type ColorSwatch = string | { color: string; label: string };

/** A suggested color ready to show. */
export interface ColorSwatchView {
  /** The color written in the chosen form. */
  value: string;
  /** CSS color of the swatch. */
  css: string;
  /** Name of the swatch. */
  label: string;
  /** Whether the swatch is the chosen color. */
  selected: boolean;
  /** Whether a light check shows better than a dark one on the swatch. */
  dark: boolean;
}

/** The eye dropper of the browser, where there is one. */
export interface EyeDropperApi {
  open(): Promise<{ sRGBHex: string }>;
}

/** Color of the dialog when no color is chosen. */
export const EMPTY_COLOR: HsvaColor = { h: 0, s: 0, v: 0, a: 1 };

/** Example of each form, for an empty field. */
export const COLOR_EXAMPLES: Record<ColorFormat, string> = {
  hex: '#rrggbb',
  rgb: 'rgb(r, g, b)',
  hsl: 'hsl(h, s%, l%)',
};

/** Part of the area that an arrow moves by; ten times with Shift. */
const STEP = 0.01;

/**
 * Color of a value, opaque without `alpha`, or null when it is not a color.
 *
 * @param value CSS color, or null.
 * @param alpha Whether the color has an opacity.
 */
export function chosenColor(
  value: string | null | undefined,
  alpha: boolean,
): RgbaColor | null {
  const color = parseColor(value);
  return color && !alpha ? { ...color, a: 1 } : color;
}

/**
 * Typed color written in the chosen form, or null when the text is not a
 * color.
 *
 * @param text Typed text.
 * @param format The form.
 * @param alpha Whether the color has an opacity.
 * @param hue Hue to keep for gray colors in `hsl()`.
 */
export function typedColor(
  text: string,
  format: ColorFormat,
  alpha: boolean,
  hue: number,
): string | null {
  const color = chosenColor(text, alpha);
  return color && formatColor(color, format, alpha, hue);
}

/**
 * Color that the dialog shows for the chosen one. The place in the area stays
 * exact when it already gives that color, and gray colors keep the last hue.
 *
 * @param color Chosen color, or null.
 * @param last Color that the dialog showed.
 */
export function dialogColor(
  color: RgbaColor | null,
  last: HsvaColor,
): HsvaColor {
  if (!color) return { ...EMPTY_COLOR, h: last.h };
  const shown = hsvToRgb(last);
  const same =
    shown.r === color.r &&
    shown.g === color.g &&
    shown.b === color.b &&
    Math.abs(last.a - color.a) < 0.005;
  return same ? last : rgbToHsv(color, last.h);
}

/**
 * Color under a pointer in the area: the saturation from left to right, the
 * brightness from bottom to top. Null when the area has no size.
 *
 * @param color Color that the dialog shows.
 * @param box Place of the area in the viewport.
 * @param x Horizontal position of the pointer.
 * @param y Vertical position of the pointer.
 */
export function colorAtPointer(
  color: HsvaColor,
  box: { left: number; top: number; width: number; height: number },
  x: number,
  y: number,
): HsvaColor | null {
  if (!box.width || !box.height) return null;
  return {
    ...color,
    s: unit((x - box.left) / box.width),
    v: unit(1 - (y - box.top) / box.height),
  };
}

/**
 * Color after a key pressed in the area, or null for a key that does not move
 * it: Left, Right, Home and End change the saturation, Up, Down, Page Up and
 * Page Down the brightness.
 *
 * @param color Color that the dialog shows.
 * @param key Name of the key.
 * @param shift Whether Shift is pressed: an arrow moves ten times as much.
 */
export function colorAfterKey(
  color: HsvaColor,
  key: string,
  shift: boolean,
): HsvaColor | null {
  const step = shift ? STEP * 10 : STEP;
  const { s, v } = color;
  switch (key) {
    case 'ArrowLeft':
      return { ...color, s: unit(s - step) };
    case 'ArrowRight':
      return { ...color, s: unit(s + step) };
    case 'ArrowDown':
      return { ...color, v: unit(v - step) };
    case 'ArrowUp':
      return { ...color, v: unit(v + step) };
    case 'PageDown':
      return { ...color, v: unit(v - STEP * 10) };
    case 'PageUp':
      return { ...color, v: unit(v + STEP * 10) };
    case 'Home':
      return { ...color, s: 0 };
    case 'End':
      return { ...color, s: 1 };
    default:
      return null;
  }
}

/**
 * Suggested colors ready to show, without the texts that are not a color.
 *
 * @param swatches Suggested colors.
 * @param chosen Chosen color, or null.
 * @param format Form of the values.
 * @param alpha Whether the colors have an opacity.
 */
export function colorSwatches(
  swatches: readonly ColorSwatch[],
  chosen: RgbaColor | null,
  format: ColorFormat,
  alpha: boolean,
): ColorSwatchView[] {
  const key = chosen && formatColor(chosen, 'hex', alpha);
  const views: ColorSwatchView[] = [];
  for (const swatch of swatches) {
    const text = typeof swatch === 'string' ? swatch : swatch.color;
    const color = chosenColor(text, alpha);
    if (!color) continue;
    const value = formatColor(color, format, alpha);
    views.push({
      value,
      css: formatColor(color, 'rgb', true),
      label: typeof swatch === 'string' ? value : swatch.label,
      selected: key === formatColor(color, 'hex', alpha),
      dark: color.a > 0.5 && luminance(color) < 0.4,
    });
  }
  return views;
}

/**
 * Index of the suggested color that a key moves to, or null for a key that
 * does not move.
 *
 * @param index Index of the color with the focus.
 * @param count Number of suggested colors.
 * @param key Name of the key.
 */
export function swatchAfterKey(
  index: number,
  count: number,
  key: string,
): number | null {
  switch (key) {
    case 'ArrowRight':
    case 'ArrowDown':
      return Math.min(index + 1, count - 1);
    case 'ArrowLeft':
    case 'ArrowUp':
      return Math.max(index - 1, 0);
    case 'Home':
      return 0;
    case 'End':
      return count - 1;
    default:
      return null;
  }
}

/**
 * The eye dropper of the browser, or null where there is none.
 *
 * @param view Window of the page, or null without one.
 */
export function eyeDropperOf(view: Window | null): EyeDropperApi | null {
  const EyeDropper = (
    view as (Window & { EyeDropper?: new () => EyeDropperApi }) | null
  )?.EyeDropper;
  return EyeDropper ? new EyeDropper() : null;
}

/** A number kept between 0 and 1. */
function unit(value: number): number {
  return Math.min(Math.max(value, 0), 1);
}
