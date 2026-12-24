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
 * @file slider-values.ts
 * @description Values of a slider: the steps and the limits, the thumbs of a
 * single value or of a range, the thumb that a pointer moves and the
 * positions along the track.
 */

import { decimalsOf } from '../number-input/number-text.js';

/** Value of a slider: one number, or the start and the end of a range. */
export type SliderValue = number | [number, number];

/** Limits of a slider. */
export interface SliderLimits {
  /** Lowest value. */
  min: number;
  /** Highest value. */
  max: number;
  /** Distance between two values the slider can take. */
  step: number;
}

/**
 * Nearest value on a step, inside the limits. As in native sliders, a highest
 * value that is not on a step is out of reach.
 *
 * @param value The value.
 * @param limits Limits of the slider.
 */
export function snapSliderValue(value: number, limits: SliderLimits): number {
  const { min } = limits;
  const max = Math.max(min, limits.max);
  const step = limits.step > 0 ? limits.step : 1;
  const decimals = Math.max(decimalsOf(min), decimalsOf(step));
  const onStep = (steps: number) =>
    Number((min + steps * step).toFixed(decimals));
  const snapped = onStep(Math.round((value - min) / step));
  return Math.min(
    Math.max(snapped, min),
    // The margin covers the errors of binary decimals, as in 0.3 / 0.1.
    onStep(Math.floor((max - min) / step + 1e-9)),
  );
}

/**
 * Values of the thumbs, on a step and inside the limits: one, or the start
 * and the end of a range.
 *
 * @param value Value of the slider.
 * @param range Whether the slider has two thumbs.
 * @param limits Limits of the slider.
 */
export function sliderThumbs(
  value: SliderValue,
  range: boolean,
  limits: SliderLimits,
): number[] {
  if (range) {
    const [first, second] = Array.isArray(value) ? value : [limits.min, value];
    const start = snapSliderValue(first, limits);
    const end = snapSliderValue(second, limits);
    return start <= end ? [start, end] : [end, start];
  }
  const single = Array.isArray(value) ? value[1] : value;
  return [snapSliderValue(single, limits)];
}

/**
 * Value of the slider from the values of its thumbs.
 *
 * @param thumbs Values of the thumbs.
 */
export function sliderValue(thumbs: readonly number[]): SliderValue {
  return thumbs.length > 1 ? [thumbs[0], thumbs[1]] : thumbs[0];
}

/**
 * Values of the thumbs after one of them moves. The thumb stays on a step,
 * inside the limits and on its side of the other one.
 *
 * @param thumbs Values of the thumbs.
 * @param index Index of the thumb that moves.
 * @param value Value where it moves.
 * @param limits Limits of the slider.
 */
export function moveSliderThumb(
  thumbs: readonly number[],
  index: number,
  value: number,
  limits: SliderLimits,
): number[] {
  let next = snapSliderValue(value, limits);
  if (thumbs.length > 1) {
    next = index === 0 ? Math.min(next, thumbs[1]) : Math.max(next, thumbs[0]);
  }
  return thumbs.map((thumb, position) => (position === index ? next : thumb));
}

/**
 * Index of the thumb of a range that is the nearest to a value.
 *
 * @param thumbs Values of the thumbs.
 * @param value The value, for example under the pointer.
 */
export function nearestSliderThumb(
  thumbs: readonly number[],
  value: number,
): number {
  const [start, end] = thumbs;
  if (value < start) return 0;
  if (value > end) return 1;
  return value - start <= end - value ? 0 : 1;
}

/**
 * Index of the thumb drawn above the other one: the last one used or, when
 * the two are at the same value, the one that can still move.
 *
 * @param thumbs Values of the thumbs.
 * @param last Index of the last thumb used.
 * @param limits Limits of the slider.
 */
export function topSliderThumb(
  thumbs: readonly number[],
  last: number,
  limits: SliderLimits,
): number {
  const [start, end] = thumbs;
  if (start !== end) return last;
  return start >= (limits.min + limits.max) / 2 ? 0 : 1;
}

/**
 * Position of a value along the track, from 0 to 100.
 *
 * @param value The value.
 * @param limits Limits of the slider.
 */
export function sliderPercent(value: number, limits: SliderLimits): number {
  const span = limits.max - limits.min;
  return span > 0 ? ((value - limits.min) / span) * 100 : 0;
}
