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
 * @file calendar-date.spec.ts
 * @description Unit tests of the date helpers of Calendar and DatePicker:
 * validity, arithmetic of days and months, the grid of a month, the week
 * number, the names in each language and the typed format.
 */

import { describe, it, expect } from 'vitest';
import {
  addDays,
  addMonths,
  dateLabel,
  daysInMonth,
  formatTyped,
  isValidDate,
  isoWeek,
  monthTitle,
  monthWeeks,
  parseTyped,
  startOfWeek,
  weekday,
} from './calendar-date.js';

describe('calendar dates', () => {
  it('should tell the dates that exist', () => {
    expect(isValidDate('2026-12-03')).toBe(true);
    expect(isValidDate('2028-02-29')).toBe(true);
    expect(isValidDate('2026-02-29')).toBe(false);
    expect(isValidDate('2026-13-01')).toBe(false);
    expect(isValidDate('3/12/2026')).toBe(false);
    expect(isValidDate(null)).toBe(false);
    expect(daysInMonth(2026, 2)).toBe(28);
  });

  it('should add days and months', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28');
    expect(addMonths('2026-01-31', 1)).toBe('2026-02-28');
    expect(addMonths('2028-01-31', 1)).toBe('2028-02-29');
    expect(addMonths('2026-01-15', -13)).toBe('2024-12-15');
    expect(addMonths('2026-12-03', 12)).toBe('2027-12-03');
  });

  it('should build the six weeks of a month', () => {
    const sundays = monthWeeks('2026-12-15', 0);
    expect(sundays).toHaveLength(6);
    expect(sundays[0][0]).toBe('2026-11-29');
    expect(sundays[5][6]).toBe('2027-01-09');
    const mondays = monthWeeks('2026-12-15', 1);
    expect(mondays[0][0]).toBe('2026-11-30');
    expect(weekday('2026-12-03')).toBe(4);
    expect(startOfWeek('2026-12-03', 1)).toBe('2026-11-30');
    expect(startOfWeek('2026-12-03', 0)).toBe('2026-11-29');
  });

  it('should count the weeks by ISO 8601', () => {
    expect(isoWeek('2026-01-01')).toBe(1);
    expect(isoWeek('2026-12-03')).toBe(49);
    expect(isoWeek('2027-01-01')).toBe(53);
    expect(isoWeek('2027-01-04')).toBe(1);
  });

  it('should name the dates in each language', () => {
    expect(monthTitle('2026-12-03', 'en')).toBe('December 2026');
    expect(monthTitle('2026-12-03', 'it')).toBe('Dicembre 2026');
    expect(dateLabel('2026-12-03', 'en')).toBe('Thursday, December 3, 2026');
    expect(dateLabel('2026-12-03', 'it')).toBe('giovedì 3 dicembre 2026');
  });

  it('should format and read typed dates in each language', () => {
    expect(formatTyped('2026-12-03', 'en')).toBe('12/03/2026');
    expect(formatTyped('2026-12-03', 'it')).toBe('03/12/2026');
    expect(parseTyped('12/3/2026', 'en')).toBe('2026-12-03');
    expect(parseTyped('3.12.26', 'it')).toBe('2026-12-03');
    expect(parseTyped(' 03-12-2026 ', 'it')).toBe('2026-12-03');
    expect(parseTyped('2026-12-03', 'en')).toBe('2026-12-03');
    expect(parseTyped('31/02/2026', 'it')).toBeNull();
    expect(parseTyped('12/2026', 'en')).toBeNull();
    expect(parseTyped('aa/bb/cccc', 'en')).toBeNull();
    expect(parseTyped('1/1/202', 'en')).toBeNull();
  });
});
