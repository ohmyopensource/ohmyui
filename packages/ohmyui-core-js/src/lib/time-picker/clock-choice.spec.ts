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
 * @file clock-choice.spec.ts
 * @description Unit tests of the times that a time field takes: the format,
 * the typed time within the limits and on the steps, the current time and the
 * one that the dialog starts from.
 */

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { OHMYUI_TRANSLATIONS } from '../i18n/messages.js';
import {
  clockFormatText,
  clockWithin,
  currentClock,
  startClock,
  typedClock,
} from './clock-choice.js';
import type { ClockOptions } from './clock-time.js';

const texts = OHMYUI_TRANSLATIONS.en.timePicker;

/** Seconds of the day of a time. */
function at(hours: number, minutes = 0): number {
  return hours * 3600 + minutes * 60;
}

/** Every 15 minutes from 9:00 to 17:30. */
const office: ClockOptions = {
  minuteStep: 15,
  secondStep: 1,
  seconds: false,
  min: at(9),
  max: at(17, 30),
};

describe('clock choice', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date(2026, 11, 3, 12, 7));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('should write the format of the times', () => {
    expect(clockFormatText(texts, 12, false)).toBe('hh:mm AM/PM');
    expect(clockFormatText(texts, 24, true)).toBe('hh:mm:ss');
  });

  it('should read a typed time within the limits', () => {
    expect(typedClock('2:50 pm', texts, office)).toBe(at(14, 45));
    expect(typedClock('18:00', texts, office)).toBeNull();
    expect(typedClock('later', texts, office)).toBeNull();
    expect(clockWithin(at(8, 59), office)).toBeNull();
    expect(clockWithin(at(9, 8), office)).toBe(at(9, 15));
  });

  it('should give the current time and the one to start from', () => {
    expect(currentClock(office)).toBe(at(12));
    expect(currentClock({ ...office, min: at(13), max: at(12) })).toBeNull();
    expect(startClock(null, office)).toBe(at(12));
    expect(startClock('10:20', office)).toBe(at(10, 15));
    expect(startClock('07:00', office)).toBe(at(9));
  });
});
