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
 * @file color-convert.ts
 * @description Colors of the ColorPicker components: the typed CSS colors
 * in hex, `rgb()` and `hsl()` form, the conversions between RGB, HSV and
 * HSL, and the colors written in each form. The component packages do not
 * export them.
 */

/** Form of a written color. */
export type ColorFormat = 'hex' | 'rgb' | 'hsl';

/** A color as red, green and blue from 0 to 255 and alpha from 0 to 1. */
export interface RgbaColor {
  r: number;
  g: number;
  b: number;
  a: number;
}

/**
 * A color as hue from 0 to 360, saturation and value from 0 to 1 and alpha
 * from 0 to 1: the axes of the color area and of the sliders.
 */
export interface HsvaColor {
  h: number;
  s: number;
  v: number;
  a: number;
}

const HEX_PATTERN = /^#?([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i;
const FUNCTION_PATTERN = /^(rgba?|hsla?)\(\s*([^)]*)\)$/i;

/**
 * Color of a typed CSS text, or null when the text is not a color: hex
 * with 3, 4, 6 or 8 digits, with or without `#`; `rgb()` and `rgba()` with
 * numbers or percentages; `hsl()` and `hsla()` with the hue in degrees;
 * with commas or spaces, and the alpha after a comma or a slash.
 *
 * @param text The typed text.
 */
export function parseColor(text: string | null | undefined): RgbaColor | null {
  if (typeof text !== 'string') return null;
  const value = text.trim().toLowerCase();
  const hex = HEX_PATTERN.exec(value);
  if (hex) return parseHex(hex[1]);
  const call = FUNCTION_PATTERN.exec(value);
  if (!call) return null;
  const parts = call[2]
    .replace(/\s*\/\s*/, ',')
    .split(/\s*,\s*|\s+/)
    .filter(Boolean);
  if (parts.length !== 3 && parts.length !== 4) return null;
  const alpha = parts.length === 4 ? parseAlpha(parts[3]) : 1;
  if (alpha === null) return null;
  if (call[1].startsWith('rgb')) {
    const [r, g, b] = parts.slice(0, 3).map(parseChannel);
    if (r === null || g === null || b === null) return null;
    return { r, g, b, a: alpha };
  }
  const h = parseHue(parts[0]);
  const s = parsePercent(parts[1]);
  const l = parsePercent(parts[2]);
  if (h === null || s === null || l === null) return null;
  return { ...hslToRgb(h, s, l), a: alpha };
}

/**
 * HSV form of a color. Gray colors have no hue: they keep the given one, so
 * that the hue slider does not jump.
 *
 * @param color The color.
 * @param hue Hue to keep for gray colors.
 */
export function rgbToHsv(color: RgbaColor, hue = 0): HsvaColor {
  const r = color.r / 255;
  const g = color.g / 255;
  const b = color.b / 255;
  const max = Math.max(r, g, b);
  const delta = max - Math.min(r, g, b);
  let h = hue;
  if (delta > 0) {
    if (max === r) h = 60 * (((g - b) / delta + 6) % 6);
    else if (max === g) h = 60 * ((b - r) / delta + 2);
    else h = 60 * ((r - g) / delta + 4);
  }
  return { h, s: max === 0 ? 0 : delta / max, v: max, a: color.a };
}

/**
 * RGB form of an HSV color, with whole channels.
 *
 * @param color The color.
 */
export function hsvToRgb(color: HsvaColor): RgbaColor {
  const channel = (n: number) => {
    const k = (n + color.h / 60) % 6;
    const value =
      color.v - color.v * color.s * Math.max(0, Math.min(k, 4 - k, 1));
    return Math.round(value * 255);
  };
  return { r: channel(5), g: channel(3), b: channel(1), a: color.a };
}

/**
 * RGB form of an HSL color, with whole channels.
 *
 * @param h Hue from 0 to 360.
 * @param s Saturation from 0 to 1.
 * @param l Lightness from 0 to 1.
 */
export function hslToRgb(
  h: number,
  s: number,
  l: number,
): { r: number; g: number; b: number } {
  const a = s * Math.min(l, 1 - l);
  const channel = (n: number) => {
    const k = (n + h / 30) % 12;
    return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))));
  };
  return { r: channel(0), g: channel(8), b: channel(4) };
}

/**
 * Color written in a form: `#3b82f6`, `rgb(59, 130, 246)` or
 * `hsl(217, 91%, 60%)`. An alpha below 1 is written when `withAlpha` is
 * true: `#3b82f680`, `rgba(59, 130, 246, 0.5)`, `hsla(217, 91%, 60%, 0.5)`.
 *
 * @param color The color.
 * @param format The form.
 * @param withAlpha Whether the alpha is written.
 * @param hue Hue to keep for gray colors in `hsl()`.
 */
export function formatColor(
  color: RgbaColor,
  format: ColorFormat,
  withAlpha: boolean,
  hue = 0,
): string {
  const alpha = withAlpha && color.a < 1 ? round(color.a, 2) : 1;
  if (format === 'rgb') {
    const channels = `${color.r}, ${color.g}, ${color.b}`;
    return alpha < 1 ? `rgba(${channels}, ${alpha})` : `rgb(${channels})`;
  }
  if (format === 'hsl') {
    const { h, s, l } = rgbToHsl(color, hue);
    const values = `${h}, ${s}%, ${l}%`;
    return alpha < 1 ? `hsla(${values}, ${alpha})` : `hsl(${values})`;
  }
  const hex = [color.r, color.g, color.b]
    .map((channel) => channel.toString(16).padStart(2, '0'))
    .join('');
  return alpha < 1
    ? `#${hex}${Math.round(alpha * 255)
        .toString(16)
        .padStart(2, '0')}`
    : `#${hex}`;
}

/**
 * Whole hue in degrees and whole saturation and lightness in percent of a
 * color.
 *
 * @param color The color.
 * @param hue Hue to keep for gray colors.
 */
export function rgbToHsl(
  color: RgbaColor,
  hue = 0,
): { h: number; s: number; l: number } {
  const { h, s: sv, v } = rgbToHsv(color, hue);
  const l = v * (1 - sv / 2);
  const s = l === 0 || l === 1 ? 0 : (v - l) / Math.min(l, 1 - l);
  return {
    h: Math.round(h) % 360,
    s: Math.round(s * 100),
    l: Math.round(l * 100),
  };
}

/**
 * Relative luminance of a color, from 0 for black to 1 for white, as WCAG
 * computes it.
 *
 * @param color The color.
 */
export function luminance(color: RgbaColor): number {
  const linear = (channel: number) => {
    const value = channel / 255;
    return value <= 0.04045
      ? value / 12.92
      : Math.pow((value + 0.055) / 1.055, 2.4);
  };
  return (
    0.2126 * linear(color.r) +
    0.7152 * linear(color.g) +
    0.0722 * linear(color.b)
  );
}

/** Color of the digits of a hex color. */
function parseHex(digits: string): RgbaColor {
  const full =
    digits.length <= 4
      ? digits
          .split('')
          .map((digit) => digit + digit)
          .join('')
      : digits;
  const channel = (index: number) =>
    parseInt(full.slice(index * 2, index * 2 + 2), 16);
  return {
    r: channel(0),
    g: channel(1),
    b: channel(2),
    a: full.length === 8 ? round(channel(3) / 255, 2) : 1,
  };
}

/** A channel from 0 to 255, or a percentage of it. */
function parseChannel(text: string): number | null {
  const percent = text.endsWith('%');
  const value = Number(percent ? text.slice(0, -1) : text);
  if (!Number.isFinite(value) || value < 0) return null;
  const channel = percent ? (value / 100) * 255 : value;
  return channel > 255 ? null : Math.round(channel);
}

/** An alpha from 0 to 1, or a percentage. */
function parseAlpha(text: string): number | null {
  const percent = text.endsWith('%');
  const value = Number(percent ? text.slice(0, -1) : text);
  if (!Number.isFinite(value) || value < 0) return null;
  const alpha = percent ? value / 100 : value;
  return alpha > 1 ? null : round(alpha, 2);
}

/** A hue in degrees, with or without `deg`. */
function parseHue(text: string): number | null {
  const value = Number(text.replace(/deg$/, ''));
  return Number.isFinite(value) ? ((value % 360) + 360) % 360 : null;
}

/** A percentage from 0 to 100, as a number from 0 to 1. */
function parsePercent(text: string): number | null {
  const value = Number(text.replace(/%$/, ''));
  return Number.isFinite(value) && value >= 0 && value <= 100
    ? value / 100
    : null;
}

/** A number rounded to some decimals. */
function round(value: number, decimals: number): number {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
}
