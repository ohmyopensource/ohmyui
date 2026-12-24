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
 * @file calendar-grid.spec.ts
 * @description Unit tests of the pages of a calendar: the limits, the chosen
 * days and ranges, the state of the days, the months and the years, the titles
 * and the names of the buttons, and the day where a key or a choice goes.
 */

import { describe, expect, it } from 'vitest';
import { OHMYUI_TRANSLATIONS } from '../i18n/messages.js';
import {
  calendarKeyDate,
  calendarLabels,
  calendarPages,
  calendarPicks,
  calendarSelection,
  calendarStart,
  calendarTitle,
  calendarWeeks,
  extendRange,
  isDateAllowed,
  pickCalendarDate,
  turnCalendarPage,
  validDate,
  weekNames,
  type CalendarLimits,
  type CalendarPageState,
} from './calendar-grid.js';

const free: CalendarLimits = { min: null, max: null, isDateDisabled: null };
const nothing = { start: null, end: null };

const state: CalendarPageState = {
  focused: '2026-12-03',
  selection: nothing,
  today: '2026-12-03',
  limits: free,
  locale: 'en',
};

/** The day of a date in the weeks of a state. */
function dayOf(date: string, change: Partial<CalendarPageState>, preview = '') {
  return calendarWeeks({ ...state, ...change }, 0, preview || state.focused)
    .flatMap((week) => week.days)
    .find((day) => day.date === date);
}

describe('limits', () => {
  it('should allow the days within the limits', () => {
    const limits: CalendarLimits = {
      min: '2026-12-02',
      max: '2026-12-20',
      isDateDisabled: (date) => date === '2026-12-08',
    };
    expect(isDateAllowed('2026-12-02', limits)).toBe(true);
    expect(isDateAllowed('2026-12-01', limits)).toBe(false);
    expect(isDateAllowed('2026-12-21', limits)).toBe(false);
    expect(isDateAllowed('2026-12-08', limits)).toBe(false);
    expect(isDateAllowed('2026-12-01', { ...limits, min: 'soon' })).toBe(true);
    expect(validDate('2026-02-30')).toBeNull();
    expect(validDate('2026-02-28')).toBe('2026-02-28');
  });

  it('should tell the pages with days to choose', () => {
    const limits = { ...free, min: '2026-12-02', max: '2027-03-31' };
    expect(calendarPages('days', '2026-12-03', limits)).toEqual({
      previous: false,
      next: true,
    });
    expect(calendarPages('days', '2027-03-03', limits).next).toBe(false);
    expect(calendarPages('months', '2026-12-03', limits).next).toBe(true);
    expect(calendarPages('years', '2026-12-03', limits)).toEqual({
      previous: false,
      next: false,
    });
    expect(calendarPages('days', '2026-12-03', free)).toEqual({
      previous: true,
      next: true,
    });
  });
});

describe('selection', () => {
  it('should read a day and a range', () => {
    expect(calendarSelection('2026-12-03', false)).toEqual({
      start: '2026-12-03',
      end: '2026-12-03',
    });
    expect(calendarSelection('3/12/2026', false)).toEqual(nothing);
    expect(calendarSelection('2026-12-03', true)).toEqual(nothing);
    expect(calendarSelection({ start: '2026-12-03', end: null }, true)).toEqual(
      { start: '2026-12-03', end: null },
    );
    expect(calendarSelection({ start: null, end: '2026-12-03' }, true)).toEqual(
      nothing,
    );
  });

  it('should add the days to a range in order', () => {
    const first = extendRange(nothing, '2026-12-10');
    expect(first).toEqual({ start: '2026-12-10', end: null });
    const range = extendRange(first, '2026-12-07');
    expect(range).toEqual({ start: '2026-12-07', end: '2026-12-10' });
    expect(extendRange(first, '2026-12-12').end).toBe('2026-12-12');
    expect(extendRange(range, '2026-12-20')).toEqual({
      start: '2026-12-20',
      end: null,
    });
  });

  it('should show the value, the default month or today', () => {
    const today = '2026-12-03';
    const chosen = { start: '2027-01-15', end: null };
    expect(calendarStart(chosen, '2025-06-01', today, free)).toBe('2027-01-15');
    expect(calendarStart(nothing, '2025-06-01', today, free)).toBe(
      '2025-06-01',
    );
    expect(calendarStart(nothing, null, today, free)).toBe(today);
    expect(
      calendarStart(nothing, null, today, { ...free, min: '2027-02-01' }),
    ).toBe('2027-02-01');
  });
});

describe('days', () => {
  it('should give the state of each day of the six weeks', () => {
    const weeks = calendarWeeks(state, 1, state.focused);
    expect(weeks).toHaveLength(6);
    expect(weeks[0].number).toBe(49);
    expect(weeks[0].days[0]).toMatchObject({
      date: '2026-11-30',
      day: 30,
      outside: true,
      today: false,
      selected: false,
    });
    expect(dayOf('2026-12-03', {})).toMatchObject({
      label: 'Thursday, December 3, 2026',
      outside: false,
      today: true,
      disabled: false,
    });
    expect(dayOf('2026-12-03', { today: null })?.today).toBe(false);
    expect(
      dayOf('2026-12-01', { limits: { ...free, min: '2026-12-02' } })?.disabled,
    ).toBe(true);
  });

  it('should draw a range, also up to the day under the pointer', () => {
    const selection = { start: '2026-12-07', end: '2026-12-10' };
    expect(dayOf('2026-12-07', { selection })).toMatchObject({
      selected: true,
      rangeStart: true,
      rangeEnd: false,
      inRange: false,
    });
    expect(dayOf('2026-12-08', { selection })?.inRange).toBe(true);
    expect(dayOf('2026-12-10', { selection })?.rangeEnd).toBe(true);
    const open = { selection: { start: '2026-12-10', end: null } };
    expect(dayOf('2026-12-08', open, '2026-12-07')).toMatchObject({
      inRange: true,
      selected: false,
    });
    expect(dayOf('2026-12-10', open, '2026-12-07')?.rangeEnd).toBe(true);
    const single = calendarSelection('2026-12-10', false);
    expect(dayOf('2026-12-10', { selection: single })).toMatchObject({
      selected: true,
      rangeStart: false,
      rangeEnd: false,
    });
  });

  it('should name the days of the week from the first one', () => {
    expect(weekNames(0, 'en')[0]).toEqual({ short: 'Sun', long: 'Sunday' });
    expect(weekNames(1, 'it')[0]).toEqual({ short: 'lun', long: 'lunedì' });
    expect(weekNames(1, 'en')[6].short).toBe('Sun');
  });
});

describe('months and years', () => {
  it('should give the months of a year in rows', () => {
    const rows = calendarPicks('months', {
      ...state,
      focused: '2026-08-31',
      selection: calendarSelection('2026-07-15', false),
      limits: { ...free, min: '2026-02-28', max: '2026-11-01' },
    });
    expect(rows.map((row) => row.length)).toEqual([3, 3, 3, 3]);
    const months = rows.flat();
    expect(months[11]).toMatchObject({ label: 'Dec', current: true });
    expect(months[6].selected).toBe(true);
    expect(months.findIndex((month) => month.focused)).toBe(7);
    expect(months.map((month) => month.disabled)).toEqual([
      true,
      ...Array.from({ length: 10 }, () => false),
      true,
    ]);
  });

  it('should give the twelve years of a page', () => {
    const years = calendarPicks('years', {
      ...state,
      selection: calendarSelection('2025-07-15', false),
    }).flat();
    expect(years.map((year) => year.label)).toEqual(
      Array.from({ length: 12 }, (_, index) => String(2016 + index)),
    );
    expect(years[9].selected).toBe(true);
    expect(years[10]).toMatchObject({
      date: '2026-01-01',
      current: true,
      focused: true,
    });
  });

  it('should give the title of each view and the names of the buttons', () => {
    const texts = OHMYUI_TRANSLATIONS.en.calendar;
    expect(calendarTitle('days', '2026-12-03', 'it')).toBe('Dicembre 2026');
    expect(calendarTitle('months', '2026-12-03', 'en')).toBe('2026');
    expect(calendarTitle('years', '2026-12-03', 'en')).toBe('2016 – 2027');
    expect(calendarLabels('days', 'December 2026', texts)).toEqual({
      title: 'December 2026, choose a month',
      previous: 'Previous month',
      next: 'Next month',
    });
    expect(calendarLabels('months', '2026', texts).title).toBe(
      '2026, choose a year',
    );
    expect(calendarLabels('years', '2016 – 2027', texts).next).toBe(
      'Next years',
    );
  });
});

describe('moves', () => {
  it('should move with the keys of the days', () => {
    const move = (key: string, shift = false) =>
      calendarKeyDate('days', '2026-12-03', key, shift, 0);
    expect(move('ArrowLeft')).toBe('2026-12-02');
    expect(move('ArrowDown')).toBe('2026-12-10');
    expect(move('Home')).toBe('2026-11-29');
    expect(move('End')).toBe('2026-12-05');
    expect(move('PageDown')).toBe('2027-01-03');
    expect(move('PageUp', true)).toBe('2025-12-03');
    expect(move('Enter')).toBeNull();
  });

  it('should move with the keys of the months and the years', () => {
    const move = (view: 'months' | 'years', key: string) =>
      calendarKeyDate(view, '2026-08-31', key, false, 0);
    expect(move('months', 'ArrowRight')).toBe('2026-09-30');
    expect(move('months', 'ArrowUp')).toBe('2026-05-31');
    expect(move('months', 'Home')).toBe('2026-01-31');
    expect(move('months', 'End')).toBe('2026-12-31');
    expect(move('months', 'PageDown')).toBe('2027-08-31');
    expect(move('years', 'ArrowLeft')).toBe('2025-08-31');
    expect(move('years', 'End')).toBe('2027-01-31');
    expect(move('years', 'Enter')).toBeNull();
  });

  it('should turn the pages and go to the chosen month or year', () => {
    expect(turnCalendarPage('days', '2026-12-31', -1)).toBe('2026-11-30');
    expect(turnCalendarPage('months', '2026-12-03', 1)).toBe('2027-12-03');
    expect(turnCalendarPage('years', '2026-12-03', 1)).toBe('2038-12-03');
    expect(pickCalendarDate('months', '2026-02-01', '2026-12-31')).toBe(
      '2026-02-28',
    );
    expect(pickCalendarDate('years', '2027-01-01', '2028-02-29')).toBe(
      '2027-02-28',
    );
  });
});
