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
 * @file calendar-date.ts
 * @description Dates without time and time zone for the Calendar,
 * DatePicker and DateTimePicker components: the `YYYY-MM-DD` type, the
 * arithmetic of days, months and years, the grid of a month, the week
 * number, and the names, the labels and the typed format of the dates in the
 * current language. The component packages export the types, not the
 * helpers.
 */

import type { OhmyuiLocale } from '../i18n/messages.js';

/**
 * A day of the calendar as `YYYY-MM-DD`, without time and time zone, as a
 * `LocalDate` of Java or a `date` column of SQL. Two dates compare in order
 * as strings.
 */
export type CalendarDate = string;

/** Range of days, with no end while the second day is not chosen yet. */
export interface CalendarRange {
  /** First day of the range. */
  start: CalendarDate | null;
  /** Last day of the range. */
  end: CalendarDate | null;
}

/** Day of the week, from 0 for Sunday to 6 for Saturday. */
export type CalendarWeekday = 0 | 1 | 2 | 3 | 4 | 5 | 6;

/** Year, month from 1 to 12 and day of a date. */
interface DateParts {
  year: number;
  month: number;
  day: number;
}

/** Days and months in the order the user types them in each language. */
const TYPED_ORDER: Record<OhmyuiLocale, 'dmy' | 'mdy'> = {
  en: 'mdy',
  it: 'dmy',
};

/** First day of the week in each language. */
const FIRST_DAY: Record<OhmyuiLocale, CalendarWeekday> = {
  en: 0,
  it: 1,
};

const ISO_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

/**
 * Number of days of a month.
 *
 * @param year The year.
 * @param month The month, from 1 to 12.
 */
export function daysInMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

/**
 * The date of a year, a month and a day, which must exist.
 *
 * @param year The year.
 * @param month The month, from 1 to 12.
 * @param day The day of the month.
 */
export function toDate(year: number, month: number, day: number): CalendarDate {
  return [
    String(year).padStart(4, '0'),
    String(month).padStart(2, '0'),
    String(day).padStart(2, '0'),
  ].join('-');
}

/**
 * Year, month and day of a date, or null when the text is not a date that
 * exists.
 *
 * @param date Text as `YYYY-MM-DD`.
 */
function partsOf(date: string | null | undefined): DateParts | null {
  const match = date ? ISO_PATTERN.exec(date) : null;
  if (!match) return null;
  const [year, month, day] = match.slice(1).map(Number);
  if (month < 1 || month > 12 || day < 1) return null;
  if (day > daysInMonth(year, month)) return null;
  return { year, month, day };
}

/**
 * Whether a text is a date that exists, as `YYYY-MM-DD`.
 *
 * @param date The text.
 */
export function isValidDate(date: string | null | undefined): boolean {
  return partsOf(date) !== null;
}

/**
 * The date of an instant in the time zone of the device.
 *
 * @param time Milliseconds since 1970.
 */
export function dateOf(time: number): CalendarDate {
  const value = new Date(time);
  return toDate(value.getFullYear(), value.getMonth() + 1, value.getDate());
}

/** Today in the time zone of the device. */
export function todayDate(): CalendarDate {
  return dateOf(Date.now());
}

/** Milliseconds of a date at midnight UTC, for the arithmetic of days. */
function utcTime(date: CalendarDate): number {
  const { year, month, day } = partsOf(date) as DateParts;
  return Date.UTC(year, month - 1, day);
}

/** Date of a time at midnight UTC. */
function fromUtcTime(time: number): CalendarDate {
  const value = new Date(time);
  return toDate(
    value.getUTCFullYear(),
    value.getUTCMonth() + 1,
    value.getUTCDate(),
  );
}

/**
 * The date some days later, or earlier with a negative number.
 *
 * @param date The date.
 * @param days Number of days.
 */
export function addDays(date: CalendarDate, days: number): CalendarDate {
  return fromUtcTime(utcTime(date) + days * 86_400_000);
}

/**
 * The same day some months later, or earlier with a negative number. A day
 * that the month does not have becomes its last day (31 January plus one
 * month is 28 or 29 February).
 *
 * @param date The date.
 * @param months Number of months.
 */
export function addMonths(date: CalendarDate, months: number): CalendarDate {
  const { year, month, day } = partsOf(date) as DateParts;
  const index = year * 12 + (month - 1) + months;
  const nextYear = Math.floor(index / 12);
  const nextMonth = (index % 12) + 1;
  return toDate(
    nextYear,
    nextMonth,
    Math.min(day, daysInMonth(nextYear, nextMonth)),
  );
}

/**
 * Year and month of a date.
 *
 * @param date The date.
 */
export function yearMonth(date: CalendarDate): { year: number; month: number } {
  const { year, month } = partsOf(date) as DateParts;
  return { year, month };
}

/**
 * First day of the month of a date.
 *
 * @param date The date.
 */
export function startOfMonth(date: CalendarDate): CalendarDate {
  const { year, month } = partsOf(date) as DateParts;
  return toDate(year, month, 1);
}

/**
 * Day of the week of a date, from 0 for Sunday to 6 for Saturday.
 *
 * @param date The date.
 */
export function weekday(date: CalendarDate): CalendarWeekday {
  return new Date(utcTime(date)).getUTCDay() as CalendarWeekday;
}

/**
 * First day of the week of a date.
 *
 * @param date The date.
 * @param firstDay Day on which the weeks start.
 */
export function startOfWeek(
  date: CalendarDate,
  firstDay: CalendarWeekday,
): CalendarDate {
  return addDays(date, -((weekday(date) - firstDay + 7) % 7));
}

/**
 * The six weeks shown for a month, from the week of its first day, with
 * the days of the months around it. Six weeks keep the height of the
 * calendar the same for every month.
 *
 * @param month Any date of the month.
 * @param firstDay Day on which the weeks start.
 */
export function monthWeeks(
  month: CalendarDate,
  firstDay: CalendarWeekday,
): CalendarDate[][] {
  let day = startOfWeek(startOfMonth(month), firstDay);
  const weeks: CalendarDate[][] = [];
  for (let row = 0; row < 6; row++) {
    const week: CalendarDate[] = [];
    for (let column = 0; column < 7; column++) {
      week.push(day);
      day = addDays(day, 1);
    }
    weeks.push(week);
  }
  return weeks;
}

/**
 * Week of the year of a date by ISO 8601: weeks start on Monday, and week
 * 1 is the week with the first Thursday of the year.
 *
 * @param date The date.
 */
export function isoWeek(date: CalendarDate): number {
  const thursday = addDays(date, 3 - ((weekday(date) + 6) % 7));
  const { year } = partsOf(thursday) as DateParts;
  const firstDay = Date.UTC(year, 0, 1);
  return Math.floor((utcTime(thursday) - firstDay) / 604_800_000) + 1;
}

/**
 * The date closest to a date between two limits.
 *
 * @param date The date.
 * @param min Earliest date, or null.
 * @param max Latest date, or null.
 */
export function clampDate(
  date: CalendarDate,
  min: CalendarDate | null,
  max: CalendarDate | null,
): CalendarDate {
  if (min && date < min) return min;
  if (max && date > max) return max;
  return date;
}

/**
 * First day of the week in a language: Sunday in English, Monday in
 * Italian.
 *
 * @param locale The language.
 */
export function firstDayOfWeek(locale: OhmyuiLocale): CalendarWeekday {
  return FIRST_DAY[locale];
}

/**
 * Text with the first letter in upper case, for titles: Italian writes the
 * names of the months in lower case.
 *
 * @param text The text.
 */
function capitalize(text: string): string {
  return text.charAt(0).toLocaleUpperCase() + text.slice(1);
}

/** Formatters already built, by language and options. */
const formatters = new Map<string, Intl.DateTimeFormat>();

/**
 * Formats a date in a language with options of `Intl.DateTimeFormat`.
 *
 * @param date The date.
 * @param locale The language.
 * @param options What to show of the date.
 */
function formatParts(
  date: CalendarDate,
  locale: OhmyuiLocale,
  options: Intl.DateTimeFormatOptions,
): string {
  // Building a formatter is slow, and a month needs one label per day.
  const key = `${locale} ${JSON.stringify(options)}`;
  let formatter = formatters.get(key);
  if (!formatter) {
    formatter = new Intl.DateTimeFormat(locale, {
      ...options,
      timeZone: 'UTC',
    });
    formatters.set(key, formatter);
  }
  return formatter.format(utcTime(date));
}

/**
 * Month and year of a date, as the title of a month ("December 2026",
 * "Dicembre 2026").
 *
 * @param date The date.
 * @param locale The language.
 */
export function monthTitle(date: CalendarDate, locale: OhmyuiLocale): string {
  return capitalize(
    formatParts(date, locale, { month: 'long', year: 'numeric' }),
  );
}

/**
 * Name of the month of a date.
 *
 * @param date The date.
 * @param locale The language.
 * @param width Long ("December") or short ("Dec") name.
 */
export function monthName(
  date: CalendarDate,
  locale: OhmyuiLocale,
  width: 'long' | 'short',
): string {
  return capitalize(formatParts(date, locale, { month: width }));
}

/**
 * Name of the day of the week of a date.
 *
 * @param date The date.
 * @param locale The language.
 * @param width Long ("Monday") or short ("Mon") name.
 */
export function weekdayName(
  date: CalendarDate,
  locale: OhmyuiLocale,
  width: 'long' | 'short',
): string {
  return formatParts(date, locale, { weekday: width });
}

/**
 * Full date for screen readers ("Thursday, December 3, 2026").
 *
 * @param date The date.
 * @param locale The language.
 */
export function dateLabel(date: CalendarDate, locale: OhmyuiLocale): string {
  return formatParts(date, locale, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

/**
 * Date as the user types it in a language: `12/03/2026` in English,
 * `03/12/2026` in Italian.
 *
 * @param date The date.
 * @param locale The language.
 */
export function formatTyped(date: CalendarDate, locale: OhmyuiLocale): string {
  const [year, month, day] = date.split('-');
  return TYPED_ORDER[locale] === 'dmy'
    ? `${day}/${month}/${year}`
    : `${month}/${day}/${year}`;
}

/**
 * Date of a typed text, or null when the text is not a date that exists.
 * Day, month and year are read in the order of the language, separated by
 * `/`, `.`, `-` or spaces; two digits of the year mean 2000 to 2099. A text
 * as `YYYY-MM-DD` is read as it is.
 *
 * @param text The typed text.
 * @param locale The language.
 */
export function parseTyped(
  text: string,
  locale: OhmyuiLocale,
): CalendarDate | null {
  const value = text.trim();
  if (ISO_PATTERN.test(value)) return isValidDate(value) ? value : null;
  const parts = value.split(/[\s./-]+/).filter(Boolean);
  if (parts.length !== 3 || parts.some((part) => !/^\d+$/.test(part))) {
    return null;
  }
  const [first, second, third] = parts;
  const [dayText, monthText] =
    TYPED_ORDER[locale] === 'dmy' ? [first, second] : [second, first];
  if (third.length !== 2 && third.length !== 4) return null;
  const year = third.length === 2 ? 2000 + Number(third) : Number(third);
  const month = Number(monthText);
  const day = Number(dayText);
  if (month < 1 || month > 12 || day < 1) return null;
  if (day > daysInMonth(year, month)) return null;
  return toDate(year, month, day);
}
