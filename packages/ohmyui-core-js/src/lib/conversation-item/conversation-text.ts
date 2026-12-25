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
 * @file conversation-text.ts
 * @description Texts of a conversation in a list of chats: the time of the last
 * message, shorter as it gets older, and the number of the unread messages.
 */

import { addDays, dateOf } from '../calendar/calendar-date.js';
import type { OhmyuiMessages } from '../i18n/messages.js';
import { interpolate } from '../i18n/texts.js';
import { formatDay, formatInstant } from '../relative-time/relative-format.js';

/**
 * Time of the last message: the hour today, "Yesterday", the weekday in the
 * last week, then the date.
 *
 * @param time Milliseconds since 1970.
 * @param now The current time.
 * @param texts Texts of the current language.
 * @param locale The language.
 */
export function conversationTime(
  time: number,
  now: number,
  texts: OhmyuiMessages['conversationItem'],
  locale: string,
): string {
  const day = dateOf(time);
  const today = dateOf(now);
  if (day >= today) return formatInstant(time, locale, { timeStyle: 'short' });
  if (day === addDays(today, -1)) return texts.yesterday;
  if (day > addDays(today, -7)) {
    return formatInstant(time, locale, { weekday: 'short' });
  }
  return formatDay(time, now, locale);
}

/**
 * Number of the unread messages, read by screen readers; empty without any.
 *
 * @param count Number of the unread messages.
 * @param texts Texts of the current language.
 */
export function unreadText(
  count: number,
  texts: OhmyuiMessages['conversationItem'],
): string {
  if (count < 1) return '';
  if (count === 1) return texts.unreadOne;
  return interpolate(texts.unreadMany, { count });
}
