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
 * @file date-text.spec.ts
 * @description Unit tests of the text of a date field: the days and the ranges
 * written and read in each language, the limits, and the name of the button
 * that opens the calendar.
 */

import { describe, expect, it } from 'vitest';
import { OHMYUI_TRANSLATIONS } from '../i18n/messages.js';
import type { CalendarLimits } from './calendar-grid.js';
import {
  dateButtonName,
  dateFormatText,
  firstTypedDate,
  formatDates,
  parseDates,
} from './date-text.js';

const free: CalendarLimits = { min: null, max: null, isDateDisabled: null };
const stay = { start: '2026-12-07', end: '2026-12-10' };

describe('formatDates', () => {
  it('should write a day or a range as the user types it', () => {
    expect(formatDates('2026-12-03', false, 'en')).toBe('12/03/2026');
    expect(formatDates('2026-12-03', false, 'it')).toBe('03/12/2026');
    expect(formatDates(stay, true, 'en')).toBe('12/07/2026 – 12/10/2026');
    expect(formatDates({ ...stay, end: null }, true, 'en')).toBe('12/07/2026');
    expect(formatDates(null, false, 'en')).toBe('');
    expect(formatDates(stay, false, 'en')).toBe('');
    expect(dateFormatText('mm/dd/yyyy', true)).toBe('mm/dd/yyyy – mm/dd/yyyy');
    expect(dateFormatText('mm/dd/yyyy', false)).toBe('mm/dd/yyyy');
  });
});

describe('parseDates', () => {
  it('should read a typed day within the limits', () => {
    const limits = { ...free, min: '2026-12-01', max: '2026-12-31' };
    expect(parseDates('12/24/2026', false, 'en', limits)).toBe('2026-12-24');
    expect(parseDates('24/12/26', false, 'it', limits)).toBe('2026-12-24');
    expect(parseDates('1/1/2027', false, 'en', limits)).toBeNull();
    expect(parseDates('tomorrow', false, 'en', limits)).toBeNull();
  });

  it('should read a typed range in any order', () => {
    const range = { start: '2026-12-18', end: '2026-12-20' };
    const read = (text: string) => parseDates(text, true, 'en', free);
    expect(read('12/18/2026 – 12/20/2026')).toEqual(range);
    expect(read('12-20-2026 - 12-18-2026')).toEqual(range);
    expect(read('12/20/2026')).toBeNull();
    expect(read('12/20/2026 – soon')).toBeNull();
  });
});

describe('firstTypedDate', () => {
  it('should give the first date of the text', () => {
    expect(firstTypedDate('12/18/2026', false, 'en')).toBe('2026-12-18');
    expect(firstTypedDate('12/18/2026 – 12', true, 'en')).toBe('2026-12-18');
    expect(firstTypedDate('12/18', false, 'en')).toBeNull();
  });
});

describe('dateButtonName', () => {
  it('should read the chosen days', () => {
    const texts = OHMYUI_TRANSLATIONS.en.datePicker;
    expect(dateButtonName(null, false, texts, 'en')).toBe('Choose date');
    expect(dateButtonName(null, true, texts, 'en')).toBe('Choose dates');
    expect(dateButtonName('2026-12-10', false, texts, 'en')).toBe(
      'Change date, Thursday, December 10, 2026',
    );
    expect(dateButtonName(stay, true, texts, 'en')).toBe(
      'Change dates, Monday, December 7, 2026 to Thursday, December 10, 2026',
    );
  });
});
