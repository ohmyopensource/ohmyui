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
 * @description Rows of ChatThreadComponent: the messages with their place
 * in the group of their author, the separators of the days and the
 * separator of the new messages. They are not part of the public API.
 */

import type {
  ChatAttachment,
  ChatMessageDirection,
  ChatMessageGroupPosition,
  ChatMessageReply,
  ChatMessageStatus,
} from '../chat-message/chat-message';
import type { Reaction } from '../reactions/reactions';
import { parseTime } from '../relative-time/relative-format';
import type { RelativeTimeValue } from '../relative-time/relative-format';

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
      /** The day, `YYYY-MM-DD`, in the time zone of the device. */
      day: string;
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
  /** Longest pause between two messages of a group, in milliseconds. */
  groupWithin: number;
}

/**
 * The day of an instant in the time zone of the device.
 *
 * @param time Milliseconds since 1970.
 * @returns The day as `YYYY-MM-DD`.
 */
export function dayOf(time: number): string {
  const date = new Date(time);
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** Key of the author of a message, for the groups. */
function authorKey(message: ChatThreadMessage): string {
  if (message.direction === 'outgoing') return 'outgoing';
  return `incoming:${message.authorId ?? message.author ?? ''}`;
}

/**
 * Builds the rows of a thread: a separator before the first message of
 * each day and before the first message not read, and each message with
 * its place in the group of its author. Messages of the same author join a
 * group when they follow each other within `groupWithin` on the same day,
 * with no separator between them.
 *
 * @param messages Messages from the oldest to the newest.
 * @param options Options of the rows.
 * @returns The rows.
 */
export function buildRows(
  messages: readonly ChatThreadMessage[],
  options: ChatRowsOptions,
): ChatThreadRow[] {
  const rows: ChatThreadRow[] = [];
  const joins: boolean[] = [];
  const messageRows: number[] = [];
  let lastDay = '';
  let previous: { key: string; time: number | null } | null = null;
  messages.forEach((message, index) => {
    const time = parseTime(message.time);
    let separated = false;
    if (time !== null && dayOf(time) !== lastDay) {
      lastDay = dayOf(time);
      rows.push({ kind: 'day', key: `day-${lastDay}`, time, day: lastDay });
      separated = true;
    }
    if (options.unreadFrom !== null && message.id === options.unreadFrom) {
      rows.push({ kind: 'unread', key: 'unread' });
      separated = true;
    }
    const key = authorKey(message);
    const close =
      previous !== null &&
      previous.time !== null &&
      time !== null &&
      time - previous.time <= options.groupWithin;
    joins.push(!separated && previous?.key === key && close);
    messageRows.push(rows.length);
    rows.push({
      kind: 'message',
      key: `message-${message.id}`,
      message,
      index,
      position: 'single',
    });
    previous = { key, time };
  });
  messageRows.forEach((rowIndex, index) => {
    const row = rows[rowIndex];
    if (row.kind !== 'message') return;
    const starts = !joins[index];
    const ends = !joins[index + 1];
    row.position =
      starts && ends ? 'single' : starts ? 'first' : ends ? 'last' : 'middle';
  });
  return rows;
}
