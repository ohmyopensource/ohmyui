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
 * @file conversation-text.spec.ts
 * @description Unit tests of the texts of a conversation in a list of chats:
 * the time of the last message and the number of the unread messages.
 */

import { describe, expect, it } from 'vitest';
import { OHMYUI_TRANSLATIONS } from '../i18n/messages.js';
import { conversationTime, unreadText } from './conversation-text.js';

const { conversationItem: texts } = OHMYUI_TRANSLATIONS.en;

describe('conversationTime', () => {
  const now = new Date(2026, 11, 5, 15, 0);
  /** Text of a time of some days ago. */
  const text = (daysAgo: number, hour = 15) =>
    conversationTime(
      new Date(2026, 11, 5 - daysAgo, hour).getTime(),
      now.getTime(),
      texts,
      'en',
    );

  it('should be shorter as it gets older', () => {
    expect(text(0, 13)).toMatch(/^1:00\s?PM$/);
    expect(text(1, 23)).toBe('Yesterday');
    expect(text(2, 1)).toBe('Thu');
    expect(text(6, 1)).toBe('Sun');
    expect(text(7, 23)).toBe('Nov 28');
    expect(text(400)).toBe('Oct 31, 2025');
  });

  it('should write the hour of a time to come', () => {
    expect(text(0, 18)).toMatch(/^6:00\s?PM$/);
  });
});

describe('unreadText', () => {
  it('should count the unread messages', () => {
    expect(unreadText(0, texts)).toBe('');
    expect(unreadText(1, texts)).toBe('1 unread message');
    expect(unreadText(12, texts)).toBe('12 unread messages');
  });
});
