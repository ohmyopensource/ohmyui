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
 * @file typing-text.spec.ts
 * @description Unit tests of the text that says who is writing.
 */

import { describe, expect, it } from 'vitest';
import { OHMYUI_TRANSLATIONS } from '../i18n/messages.js';
import { typingText } from './typing-text.js';

describe('typingText', () => {
  const { typingIndicator: texts } = OHMYUI_TRANSLATIONS.en;

  it('should name one or two people and count the others', () => {
    expect(typingText(['Luca'], texts)).toBe('Luca is typing');
    expect(typingText(['Luca', ' Anna '], texts)).toBe(
      'Luca and Anna are typing',
    );
    expect(typingText(['Luca', 'Anna', 'Marco'], texts)).toBe(
      '3 people are typing',
    );
  });

  it('should name nobody without names', () => {
    expect(typingText([], texts)).toBe('Someone is typing');
    expect(typingText(['', ' '], texts)).toBe('Someone is typing');
  });
});
