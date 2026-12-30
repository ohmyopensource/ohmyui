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
 * @file clock-time.ts
 * @description Times of the day for the TimePicker and DateTimePicker
 * components: the value as `HH:mm` or `HH:mm:ss`, the seconds of the day,
 * the steps and limits of the times that can be chosen, the typed text in
 * 12-hour or 24-hour form and the hour cycle of each language. The component
 * packages export the `ClockTime` type, not the helpers.
 */

import type { OhmyuiLocale } from '../i18n/messages.js';

/** A time of the day as `HH:mm` or `HH:mm:ss`, from `00:00` to `23:59:59`. */
export type ClockTime = string;

/** Hours of the clock: 12, with AM and PM, or 24. */
export type ClockHourCycle = 12 | 24;

/** Names of the two halves of the day in the 12-hour clock. */
export interface ClockPeriods {
  am: string;
  pm: string;
}

/** Steps and limits of the times that can be chosen. */
export interface ClockOptions {
  /** Minutes between two times that can be chosen, counted from `:00`. */
  minuteStep: number;
  /** Seconds between two times that can be chosen, counted from `:00`. */
  secondStep: number;
  /** Whether the times have seconds; without them the seconds are `00`. */
  seconds: boolean;
  /** Earliest time, in seconds of the day, or null. */
  min: number | null;
  /** Latest time, in seconds of the day, or null. */
  max: number | null;
}

/** Seconds of a day. */
export const DAY_SECONDS = 24 * 60 * 60;

/** Hour cycle of each language. */
const HOUR_CYCLE: Record<OhmyuiLocale, ClockHourCycle> = {
  en: 12,
  it: 24,
};

const CLOCK_PATTERN = /^([01]\d|2[0-3]):([0-5]\d)(?::([0-5]\d))?$/;

/**
 * Hour cycle of a language: 12 hours in English, 24 in Italian.
 *
 * @param locale The language.
 */
export function hourCycleOf(locale: OhmyuiLocale): ClockHourCycle {
  return HOUR_CYCLE[locale];
}

/**
 * Whether a text is a time as `HH:mm` or `HH:mm:ss`.
 *
 * @param text The text.
 */
export function isValidClock(text: string | null | undefined): boolean {
  return typeof text === 'string' && CLOCK_PATTERN.test(text);
}

/**
 * Seconds of the day of a time, or null when the text is not a time.
 *
 * @param text The time as `HH:mm` or `HH:mm:ss`.
 */
export function clockSeconds(text: string | null | undefined): number | null {
  const match = typeof text === 'string' ? CLOCK_PATTERN.exec(text) : null;
  if (!match) return null;
  return (
    Number(match[1]) * 3600 + Number(match[2]) * 60 + Number(match[3] ?? 0)
  );
}

/**
 * Time of some seconds of the day.
 *
 * @param seconds Seconds of the day, from 0 to 86399.
 * @param withSeconds Whether the time is written with its seconds.
 */
export function clockText(seconds: number, withSeconds: boolean): ClockTime {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const text = `${pad(hours)}:${pad(minutes)}`;
  return withSeconds ? `${text}:${pad(seconds % 60)}` : text;
}

/**
 * Time as the user reads and types it: `2:30 PM` with 12 hours, `14:30`
 * with 24 hours.
 *
 * @param seconds Seconds of the day.
 * @param cycle The hour cycle.
 * @param periods Names of the halves of the day.
 * @param withSeconds Whether the seconds are written.
 */
export function formatClock(
  seconds: number,
  cycle: ClockHourCycle,
  periods: ClockPeriods,
  withSeconds: boolean,
): string {
  const hours = Math.floor(seconds / 3600);
  const rest = clockText(seconds, withSeconds).slice(2);
  if (cycle === 24) return `${pad(hours)}${rest}`;
  const period = hours < 12 ? periods.am : periods.pm;
  return `${hours % 12 || 12}${rest} ${period}`;
}

/**
 * Seconds of the day of a typed time, or null when the text is not a time.
 * Hours, minutes and seconds are separated by `:` or `.` (`14:30`, `9.05`)
 * or written together (`930`, `1430`, `143005`); a single number is an
 * hour. A final `am` or `pm` (also `a`, `p`, `a.m.`, `p.m.` or the names of
 * the halves of the day) reads the hour in the 12-hour clock.
 *
 * @param text The typed text.
 * @param periods Names of the halves of the day.
 */
export function parseClock(text: string, periods: ClockPeriods): number | null {
  let value = text.trim().toLowerCase();
  let period: 'am' | 'pm' | null = null;
  const names: [string, 'am' | 'pm'][] = [
    [periods.am.toLowerCase(), 'am'],
    [periods.pm.toLowerCase(), 'pm'],
    ['a.m.', 'am'],
    ['p.m.', 'pm'],
    ['am', 'am'],
    ['pm', 'pm'],
    ['a', 'am'],
    ['p', 'pm'],
  ];
  for (const [name, half] of names) {
    if (name && value.endsWith(name)) {
      period = half;
      value = value.slice(0, -name.length).trim();
      break;
    }
  }
  let parts: string[];
  if (/^\d+$/.test(value)) {
    if (value.length <= 2) parts = [value];
    else if (value.length <= 4) parts = [value.slice(0, -2), value.slice(-2)];
    else if (value.length <= 6) {
      parts = [value.slice(0, -4), value.slice(-4, -2), value.slice(-2)];
    } else return null;
  } else {
    parts = value.split(/\s*[:.]\s*|\s+/);
  }
  if (
    parts.length > 3 ||
    parts.some((part) => !/^\d{1,2}$/.test(part)) ||
    parts.slice(1).some((part) => part.length !== 2)
  ) {
    return null;
  }
  const [typedHours, minutes = 0, seconds = 0] = parts.map(Number);
  if (minutes > 59 || seconds > 59) return null;
  if (period ? typedHours > 12 : typedHours > 23) return null;
  const hours = period
    ? (typedHours % 12) + (period === 'pm' ? 12 : 0)
    : typedHours;
  return hours * 3600 + minutes * 60 + seconds;
}

/**
 * First time at or after some seconds that is on the steps, ignoring the
 * limits, or null when there is none before midnight.
 *
 * @param from Seconds of the day.
 * @param options Steps of the times.
 */
export function firstAligned(
  from: number,
  options: ClockOptions,
): number | null {
  const minuteStep = step(options.minuteStep);
  const secondStep = step(options.secondStep);
  let hour = Math.floor(from / 3600);
  let minute = Math.floor((from % 3600) / 60);
  let second = from % 60;
  while (hour < 24) {
    let aligned = Math.ceil(minute / minuteStep) * minuteStep;
    if (aligned === minute) {
      const next = options.seconds
        ? Math.ceil(second / secondStep) * secondStep
        : second === 0
          ? 0
          : 60;
      if (next < 60) return hour * 3600 + minute * 60 + next;
      aligned = Math.ceil((minute + 1) / minuteStep) * minuteStep;
    }
    if (aligned < 60) return hour * 3600 + aligned * 60;
    hour++;
    minute = 0;
    second = 0;
  }
  return null;
}

/**
 * Last time at or before some seconds that is on the steps, ignoring the
 * limits. Midnight is always on the steps.
 *
 * @param from Seconds of the day.
 * @param options Steps of the times.
 */
export function lastAligned(from: number, options: ClockOptions): number {
  const minuteStep = step(options.minuteStep);
  const secondStep = step(options.secondStep);
  const hour = Math.floor(from / 3600);
  const minute = Math.floor((from % 3600) / 60);
  const second = from % 60;
  const aligned = Math.floor(minute / minuteStep) * minuteStep;
  if (aligned === minute) {
    const last = options.seconds
      ? Math.floor(second / secondStep) * secondStep
      : 0;
    return hour * 3600 + minute * 60 + last;
  }
  const last = options.seconds ? Math.floor(59 / secondStep) * secondStep : 0;
  return hour * 3600 + aligned * 60 + last;
}

/**
 * First time at or after some seconds that can be chosen, or null.
 *
 * @param from Seconds of the day.
 * @param options Steps and limits of the times.
 */
export function firstAllowed(
  from: number,
  options: ClockOptions,
): number | null {
  const time = firstAligned(Math.max(from, options.min ?? 0), options);
  return time !== null && time <= (options.max ?? DAY_SECONDS - 1)
    ? time
    : null;
}

/**
 * Last time at or before some seconds that can be chosen, or null.
 *
 * @param from Seconds of the day.
 * @param options Steps and limits of the times.
 */
export function lastAllowed(
  from: number,
  options: ClockOptions,
): number | null {
  const limit = Math.min(from, options.max ?? DAY_SECONDS - 1);
  if (limit < 0) return null;
  const time = lastAligned(limit, options);
  return time >= (options.min ?? 0) ? time : null;
}

/**
 * Whether a time can be chosen: on the steps and within the limits.
 *
 * @param seconds Seconds of the day.
 * @param options Steps and limits of the times.
 */
export function isAllowed(seconds: number, options: ClockOptions): boolean {
  return firstAllowed(seconds, options) === seconds;
}

/**
 * Whether some time between two times can be chosen.
 *
 * @param from First second of the span.
 * @param to Last second of the span.
 * @param options Steps and limits of the times.
 */
export function spanAllowed(
  from: number,
  to: number,
  options: ClockOptions,
): boolean {
  const time = firstAllowed(from, options);
  return time !== null && time <= to;
}

/**
 * Time that can be chosen nearest to some seconds, the later one when two
 * are as near, or null when no time can be chosen.
 *
 * @param seconds Seconds of the day.
 * @param options Steps and limits of the times.
 */
export function nearestAllowed(
  seconds: number,
  options: ClockOptions,
): number | null {
  const after = firstAllowed(seconds, options);
  const before = lastAllowed(seconds, options);
  if (after === null) return before;
  if (before === null) return after;
  return seconds - before < after - seconds ? before : after;
}

/** Seconds of the day of the current time of the device. */
export function nowSeconds(): number {
  const now = new Date();
  return now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds();
}

/** A number with two digits. */
function pad(value: number): string {
  return String(value).padStart(2, '0');
}

/** A step of at least 1 and at most 60. */
function step(value: number): number {
  return Math.min(Math.max(Math.floor(value) || 1, 1), 60);
}
