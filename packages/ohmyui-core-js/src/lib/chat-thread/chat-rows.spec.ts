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
 * @file chat-rows.spec.ts
 * @description Unit tests of the rows of a conversation: the groups of an
 * author, the separators of the days and of the new messages, and their texts.
 */

import { describe, expect, it } from 'vitest';
import { OHMYUI_TRANSLATIONS } from '../i18n/messages.js';
import {
  chatDayText,
  chatEndText,
  chatRows,
  type ChatRowsOptions,
  type ChatThreadMessage,
} from './chat-rows.js';

const NOW = new Date(2026, 11, 5, 12, 0).getTime();
const MINUTE = 60 * 1000;
const DAY = 24 * 60 * MINUTE;

/** A message `minutes` before now. */
function message(
  id: number,
  minutes: number,
  extra: Partial<ChatThreadMessage> = {},
): ChatThreadMessage {
  return { id, time: NOW - minutes * MINUTE, author: 'Anna', ...extra };
}

/** Rows as short texts: the place of a message, or the kind of a separator. */
function shape(
  messages: ChatThreadMessage[],
  options: Partial<ChatRowsOptions> = {},
): string[] {
  const rows = chatRows(messages, {
    unreadFrom: null,
    groupWithin: 5,
    ...options,
  });
  return rows.map((row) => (row.kind === 'message' ? row.position : row.kind));
}

describe('chatRows', () => {
  it('should group the messages of an author close in time', () => {
    const messages = [
      message(1, 30),
      message(2, 29),
      message(3, 28),
      message(4, 10),
      message(5, 9, { author: 'Luca' }),
      message(6, 8, { direction: 'outgoing' }),
      message(7, 7, { direction: 'outgoing' }),
    ];
    expect(shape(messages)).toEqual([
      'day',
      'first',
      'middle',
      'last',
      'single',
      'single',
      'first',
      'last',
    ]);
    const [day] = chatRows(messages, { unreadFrom: null, groupWithin: 5 });
    expect(day).toMatchObject({ key: 'day-2026-12-05', day: '2026-12-05' });
  });

  it('should separate the days and the first message not read', () => {
    const messages = [
      message(1, 26 * 60),
      message(2, 25 * 60),
      message(3, 2),
      message(4, 1),
    ];
    expect(shape(messages, { unreadFrom: 4 })).toEqual([
      'day',
      'single',
      'single',
      'day',
      'single',
      'unread',
      'single',
    ]);
  });

  it('should leave out the days on a server', () => {
    const messages = [message(1, 26 * 60), message(2, 2), message(3, 1)];
    expect(shape(messages, { days: false })).toEqual([
      'single',
      'first',
      'last',
    ]);
  });

  it('should keep alone the messages without a time', () => {
    const messages = [message(1, 2), message(2, 1, { time: 'soon' })];
    expect(shape(messages)).toEqual(['day', 'single', 'single']);
  });
});

describe('chatDayText', () => {
  const { en, it: italian } = OHMYUI_TRANSLATIONS;
  const english = (days: number) =>
    chatDayText(NOW - days * DAY, NOW, en.chatThread, 'en');

  it('should write the day, then the weekday, then the date', () => {
    expect(english(0)).toBe('Today');
    expect(english(1)).toBe('Yesterday');
    expect(english(3)).toBe('Wednesday');
    expect(english(6)).toBe('Sunday');
    expect(english(7)).toBe('November 28');
    expect(english(400)).toBe('October 31, 2025');
    expect(english(-1)).toBe('December 6');
  });

  it('should start with a capital letter in Italian too', () => {
    const text = chatDayText(NOW - 3 * DAY, NOW, italian.chatThread, 'it');
    expect(text).toBe('Mercoledì');
  });
});

describe('chatEndText', () => {
  it('should count the messages not seen yet', () => {
    const { chatThread: texts } = OHMYUI_TRANSLATIONS.en;
    expect(chatEndText(0, texts)).toBe('Go to the latest message');
    expect(chatEndText(1, texts)).toBe('Go to the latest messages, 1 new');
    expect(chatEndText(4, texts)).toBe('Go to the latest messages, 4 new');
  });
});
