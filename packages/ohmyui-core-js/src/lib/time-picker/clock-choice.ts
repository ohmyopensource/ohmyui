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
 * @file clock-choice.ts
 * @description Times that a time field takes: the typed one, within the
 * limits and on the steps, the current one and the one that its dialog starts
 * from; with the format that tells the user how to type them.
 */

import type { OhmyuiMessages } from '../i18n/messages.js';
import {
  clockSeconds,
  lastAligned,
  nearestAllowed,
  nowSeconds,
  parseClock,
  type ClockHourCycle,
  type ClockOptions,
  type ClockPeriods,
  type ClockTime,
} from './clock-time.js';

/**
 * Format of the typed times, such as `hh:mm AM/PM`.
 *
 * @param texts Texts in the current language.
 * @param cycle The hour cycle.
 * @param withSeconds Whether the times have seconds.
 */
export function clockFormatText(
  texts: OhmyuiMessages['timePicker'],
  cycle: ClockHourCycle,
  withSeconds: boolean,
): string {
  const format = withSeconds ? texts.formatSeconds : texts.format;
  return cycle === 12 ? `${format} ${texts.am}/${texts.pm}` : format;
}

/**
 * Time on the steps nearest to another one, or null when the other one is
 * outside the limits.
 *
 * @param seconds Seconds of the day.
 * @param options Steps and limits of the times.
 */
export function clockWithin(
  seconds: number,
  options: ClockOptions,
): number | null {
  if (options.min !== null && seconds < options.min) return null;
  if (options.max !== null && seconds > options.max) return null;
  return nearestAllowed(seconds, options);
}

/**
 * Seconds of the day of a typed time, rounded to the steps, or null when the
 * text is not a time within the limits.
 *
 * @param text Typed text.
 * @param periods Names of the halves of the day.
 * @param options Steps and limits of the times.
 */
export function typedClock(
  text: string,
  periods: ClockPeriods,
  options: ClockOptions,
): number | null {
  const seconds = parseClock(text, periods);
  return seconds === null ? null : clockWithin(seconds, options);
}

/**
 * Current time on the steps, or the nearest one that can be chosen; null when
 * no time can be chosen.
 *
 * @param options Steps and limits of the times.
 */
export function currentClock(options: ClockOptions): number | null {
  return nearestAllowed(lastAligned(nowSeconds(), options), options);
}

/**
 * Time that a dialog starts from when no time is chosen: the default time, or
 * else the current one, moved to the nearest time that can be chosen.
 *
 * @param defaultTime Time set by the application, or null.
 * @param options Steps and limits of the times.
 */
export function startClock(
  defaultTime: ClockTime | null,
  options: ClockOptions,
): number {
  const start = clockSeconds(defaultTime) ?? lastAligned(nowSeconds(), options);
  return nearestAllowed(start, options) ?? start;
}
