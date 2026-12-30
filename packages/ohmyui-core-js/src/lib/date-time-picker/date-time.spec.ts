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
 * @file date-time.spec.ts
 * @description Unit tests of a day and a time in one value: its parts, the
 * limits of the days and of the times, the day and the time that the dialog
 * gives, and the text in each language, written and read.
 */

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { OHMYUI_TRANSLATIONS } from '../i18n/messages.js';
import {
  currentDateTime,
  dateTimeButtonName,
  dateTimeDay,
  dateTimeFormatText,
  dateTimeOn,
  dateTimeOptions,
  formatDateTime,
  joinDateTime,
  parseDateTime,
  splitDateTime,
  typedDateTimeDay,
  type DateTimeRules,
} from './date-time.js';

const { en } = OHMYUI_TRANSLATIONS;

/** Seconds of the day of a time. */
function at(hours: number, minutes = 0): number {
  return hours * 3600 + minutes * 60;
}

/** Days and times without limits, with some rules changed. */
function rules(changes: Partial<DateTimeRules> = {}): DateTimeRules {
  return {
    min: null,
    max: null,
    isDateDisabled: null,
    minuteStep: 1,
    secondStep: 1,
    seconds: false,
    ...changes,
  };
}

/** Every 15 minutes from December 5 at 9:30 to December 20 at 17:00. */
const booking = rules({
  min: { date: '2026-12-05', seconds: at(9, 30) },
  max: { date: '2026-12-20', seconds: at(17) },
  isDateDisabled: (date) => date === '2026-12-08',
  minuteStep: 15,
});

describe('date and time', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date(2026, 11, 3, 12, 7));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('should split and join a value', () => {
    const parts = { date: '2026-12-10', seconds: at(14, 30) };
    expect(splitDateTime('2026-12-10T14:30')).toEqual(parts);
    expect(splitDateTime('2026-12-10T14:30:05')?.seconds).toBe(at(14, 30) + 5);
    expect(splitDateTime('2026-02-30T14:30')).toBeNull();
    expect(splitDateTime('2026-12-10')).toBeNull();
    expect(splitDateTime(null)).toBeNull();
    expect(joinDateTime(parts.date, parts.seconds, false)).toBe(
      '2026-12-10T14:30',
    );
    expect(joinDateTime(parts.date, parts.seconds, true)).toBe(
      '2026-12-10T14:30:00',
    );
  });

  it('should limit the times on the days of the limits', () => {
    expect(dateTimeOptions('2026-12-05', booking)).toMatchObject({
      min: at(9, 30),
      max: null,
    });
    expect(dateTimeOptions('2026-12-20', booking)).toMatchObject({
      min: null,
      max: at(17),
    });
    expect(dateTimeOn('2026-12-05', at(8), booking)).toBe('2026-12-05T09:30');
    expect(dateTimeOn('2026-12-12', at(8, 10), booking)).toBe(
      '2026-12-12T08:15',
    );
    expect(dateTimeOn('2026-12-21', at(8), booking)).toBeNull();
  });

  it('should give the day of the dialog and the current time', () => {
    expect(dateTimeDay(null, rules())).toBe('2026-12-03');
    expect(dateTimeDay(null, booking)).toBe('2026-12-05');
    expect(dateTimeDay({ date: '2027-01-02', seconds: 0 }, booking)).toBe(
      '2027-01-02',
    );
    expect(currentDateTime(rules({ minuteStep: 5 }))).toBe('2026-12-03T12:05');
    expect(currentDateTime(booking)).toBeNull();
  });

  it('should write the day and the time in each language', () => {
    expect(formatDateTime('2026-12-07', '2:30 PM', 'en')).toBe(
      '12/07/2026, 2:30 PM',
    );
    expect(formatDateTime('2026-12-07', '14:30', 'it')).toBe(
      '07/12/2026, 14:30',
    );
    expect(dateTimeFormatText('mm/dd/yyyy', 'hh:mm')).toBe('mm/dd/yyyy, hh:mm');
    expect(dateTimeButtonName(null, en.dateTimePicker, 'en')).toBe(
      'Choose date and time',
    );
    expect(
      dateTimeButtonName(
        { date: '2026-12-10', time: '2:30 PM' },
        en.dateTimePicker,
        'en',
      ),
    ).toBe('Change date and time, Thursday, December 10, 2026, 2:30 PM');
  });

  it('should read a typed day and time', () => {
    const read = (text: string, choice = rules()) =>
      parseDateTime(
        text,
        { date: '2026-12-10', seconds: at(19, 15) },
        null,
        choice,
        en.timePicker,
        'en',
      );
    expect(read('12/24/2026, 7:15 pm')).toBe('2026-12-24T19:15');
    expect(read('12/26/2026 0830')).toBe('2026-12-26T08:30');
    expect(read('12/25/2026')).toBe('2026-12-25T19:15');
    expect(read('12/26/2026, later')).toBeNull();
    expect(read('soon')).toBeNull();
    expect(read('12/05/2026 9:40', booking)).toBe('2026-12-05T09:45');
    expect(read('12/05/2026 9:00', booking)).toBeNull();
    expect(read('12/08/2026 10:00', booking)).toBeNull();
    expect(read('12/21/2026 10:00', booking)).toBeNull();
  });

  it('should give a day typed alone the time to start from', () => {
    const read = (defaultTime: string | null) =>
      parseDateTime(
        '24/12/2026',
        null,
        defaultTime,
        rules(),
        en.timePicker,
        'it',
      );
    expect(read('09:00')).toBe('2026-12-24T09:00');
    expect(read(null)).toBe('2026-12-24T12:07');
    expect(typedDateTimeDay('24/12/2026, 9', 'it')).toBe('2026-12-24');
    expect(typedDateTimeDay('24/12', 'it')).toBeNull();
  });
});
