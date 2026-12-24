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
 * @file calendar-grid.ts
 * @description Pages of a calendar: the days of a month, the months of a year
 * and the years, with the state of each one, the chosen days, the limits, and
 * the day where a key, a button or a choice moves the focus.
 */

import type { OhmyuiLocale, OhmyuiMessages } from '../i18n/messages.js';
import { interpolate } from '../i18n/texts.js';
import {
  addDays,
  addMonths,
  clampDate,
  dateLabel,
  daysInMonth,
  isValidDate,
  isoWeek,
  monthName,
  monthTitle,
  monthWeeks,
  startOfMonth,
  startOfWeek,
  toDate,
  weekday,
  weekdayName,
  yearMonth,
  type CalendarDate,
  type CalendarRange,
  type CalendarWeekday,
} from './calendar-date.js';

/** Value of a calendar: a day, a range of days, or null. */
export type CalendarValue = CalendarDate | CalendarRange | null;

/** What a calendar shows: the days of a month, the months or the years. */
export type CalendarView = 'days' | 'months' | 'years';

/** Limits of the days that can be chosen. */
export interface CalendarLimits {
  /** Earliest day, or null; a text that is not a date is no limit. */
  min: CalendarDate | null;
  /** Latest day, or null; a text that is not a date is no limit. */
  max: CalendarDate | null;
  /** Function that tells which days cannot be chosen, or null. */
  isDateDisabled: ((date: CalendarDate) => boolean) | null;
}

/** A day of the grid and its state. */
export interface CalendarDayCell {
  date: CalendarDate;
  day: number;
  label: string;
  outside: boolean;
  today: boolean;
  disabled: boolean;
  selected: boolean;
  rangeStart: boolean;
  rangeEnd: boolean;
  inRange: boolean;
}

/** A week of the grid of the days. */
export interface CalendarWeek {
  /** Number of the week in its year (ISO 8601). */
  number: number;
  days: CalendarDayCell[];
}

/** A month or a year of the views of months and years, and its state. */
export interface CalendarPickCell {
  /** Date that the cell stands for: its first day. */
  date: CalendarDate;
  label: string;
  selected: boolean;
  current: boolean;
  disabled: boolean;
  /** Whether it is the one in the Tab order. */
  focused: boolean;
}

/** What the cells of a page depend on. */
export interface CalendarPageState {
  /** Day with the focus, the one in the Tab order; its month is shown. */
  focused: CalendarDate;
  /** Chosen day, or first and last day of the chosen range. */
  selection: CalendarRange;
  /** Today, or null when it is not known, as on a server. */
  today: CalendarDate | null;
  /** Limits of the days that can be chosen. */
  limits: CalendarLimits;
  /** Language of the names. */
  locale: OhmyuiLocale;
}

/** Number of years in the view of the years. */
const YEARS_PER_PAGE = 12;

/** Cells in a row of the views of months and years. */
const PICKS_PER_ROW = 3;

/** Months in a page of each view. */
const PAGE_MONTHS: Record<CalendarView, number> = {
  days: 1,
  months: 12,
  years: 12 * YEARS_PER_PAGE,
};

/**
 * The date when it exists, otherwise null.
 *
 * @param date Text as `YYYY-MM-DD`, or nothing.
 */
export function validDate(
  date: string | null | undefined,
): CalendarDate | null {
  return date && isValidDate(date) ? date : null;
}

/**
 * Whether a day can be chosen: within the limits and not disabled.
 *
 * @param date The day.
 * @param limits The limits.
 */
export function isDateAllowed(
  date: CalendarDate,
  limits: CalendarLimits,
): boolean {
  const min = validDate(limits.min);
  const max = validDate(limits.max);
  if ((min && date < min) || (max && date > max)) return false;
  return !limits.isDateDisabled?.(date);
}

/**
 * Chosen day as both ends, or first and last day of the chosen range; null
 * where nothing is chosen.
 *
 * @param value Value of the calendar.
 * @param range Whether the calendar chooses a range of days.
 */
export function calendarSelection(
  value: CalendarValue,
  range: boolean,
): CalendarRange {
  if (!range) {
    const day = typeof value === 'string' ? validDate(value) : null;
    return { start: day, end: day };
  }
  if (!value || typeof value === 'string') return { start: null, end: null };
  const start = validDate(value.start);
  return { start, end: start && validDate(value.end) };
}

/**
 * Range after the user chooses a day: the first day of a new range, or the
 * last day of the one that misses it. A day before the first one swaps them.
 *
 * @param selection Chosen range.
 * @param date Day chosen by the user.
 */
export function extendRange(
  selection: CalendarRange,
  date: CalendarDate,
): CalendarRange {
  const { start, end } = selection;
  if (!start || end) return { start: date, end: null };
  return date < start ? { start: date, end: start } : { start, end: date };
}

/**
 * Day that takes the focus when a calendar shows its value: the chosen day,
 * the default month, or today within the limits.
 *
 * @param selection Chosen day or range.
 * @param defaultMonth Month to show without a value, or null.
 * @param today Today.
 * @param limits The limits.
 */
export function calendarStart(
  selection: CalendarRange,
  defaultMonth: CalendarDate | null,
  today: CalendarDate,
  limits: CalendarLimits,
): CalendarDate {
  return (
    selection.start ??
    validDate(defaultMonth) ??
    clampDate(today, validDate(limits.min), validDate(limits.max))
  );
}

/**
 * Names of the days of the week, in the order of the columns.
 *
 * @param weekStart Day on which the weeks start.
 * @param locale The language.
 */
export function weekNames(
  weekStart: CalendarWeekday,
  locale: OhmyuiLocale,
): { short: string; long: string }[] {
  // 2026-11-29 is a Sunday: count the days of the week from there.
  const sunday = '2026-11-29';
  return Array.from({ length: 7 }, (_, index) => {
    const date = addDays(sunday, (weekStart + index) % 7);
    return {
      short: weekdayName(date, locale, 'short'),
      long: weekdayName(date, locale, 'long'),
    };
  });
}

/**
 * Weeks of the month shown, with the state of each day. While the last day of
 * a range is missing, the range is drawn up to `preview`.
 *
 * @param state What the days depend on.
 * @param weekStart Day on which the weeks start.
 * @param preview Day under the pointer or with the focus.
 */
export function calendarWeeks(
  state: CalendarPageState,
  weekStart: CalendarWeekday,
  preview: CalendarDate,
): CalendarWeek[] {
  const { start, end } = state.selection;
  const month = startOfMonth(state.focused);
  let from = start;
  let to = start && (end ?? preview);
  if (from && to && to < from) [from, to] = [to, from];
  const isRange = from !== to;
  return monthWeeks(month, weekStart).map((week) => {
    const thursday = week.find((date) => weekday(date) === 4) ?? week[3];
    return {
      number: isoWeek(thursday),
      days: week.map((date) => ({
        date,
        day: Number(date.slice(8)),
        label: dateLabel(date, state.locale),
        outside: startOfMonth(date) !== month,
        today: date === state.today,
        disabled: !isDateAllowed(date, state.limits),
        selected: date === start || date === end,
        rangeStart: isRange && date === from,
        rangeEnd: isRange && date === to,
        inRange: !!from && !!to && date > from && date < to,
      })),
    };
  });
}

/** First year of the page of a year in the view of the years. */
function firstYear(year: number): number {
  return year - (((year % YEARS_PER_PAGE) + YEARS_PER_PAGE) % YEARS_PER_PAGE);
}

/** First and last day of the page of a view that shows a day. */
function pageBounds(
  view: CalendarView,
  shown: CalendarDate,
): [CalendarDate, CalendarDate] {
  const { year } = yearMonth(shown);
  let first = startOfMonth(shown);
  if (view === 'months') first = toDate(year, 1, 1);
  if (view === 'years') first = toDate(firstYear(year), 1, 1);
  return [first, addDays(addMonths(first, PAGE_MONTHS[view]), -1)];
}

/**
 * Months or years of the page shown, in rows, with the state of each one.
 *
 * @param view The view of the months or of the years.
 * @param state What the cells depend on.
 */
export function calendarPicks(
  view: 'months' | 'years',
  state: CalendarPageState,
): CalendarPickCell[][] {
  const months = view === 'months';
  const min = validDate(state.limits.min);
  const max = validDate(state.limits.max);
  /** First day of the month or of the year of a date. */
  const unitOf = (date: CalendarDate | null) => {
    if (!date) return null;
    return months ? startOfMonth(date) : toDate(yearMonth(date).year, 1, 1);
  };
  const [first] = pageBounds(view, state.focused);
  const unit = months ? 1 : 12;
  const length = PAGE_MONTHS[view] / unit;
  const picks = Array.from({ length }, (_, index): CalendarPickCell => {
    const date = addMonths(first, index * unit);
    const last = addDays(addMonths(date, unit), -1);
    return {
      date,
      label: months
        ? monthName(date, state.locale, 'short')
        : String(yearMonth(date).year),
      selected: unitOf(state.selection.start) === date,
      current: unitOf(state.today) === date,
      disabled: (!!min && last < min) || (!!max && date > max),
      focused: unitOf(state.focused) === date,
    };
  });
  const rows: CalendarPickCell[][] = [];
  for (let index = 0; index < picks.length; index += PICKS_PER_ROW) {
    rows.push(picks.slice(index, index + PICKS_PER_ROW));
  }
  return rows;
}

/**
 * Title of a page: the month, the year or the years shown.
 *
 * @param view The view.
 * @param shown A day of the page.
 * @param locale The language.
 */
export function calendarTitle(
  view: CalendarView,
  shown: CalendarDate,
  locale: OhmyuiLocale,
): string {
  if (view === 'days') return monthTitle(shown, locale);
  const { year } = yearMonth(shown);
  if (view === 'months') return String(year);
  return `${firstYear(year)} – ${firstYear(year) + YEARS_PER_PAGE - 1}`;
}

/**
 * Names of the buttons of a page: the title, which opens the next view, and
 * the buttons to the previous and the next page.
 *
 * @param view The view.
 * @param title Title of the page.
 * @param texts Texts in the current language.
 */
export function calendarLabels(
  view: CalendarView,
  title: string,
  texts: OhmyuiMessages['calendar'],
): { title: string; previous: string; next: string } {
  switch (view) {
    case 'days':
      return {
        title: interpolate(texts.chooseMonth, { title }),
        previous: texts.previousMonth,
        next: texts.nextMonth,
      };
    case 'months':
      return {
        title: interpolate(texts.chooseYear, { title }),
        previous: texts.previousYear,
        next: texts.nextYear,
      };
    default:
      return {
        title,
        previous: texts.previousYears,
        next: texts.nextYears,
      };
  }
}

/**
 * Whether the page before and the page after the one shown have days within
 * the limits.
 *
 * @param view The view.
 * @param shown A day of the page.
 * @param limits The limits.
 */
export function calendarPages(
  view: CalendarView,
  shown: CalendarDate,
  limits: CalendarLimits,
): { previous: boolean; next: boolean } {
  const [first, last] = pageBounds(view, shown);
  const min = validDate(limits.min);
  const max = validDate(limits.max);
  return { previous: !min || first > min, next: !max || last < max };
}

/**
 * Day with the focus after the user goes to the page before or after.
 *
 * @param view The view.
 * @param focused Day with the focus.
 * @param direction -1 for the page before, 1 for the page after.
 */
export function turnCalendarPage(
  view: CalendarView,
  focused: CalendarDate,
  direction: 1 | -1,
): CalendarDate {
  return addMonths(focused, direction * PAGE_MONTHS[view]);
}

/** Day of a month with the number of another day, or its last day. */
function dayIn(month: CalendarDate, day: CalendarDate): CalendarDate {
  const { year, month: number } = yearMonth(month);
  const days = daysInMonth(year, number);
  return toDate(year, number, Math.min(Number(day.slice(8)), days));
}

/**
 * Day with the focus after the user chooses a month or a year: the same day
 * of that month, or the same day and month of that year.
 *
 * @param view The view of the months or of the years.
 * @param pick First day of the chosen month or year.
 * @param focused Day with the focus.
 */
export function pickCalendarDate(
  view: CalendarView,
  pick: CalendarDate,
  focused: CalendarDate,
): CalendarDate {
  if (view === 'months') return dayIn(pick, focused);
  const month = yearMonth(focused).month;
  return dayIn(toDate(yearMonth(pick).year, month, 1), focused);
}

/**
 * Day where a key moves the focus, or null for a key that does not move it:
 * the arrows, Home, End, Page Up and Page Down, with Shift by year.
 *
 * @param view The view.
 * @param focused Day with the focus.
 * @param key The key.
 * @param shift Whether Shift is pressed.
 * @param weekStart Day on which the weeks start.
 */
export function calendarKeyDate(
  view: CalendarView,
  focused: CalendarDate,
  key: string,
  shift: boolean,
  weekStart: CalendarWeekday,
): CalendarDate | null {
  if (view === 'days') {
    switch (key) {
      case 'ArrowLeft':
        return addDays(focused, -1);
      case 'ArrowRight':
        return addDays(focused, 1);
      case 'ArrowUp':
        return addDays(focused, -7);
      case 'ArrowDown':
        return addDays(focused, 7);
      case 'Home':
        return startOfWeek(focused, weekStart);
      case 'End':
        return addDays(startOfWeek(focused, weekStart), 6);
      case 'PageUp':
        return addMonths(focused, shift ? -12 : -1);
      case 'PageDown':
        return addMonths(focused, shift ? 12 : 1);
    }
    return null;
  }
  const unit = view === 'months' ? 1 : 12;
  const [first] = pageBounds(view, focused);
  switch (key) {
    case 'ArrowLeft':
      return addMonths(focused, -unit);
    case 'ArrowRight':
      return addMonths(focused, unit);
    case 'ArrowUp':
      return addMonths(focused, -unit * PICKS_PER_ROW);
    case 'ArrowDown':
      return addMonths(focused, unit * PICKS_PER_ROW);
    case 'Home':
      return dayIn(first, focused);
    case 'End':
      return dayIn(addMonths(first, PAGE_MONTHS[view] - unit), focused);
    case 'PageUp':
      return turnCalendarPage(view, focused, -1);
    case 'PageDown':
      return turnCalendarPage(view, focused, 1);
  }
  return null;
}
