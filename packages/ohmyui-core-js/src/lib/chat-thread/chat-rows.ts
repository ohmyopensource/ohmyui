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
 * @file chat-rows.ts
 * @description Rows of a conversation: the messages with their place in the
 * group of their author, the separators of the days and the separator of the
 * new messages, with the texts of the separators and of the button that goes to
 * the end.
 */

import { addDays, dateOf } from '../calendar/calendar-date.js';
import type { CalendarDate } from '../calendar/calendar-date.js';
import type {
  ChatAttachment,
  ChatMessageDirection,
  ChatMessageGroupPosition,
  ChatMessageReply,
  ChatMessageStatus,
} from '../chat-message/message-parts.js';
import type { OhmyuiMessages } from '../i18n/messages.js';
import { interpolate } from '../i18n/texts.js';
import type { Reaction } from '../reactions/reaction-list.js';
import {
  formatDay,
  formatInstant,
  parseTime,
  type RelativeTimeValue,
} from '../relative-time/relative-format.js';

/** Key of a message. */
export type ChatThreadKey = string | number;

/** A message of a thread. */
export interface ChatThreadMessage {
  /** Key of the message, unique in the thread. */
  id: ChatThreadKey;
  /** When the message was written: an ISO 8601 text, milliseconds or a Date. */
  time: RelativeTimeValue;
  /** Text of the message. */
  text?: string;
  /** Who wrote the message; incoming without it. */
  direction?: ChatMessageDirection;
  /** Name of the author. */
  author?: string;
  /** Key of the author, to group the messages; the name without it. */
  authorId?: string | number;
  /** Address of the picture of the author. */
  avatar?: string;
  /** State of delivery of an outgoing message. */
  status?: ChatMessageStatus | null;
  /** Whether the message was edited. */
  edited?: boolean;
  /** Whether the message was deleted. */
  deleted?: boolean;
  /** The message this one replies to. */
  reply?: ChatMessageReply | null;
  /** Files attached to the message. */
  attachments?: readonly ChatAttachment[];
  /** Reactions to the message. */
  reactions?: readonly Reaction[];
}

/** A row of the thread: a separator or a message. */
export type ChatThreadRow =
  | {
      kind: 'day';
      key: string;
      /** First instant of the row, in milliseconds. */
      time: number;
      /** The day, in the time zone of the device. */
      day: CalendarDate;
    }
  | { kind: 'unread'; key: string }
  | {
      kind: 'message';
      key: string;
      message: ChatThreadMessage;
      /** Index of the message in the thread. */
      index: number;
      /** Place of the message in the group of its author. */
      position: ChatMessageGroupPosition;
    };

/** Options of the rows. */
export interface ChatRowsOptions {
  /** Key of the first message not read yet, or null. */
  unreadFrom: ChatThreadKey | null;
  /** Longest pause between two messages of a group, in minutes. */
  groupWithin: number;
  /**
   * Whether the days are separated, as by default. A server does not know the
   * time zone of the reader, so it cannot separate them.
   */
  days?: boolean;
}

/** Key of the author of a message, for the groups. */
function authorKey(message: ChatThreadMessage): string {
  if (message.direction === 'outgoing') return 'outgoing';
  return `incoming:${message.authorId ?? message.author ?? ''}`;
}

/**
 * Key of the row of a message.
 *
 * @param id Key of the message.
 */
export function chatRowKey(id: ChatThreadKey): string {
  return `message-${id}`;
}

/**
 * Rows of a thread: a separator before the first message of each day and before
 * the first message not read, and each message with its place in the group of
 * its author. Messages of the same author join a group when they follow each
 * other within `groupWithin` minutes, with no separator between them.
 *
 * @param messages Messages from the oldest to the newest.
 * @param options Options of the rows.
 */
export function chatRows(
  messages: readonly ChatThreadMessage[],
  { unreadFrom, groupWithin, days = true }: ChatRowsOptions,
): ChatThreadRow[] {
  const pause = Math.max(groupWithin, 0) * 60 * 1000;
  const rows: ChatThreadRow[] = [];
  /** Whether each message joins the one before it. */
  const joins: boolean[] = [];
  let lastDay = '';
  let lastKey: string | null = null;
  let lastTime: number | null = null;
  messages.forEach((message, index) => {
    const time = parseTime(message.time);
    let separated = false;
    const day = days && time !== null ? dateOf(time) : lastDay;
    if (time !== null && day !== lastDay) {
      lastDay = day;
      rows.push({ kind: 'day', key: `day-${day}`, time, day });
      separated = true;
    }
    if (unreadFrom !== null && message.id === unreadFrom) {
      rows.push({ kind: 'unread', key: 'unread' });
      separated = true;
    }
    const key = authorKey(message);
    const close =
      lastTime !== null && time !== null && time - lastTime <= pause;
    joins.push(!separated && key === lastKey && close);
    rows.push({
      kind: 'message',
      key: chatRowKey(message.id),
      message,
      index,
      position: 'single',
    });
    lastKey = key;
    lastTime = time;
  });
  for (const row of rows) {
    if (row.kind !== 'message') continue;
    const starts = !joins[row.index];
    const ends = !joins[row.index + 1];
    if (starts) row.position = ends ? 'single' : 'first';
    else row.position = ends ? 'last' : 'middle';
  }
  return rows;
}

/**
 * Text of the separator of a day: "Today", "Yesterday", the weekday in the last
 * week, then the date.
 *
 * @param time An instant of the day, in milliseconds since 1970.
 * @param now The current time.
 * @param texts Texts of the current language.
 * @param locale The language.
 */
export function chatDayText(
  time: number,
  now: number,
  texts: OhmyuiMessages['chatThread'],
  locale: string,
): string {
  const day = dateOf(time);
  const today = dateOf(now);
  if (day === today) return texts.today;
  if (day === addDays(today, -1)) return texts.yesterday;
  const text =
    day < today && day > addDays(today, -7)
      ? formatInstant(time, locale, { weekday: 'long' })
      : formatDay(time, now, locale, 'long');
  return text.charAt(0).toLocaleUpperCase(locale) + text.slice(1);
}

/**
 * Name of the button that goes to the end, with the number of messages arrived
 * since the user left it.
 *
 * @param unseen Number of messages not seen yet.
 * @param texts Texts of the current language.
 */
export function chatEndText(
  unseen: number,
  texts: OhmyuiMessages['chatThread'],
): string {
  if (unseen === 0) return texts.jump;
  if (unseen === 1) return texts.jumpOne;
  return interpolate(texts.jumpMany, { count: unseen });
}
