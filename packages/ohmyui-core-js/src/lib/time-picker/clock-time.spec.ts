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
 * @file clock-time.spec.ts
 * @description Unit tests of the times of the day: the value as text, the
 * typed and written time in 12-hour and 24-hour form, and the steps and
 * limits of the times that can be chosen.
 */

import { describe, it, expect } from 'vitest';
import {
  clockSeconds,
  clockText,
  firstAligned,
  firstAllowed,
  formatClock,
  hourCycleOf,
  isValidClock,
  lastAligned,
  lastAllowed,
  nearestAllowed,
  parseClock,
  spanAllowed,
  type ClockOptions,
} from './clock-time.js';

const periods = { am: 'AM', pm: 'PM' };

/** Seconds of the day of a time. */
function at(hours: number, minutes = 0, seconds = 0): number {
  return hours * 3600 + minutes * 60 + seconds;
}

/** Steps and limits with some of them changed. */
function options(changes: Partial<ClockOptions> = {}): ClockOptions {
  return {
    minuteStep: 1,
    secondStep: 1,
    seconds: false,
    min: null,
    max: null,
    ...changes,
  };
}

describe('clock time', () => {
  it('should read and write the value', () => {
    expect(isValidClock('09:05')).toBe(true);
    expect(isValidClock('23:59:59')).toBe(true);
    expect(isValidClock('24:00')).toBe(false);
    expect(isValidClock('9:05')).toBe(false);
    expect(clockSeconds('14:30:15')).toBe(at(14, 30, 15));
    expect(clockSeconds('nope')).toBeNull();
    expect(clockText(at(9, 5, 7), false)).toBe('09:05');
    expect(clockText(at(9, 5, 7), true)).toBe('09:05:07');
    expect(hourCycleOf('en')).toBe(12);
    expect(hourCycleOf('it')).toBe(24);
  });

  it('should write the time in 12-hour and 24-hour form', () => {
    expect(formatClock(at(14, 5), 12, periods, false)).toBe('2:05 PM');
    expect(formatClock(at(0, 5), 12, periods, false)).toBe('12:05 AM');
    expect(formatClock(at(12, 0), 12, periods, false)).toBe('12:00 PM');
    expect(formatClock(at(9, 5, 30), 24, periods, true)).toBe('09:05:30');
  });

  it('should read typed times', () => {
    expect(parseClock('14:30', periods)).toBe(at(14, 30));
    expect(parseClock(' 9.05 ', periods)).toBe(at(9, 5));
    expect(parseClock('930', periods)).toBe(at(9, 30));
    expect(parseClock('1430', periods)).toBe(at(14, 30));
    expect(parseClock('143005', periods)).toBe(at(14, 30, 5));
    expect(parseClock('7', periods)).toBe(at(7));
    expect(parseClock('2:30 pm', periods)).toBe(at(14, 30));
    expect(parseClock('2p', periods)).toBe(at(14));
    expect(parseClock('12:15 a.m.', periods)).toBe(at(0, 15));
    expect(parseClock('12 PM', periods)).toBe(at(12));
    expect(parseClock('13 pm', periods)).toBeNull();
    expect(parseClock('25:00', periods)).toBeNull();
    expect(parseClock('9:5', periods)).toBeNull();
    expect(parseClock('later', periods)).toBeNull();
  });

  it('should find the times on the steps', () => {
    const quarter = options({ minuteStep: 15 });
    expect(firstAligned(at(9, 1), quarter)).toBe(at(9, 15));
    expect(firstAligned(at(9, 50), quarter)).toBe(at(10));
    expect(firstAligned(at(23, 50), quarter)).toBeNull();
    expect(lastAligned(at(9, 14, 59), quarter)).toBe(at(9));
    const tens = options({ seconds: true, secondStep: 10 });
    expect(firstAligned(at(9, 0, 55), tens)).toBe(at(9, 1));
    expect(lastAligned(at(9, 1, 5), tens)).toBe(at(9, 1));
    expect(lastAligned(at(9, 0, 59), tens)).toBe(at(9, 0, 50));
  });

  it('should keep the times within the limits', () => {
    const office = options({ minuteStep: 30, min: at(9, 10), max: at(17) });
    expect(firstAllowed(0, office)).toBe(at(9, 30));
    expect(lastAllowed(at(23), office)).toBe(at(17));
    expect(lastAllowed(at(9, 20), office)).toBeNull();
    expect(spanAllowed(at(8), at(8, 59, 59), office)).toBe(false);
    expect(spanAllowed(at(9), at(9, 59, 59), office)).toBe(true);
    expect(nearestAllowed(at(12, 14), office)).toBe(at(12));
    expect(nearestAllowed(at(12, 15), office)).toBe(at(12, 30));
    expect(nearestAllowed(at(20), office)).toBe(at(17));
    expect(nearestAllowed(at(9), options({ min: at(10), max: at(9) }))).toBe(
      null,
    );
  });
});
