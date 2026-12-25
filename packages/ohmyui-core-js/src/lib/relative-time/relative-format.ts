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
 * @file relative-format.ts
 * @description Helpers of the times written by the RelativeTime and chat
 * components: reading an instant, the time passed in the largest unit that
 * fits, and cached `Intl` formatters for the dates and times.
 */

/** An instant: an ISO 8601 text, milliseconds since 1970 or a `Date`. */
export type RelativeTimeValue = string | number | Date;

/** Length of the written time: "5 minutes ago", "5 min ago" or "5m ago". */
export type RelativeTimeFormat = 'long' | 'short' | 'narrow';

/** Milliseconds of the units. */
const SECOND = 1000;
const MINUTE = 60 * SECOND;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
const MONTH = 30.4375 * DAY;
const YEAR = 365.25 * DAY;

/** Milliseconds of a day, for the thresholds in days. */
export const DAY_MS = DAY;

/** Last instant that a `Date` can hold, in milliseconds since 1970. */
const MAX_TIME = 8.64e15;

/** A time passed or to come, in one unit of `Intl.RelativeTimeFormat`. */
export interface RelativeTimeAmount {
  /** Number of units, negative in the past; 0 is "now". */
  value: number;
  /** Unit of the value. */
  unit: Intl.RelativeTimeFormatUnit;
}

/**
 * Reads an instant.
 *
 * @param value An ISO 8601 text, milliseconds or a `Date`.
 * @returns The milliseconds since 1970, or null when it is not a time.
 */
export function parseTime(
  value: RelativeTimeValue | null | undefined,
): number | null {
  let time = NaN;
  if (value instanceof Date) time = value.getTime();
  else if (typeof value === 'number') time = value;
  else if (typeof value === 'string' && value.trim()) time = Date.parse(value);
  return Math.abs(time) <= MAX_TIME ? time : null;
}

/**
 * Expresses a difference in the largest unit that fits, rounded: under 45
 * seconds it is "now", then minutes up to 45, hours up to 22, days up to 26,
 * months up to 11 and then years.
 *
 * @param diff Milliseconds from now to the instant, negative in the past.
 * @returns The value and its unit.
 */
export function relativeAmount(diff: number): RelativeTimeAmount {
  const size = Math.abs(diff);
  const sign = diff < 0 ? -1 : 1;
  const amount = (unit: Intl.RelativeTimeFormatUnit, ms: number) => ({
    value: sign * Math.max(1, Math.round(size / ms)),
    unit,
  });
  if (size < 45 * SECOND) return { value: 0, unit: 'second' };
  if (size < 45 * MINUTE) return amount('minute', MINUTE);
  if (size < 22 * HOUR) return amount('hour', HOUR);
  if (size < 26 * DAY) return amount('day', DAY);
  if (size < 11 * MONTH) return amount('month', MONTH);
  return amount('year', YEAR);
}

/** Cached formatters, by language and options. */
const relativeFormatters = new Map<string, Intl.RelativeTimeFormat>();
const dateFormatters = new Map<string, Intl.DateTimeFormat>();

/**
 * Writes a time passed or to come in a language: "now", "5 minutes ago",
 * "in 2 days".
 *
 * @param amount The value and its unit.
 * @param locale The language.
 * @param format Length of the text.
 * @returns The text.
 */
export function formatAmount(
  amount: RelativeTimeAmount,
  locale: string,
  format: RelativeTimeFormat,
): string {
  // "now" needs `numeric: 'auto'`; the other values keep the number, as
  // "yesterday" would count hours and not the days of the calendar.
  const numeric = amount.value === 0 ? 'auto' : 'always';
  const key = `${locale}|${format}|${numeric}`;
  let formatter = relativeFormatters.get(key);
  if (!formatter) {
    formatter = new Intl.RelativeTimeFormat(locale, {
      style: format,
      numeric,
    });
    relativeFormatters.set(key, formatter);
  }
  return formatter.format(amount.value, amount.unit);
}

/**
 * Writes an instant with options of `Intl.DateTimeFormat`, in the time zone
 * of the device.
 *
 * @param time Milliseconds since 1970.
 * @param locale The language.
 * @param options Options of the formatter.
 * @returns The text.
 */
export function formatInstant(
  time: number,
  locale: string,
  options: Intl.DateTimeFormatOptions,
): string {
  const key = `${locale}|${JSON.stringify(options)}`;
  let formatter = dateFormatters.get(key);
  if (!formatter) {
    formatter = new Intl.DateTimeFormat(locale, options);
    dateFormatters.set(key, formatter);
  }
  return formatter.format(time);
}

/**
 * Writes the day of an instant, with the year only when it is not the year
 * of `now`: "5 Dec", "5 Dec 2025".
 *
 * @param time Milliseconds since 1970.
 * @param now The current time.
 * @param locale The language.
 * @param month Length of the month.
 * @returns The text.
 */
export function formatDay(
  time: number,
  now: number,
  locale: string,
  month: 'short' | 'long' = 'short',
): string {
  const sameYear = new Date(time).getFullYear() === new Date(now).getFullYear();
  return formatInstant(time, locale, {
    day: 'numeric',
    month,
    ...(sameYear ? {} : { year: 'numeric' }),
  });
}

/** How a time relative to now is written. */
export interface RelativeTextOptions {
  /** The language. */
  locale: string;
  /** Length of the text. */
  format: RelativeTimeFormat;
  /**
   * Days after which the date is written instead of the time passed or left;
   * null to always write the time.
   */
  threshold: number | null;
}

/**
 * Writes the time passed since an instant, or left until it: "5 minutes ago",
 * "in 2 days", or its date after the threshold.
 *
 * @param time Milliseconds since 1970.
 * @param now The current time.
 * @param options Language, length and threshold of the text.
 */
export function relativeText(
  time: number,
  now: number,
  { locale, format, threshold }: RelativeTextOptions,
): string {
  const diff = time - now;
  if (threshold !== null && Math.abs(diff) > threshold * DAY_MS) {
    return formatDay(time, now, locale);
  }
  return formatAmount(relativeAmount(diff), locale, format);
}
