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
 * @file event-date.ts
 * @description Written date of an event of a timeline, from a day or an ISO
 * 8601 date and time, in the language of the page.
 */

import type { OhmyuiLocale } from '../i18n/messages.js';

/** A date, `YYYY-MM-DD`, with an optional time and offset. */
const ISO_DATE =
  /^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:\d{2})?)?$/;

/** Formatters of dates, by language and kind. */
const formatters = new Map<string, Intl.DateTimeFormat>();

/** Formatter of a day, or of a day with its time. */
function formatter(
  locale: OhmyuiLocale,
  withTime: boolean,
): Intl.DateTimeFormat {
  const key = `${locale}|${withTime}`;
  let format = formatters.get(key);
  if (!format) {
    format = new Intl.DateTimeFormat(
      locale,
      withTime
        ? { dateStyle: 'medium', timeStyle: 'short' }
        : { dateStyle: 'medium', timeZone: 'UTC' },
    );
    formatters.set(key, format);
  }
  return format;
}

/**
 * Written date of an event, such as `Dec 1, 2026`. A day is the same in every
 * time zone, a date with a time is written in the time zone of the reader.
 * Any other text stays as it is.
 *
 * @param date Date as `YYYY-MM-DD` or as an ISO 8601 date and time.
 * @param locale Language of the text.
 */
export function eventDateText(date: string, locale: OhmyuiLocale): string {
  if (!ISO_DATE.test(date)) return date;
  const dayOnly = date.length === 10;
  const time = Date.parse(dayOnly ? `${date}T00:00:00Z` : date);
  if (Number.isNaN(time)) return date;
  return formatter(locale, !dayOnly).format(time);
}
