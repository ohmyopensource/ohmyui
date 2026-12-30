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
 * @file slider-values.spec.ts
 * @description Unit tests of the values of a slider: the steps and the
 * limits, the thumbs of a value and of a range, their moves, the nearest and
 * the top thumb, and the positions along the track.
 */

import { describe, expect, it } from 'vitest';
import {
  moveSliderThumb,
  nearestSliderThumb,
  sliderPercent,
  sliderThumbs,
  sliderValue,
  snapSliderValue,
  topSliderThumb,
} from './slider-values.js';

const limits = { min: 0, max: 100, step: 10 };

describe('snapSliderValue', () => {
  it('should keep the value on a step and inside the limits', () => {
    expect(snapSliderValue(47, limits)).toBe(50);
    expect(snapSliderValue(140, limits)).toBe(100);
    expect(snapSliderValue(-3, limits)).toBe(0);
    expect(snapSliderValue(3.1, { min: 0, max: 5, step: 0.25 })).toBe(3);
    expect(snapSliderValue(0.32, { min: 0, max: 1, step: 0.1 })).toBe(0.3);
  });

  it('should reach the limits with decimal steps', () => {
    expect(snapSliderValue(0.3, { min: 0, max: 0.3, step: 0.1 })).toBe(0.3);
    expect(snapSliderValue(1.4, { min: 0.5, max: 3.5, step: 1 })).toBe(1.5);
  });

  it('should not reach a highest value that is not on a step', () => {
    expect(snapSliderValue(10, { min: 0, max: 10, step: 4 })).toBe(8);
  });
});

describe('sliderThumbs', () => {
  it('should give one thumb, or the start and the end of a range', () => {
    expect(sliderThumbs(42, false, limits)).toEqual([40]);
    expect(sliderThumbs([20, 60], false, limits)).toEqual([60]);
    expect(sliderThumbs([60, 20], true, limits)).toEqual([20, 60]);
    expect(sliderThumbs(70, true, limits)).toEqual([0, 70]);
  });

  it('should be the opposite of sliderValue', () => {
    expect(sliderValue([40])).toBe(40);
    expect(sliderValue([20, 60])).toEqual([20, 60]);
  });
});

describe('moveSliderThumb', () => {
  it('should move a thumb and keep the order of a range', () => {
    expect(moveSliderThumb([40], 0, 73, limits)).toEqual([70]);
    expect(moveSliderThumb([20, 60], 0, 80, limits)).toEqual([60, 60]);
    expect(moveSliderThumb([20, 60], 1, 5, limits)).toEqual([20, 20]);
  });
});

describe('nearestSliderThumb', () => {
  it('should choose the nearest thumb, and the one that can move', () => {
    expect(nearestSliderThumb([20, 60], 30)).toBe(0);
    expect(nearestSliderThumb([20, 60], 50)).toBe(1);
    expect(nearestSliderThumb([40, 40], 10)).toBe(0);
    expect(nearestSliderThumb([40, 40], 90)).toBe(1);
  });
});

describe('topSliderThumb', () => {
  it('should be the last one used, or the one that can still move', () => {
    expect(topSliderThumb([20, 60], 0, limits)).toBe(0);
    expect(topSliderThumb([100, 100], 1, limits)).toBe(0);
    expect(topSliderThumb([0, 0], 0, limits)).toBe(1);
  });
});

describe('sliderPercent', () => {
  it('should give the position along the track', () => {
    expect(sliderPercent(15, { min: 10, max: 20, step: 1 })).toBe(50);
    expect(sliderPercent(5, { min: 5, max: 5, step: 1 })).toBe(0);
  });
});
