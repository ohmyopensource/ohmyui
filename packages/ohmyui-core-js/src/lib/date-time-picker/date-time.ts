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
 * @file date-time.ts
 * @description A day and a time of the device in one value, as
 * `YYYY-MM-DDTHH:mm` or `YYYY-MM-DDTHH:mm:ss`: its parts, its limits, the
 * times of each day, its text in the format of a language and the typed text
 * read back.
 */

import {
  clampDate,
  dateLabel,
  formatTyped,
  isValidDate,
  parseTyped,
  todayDate,
  type CalendarDate,
} from '../calendar/calendar-date.js';
import { isDateAllowed } from '../calendar/calendar-grid.js';
import type { OhmyuiLocale, OhmyuiMessages } from '../i18n/messages.js';
import { interpolate } from '../i18n/texts.js';
import {
  clockWithin,
  currentClock,
  startClock,
} from '../time-picker/clock-choice.js';
import {
  DAY_SECONDS,
  clockSeconds,
  clockText,
  nearestAllowed,
  parseClock,
  type ClockOptions,
  type ClockPeriods,
  type ClockTime,
} from '../time-picker/clock-time.js';

/** A day and a time. */
export interface DateTimeParts {
  date: CalendarDate;
  /** Seconds of the day of the time. */
  seconds: number;
}

/** Days and times that can be chosen. */
export interface DateTimeRules {
  /** Earliest day and time, or null. */
  min: DateTimeParts | null;
  /** Latest day and time, or null. */
  max: DateTimeParts | null;
  /** Function that tells which days cannot be chosen, or null. */
  isDateDisabled: ((date: CalendarDate) => boolean) | null;
  /** Minutes between two times, counted from `:00`. */
  minuteStep: number;
  /** Seconds between two times, counted from `:00`. */
  secondStep: number;
  /** Whether the times have seconds. */
  seconds: boolean;
}

/** Text between the day and the time in the field. */
const SEPARATOR = ', ';

const VALUE_PATTERN = /^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2}(?::\d{2})?)$/;

/**
 * Day and time of a value, or null when the text is not a day and a time.
 *
 * @param value The value as `YYYY-MM-DDTHH:mm` or `YYYY-MM-DDTHH:mm:ss`.
 */
export function splitDateTime(
  value: string | null | undefined,
): DateTimeParts | null {
  const match = typeof value === 'string' ? VALUE_PATTERN.exec(value) : null;
  if (!match || !isValidDate(match[1])) return null;
  const seconds = clockSeconds(match[2]);
  return seconds === null ? null : { date: match[1], seconds };
}

/**
 * Value of a day and a time.
 *
 * @param date The day.
 * @param seconds Seconds of the day of the time.
 * @param withSeconds Whether the time is written with its seconds.
 */
export function joinDateTime(
  date: CalendarDate,
  seconds: number,
  withSeconds: boolean,
): string {
  return `${date}T${clockText(seconds, withSeconds)}`;
}

/**
 * Steps and limits of the times of a day: the limits apply on their own days,
 * and a day outside them has no time that can be chosen.
 *
 * @param date The day.
 * @param rules Days and times that can be chosen.
 */
export function dateTimeOptions(
  date: CalendarDate,
  rules: DateTimeRules,
): ClockOptions {
  const { min, max, minuteStep, secondStep, seconds } = rules;
  const steps = { minuteStep, secondStep, seconds };
  if ((min && date < min.date) || (max && date > max.date)) {
    return { ...steps, min: DAY_SECONDS, max: 0 };
  }
  return {
    ...steps,
    min: min && date === min.date ? min.seconds : null,
    max: max && date === max.date ? max.seconds : null,
  };
}

/**
 * Day whose times the dialog shows: the chosen day, or else today, or the
 * nearest day within the limits.
 *
 * @param chosen Chosen day and time, or null.
 * @param rules Days and times that can be chosen.
 */
export function dateTimeDay(
  chosen: DateTimeParts | null,
  rules: DateTimeRules,
): CalendarDate {
  if (chosen) return chosen.date;
  const { min, max } = rules;
  return clampDate(todayDate(), min?.date ?? null, max?.date ?? null);
}

/**
 * Value of a day chosen in the calendar, with the nearest time that can be
 * chosen on it, or null when there is none.
 *
 * @param date The day.
 * @param seconds Seconds of the day of the time to keep.
 * @param rules Days and times that can be chosen.
 */
export function dateTimeOn(
  date: CalendarDate,
  seconds: number,
  rules: DateTimeRules,
): string | null {
  const time = nearestAllowed(seconds, dateTimeOptions(date, rules));
  return time === null ? null : joinDateTime(date, time, rules.seconds);
}

/**
 * Value of the current day and time, on the steps, or null when they cannot
 * be chosen.
 *
 * @param rules Days and times that can be chosen.
 */
export function currentDateTime(rules: DateTimeRules): string | null {
  const today = todayDate();
  if (!isDayAllowed(today, rules)) return null;
  const time = currentClock(dateTimeOptions(today, rules));
  return time === null ? null : joinDateTime(today, time, rules.seconds);
}

/**
 * Format of the typed days and times, such as `mm/dd/yyyy, hh:mm AM/PM`.
 *
 * @param dateFormat Format of the days in the language.
 * @param clockFormat Format of the times in the language.
 */
export function dateTimeFormatText(
  dateFormat: string,
  clockFormat: string,
): string {
  return `${dateFormat}${SEPARATOR}${clockFormat}`;
}

/**
 * A day and a time as the user types them: `12/07/2026, 2:30 PM` in English,
 * `07/12/2026, 14:30` in Italian.
 *
 * @param date The day.
 * @param time The time as text.
 * @param locale The language.
 */
export function formatDateTime(
  date: CalendarDate,
  time: string,
  locale: OhmyuiLocale,
): string {
  return `${formatTyped(date, locale)}${SEPARATOR}${time}`;
}

/**
 * Name of the button that opens the dialog, with the chosen day and time, so
 * that screen readers hear them when the focus comes back to the button.
 *
 * @param chosen Chosen day, and the time as text, or null.
 * @param texts Texts in the current language.
 * @param locale The language.
 */
export function dateTimeButtonName(
  chosen: { date: CalendarDate; time: string } | null,
  texts: OhmyuiMessages['dateTimePicker'],
  locale: OhmyuiLocale,
): string {
  if (!chosen) return texts.choose;
  return interpolate(texts.change, {
    date: dateLabel(chosen.date, locale),
    time: chosen.time,
  });
}

/**
 * Day of a typed text, for the calendar that follows it, or null.
 *
 * @param text Typed text.
 * @param locale The language.
 */
export function typedDateTimeDay(
  text: string,
  locale: OhmyuiLocale,
): CalendarDate | null {
  return parseTyped(splitTyped(text)[0], locale);
}

/**
 * Value of a typed text, or null when it is not a day and a time that can be
 * chosen: the day in the format of the language, then a comma or a space and
 * the time, which is rounded to the steps. A day alone keeps the chosen time,
 * or takes the one that the dialog starts from.
 *
 * @param text Typed text.
 * @param chosen Chosen day and time, or null.
 * @param defaultTime Time of a day chosen before any time, or null.
 * @param rules Days and times that can be chosen.
 * @param periods Names of the halves of the day.
 * @param locale The language.
 */
export function parseDateTime(
  text: string,
  chosen: DateTimeParts | null,
  defaultTime: ClockTime | null,
  rules: DateTimeRules,
  periods: ClockPeriods,
  locale: OhmyuiLocale,
): string | null {
  const [dateText, timeText] = splitTyped(text);
  const date = parseTyped(dateText, locale);
  if (!date || !isDayAllowed(date, rules)) return null;
  const options = dateTimeOptions(date, rules);
  const seconds = timeText
    ? parseClock(timeText, periods)
    : (chosen?.seconds ?? startClock(defaultTime, options));
  const time = seconds === null ? null : clockWithin(seconds, options);
  return time === null ? null : joinDateTime(date, time, rules.seconds);
}

/** Whether a day can be chosen. */
function isDayAllowed(date: CalendarDate, rules: DateTimeRules): boolean {
  return isDateAllowed(date, {
    min: rules.min?.date ?? null,
    max: rules.max?.date ?? null,
    isDateDisabled: rules.isDateDisabled,
  });
}

/** Day and time of a typed text, split at a comma or else at a space. */
function splitTyped(text: string): [string, string] {
  const value = text.trim();
  const at = value.includes(',') ? value.indexOf(',') : value.search(/\s/);
  if (at < 0) return [value, ''];
  return [value.slice(0, at).trim(), value.slice(at + 1).trim()];
}
