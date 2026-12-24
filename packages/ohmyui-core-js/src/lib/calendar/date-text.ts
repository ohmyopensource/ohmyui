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
 * @file date-text.ts
 * @description Text of a date field: a day or a range of days written in the
 * format of a language, read back within the limits, and the name of the
 * button that opens the calendar.
 */

import type { OhmyuiLocale, OhmyuiMessages } from '../i18n/messages.js';
import { interpolate } from '../i18n/texts.js';
import {
  dateLabel,
  formatTyped,
  parseTyped,
  type CalendarDate,
} from './calendar-date.js';
import {
  calendarSelection,
  isDateAllowed,
  type CalendarLimits,
  type CalendarValue,
} from './calendar-grid.js';

/** Text between the two days of a range. */
const RANGE_SEPARATOR = ' – ';

/**
 * Parts of a typed range: around a dash, or around a hyphen with spaces, since
 * a date can use hyphens between its numbers.
 */
function splitRange(text: string): string[] {
  const dash = RANGE_SEPARATOR.trim();
  const parts = text.includes(dash) ? text.split(dash) : text.split(/\s+-\s+/);
  return parts.map((part) => part.trim());
}

/**
 * A text for each day of the value: the text itself, or twice with a dash for
 * a range, as `mm/dd/yyyy – mm/dd/yyyy`.
 *
 * @param format Date format of the language.
 * @param range Whether the value is a range of days.
 */
export function dateFormatText(format: string, range: boolean): string {
  return range ? `${format}${RANGE_SEPARATOR}${format}` : format;
}

/**
 * Value of a date field as the user types it; empty without a value.
 *
 * @param value The value.
 * @param range Whether the value is a range of days.
 * @param locale The language.
 */
export function formatDates(
  value: CalendarValue,
  range: boolean,
  locale: OhmyuiLocale,
): string {
  const { start, end } = calendarSelection(value, range);
  if (!start) return '';
  const first = formatTyped(start, locale);
  return range && end
    ? `${first}${RANGE_SEPARATOR}${formatTyped(end, locale)}`
    : first;
}

/**
 * Value of a typed text, or null when it is not a day or a range that can be
 * chosen. The two days of a range can be in any order.
 *
 * @param text Typed text.
 * @param range Whether the value is a range of days.
 * @param locale The language.
 * @param limits Limits of the days.
 */
export function parseDates(
  text: string,
  range: boolean,
  locale: OhmyuiLocale,
  limits: CalendarLimits,
): CalendarValue {
  const parts = range ? splitRange(text) : [text];
  if (range && parts.length !== 2) return null;
  const dates: CalendarDate[] = [];
  for (const part of parts) {
    const date = parseTyped(part, locale);
    if (!date || !isDateAllowed(date, limits)) return null;
    dates.push(date);
  }
  if (!range) return dates[0];
  const [start, end] = dates.sort();
  return { start, end };
}

/**
 * First date of a typed text, for the calendar that follows it, or null.
 *
 * @param text Typed text.
 * @param range Whether the value is a range of days.
 * @param locale The language.
 */
export function firstTypedDate(
  text: string,
  range: boolean,
  locale: OhmyuiLocale,
): CalendarDate | null {
  return parseTyped(range ? splitRange(text)[0] : text, locale);
}

/**
 * Name of the button that opens the calendar, with the chosen days, so that
 * screen readers hear them when the focus comes back to the button.
 *
 * @param value The value.
 * @param range Whether the value is a range of days.
 * @param texts Texts in the current language.
 * @param locale The language.
 */
export function dateButtonName(
  value: CalendarValue,
  range: boolean,
  texts: OhmyuiMessages['datePicker'],
  locale: OhmyuiLocale,
): string {
  const { start, end } = calendarSelection(value, range);
  if (!start || !end) return range ? texts.chooseRange : texts.choose;
  return range
    ? interpolate(texts.changeRange, {
        start: dateLabel(start, locale),
        end: dateLabel(end, locale),
      })
    : interpolate(texts.change, { date: dateLabel(start, locale) });
}
