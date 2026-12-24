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
 * @file event-date.spec.ts
 * @description Unit tests of the written date of an event: days, dates with a
 * time, the languages and the texts that are not dates.
 */

import { describe, expect, it } from 'vitest';
import { eventDateText } from './event-date.js';

describe('eventDateText', () => {
  it('should write a day in the language', () => {
    expect(eventDateText('2026-12-01', 'en')).toBe('Dec 1, 2026');
    expect(eventDateText('2026-12-01', 'it')).toBe('1 dic 2026');
  });

  it('should add the time of a date that has one', () => {
    const text = eventDateText('2026-12-02T09:30:00', 'en');
    expect(text).toContain('Dec 2, 2026');
    expect(text).toContain('9:30');
  });

  it('should keep a text that is not a date', () => {
    for (const text of ['', 'Spring 2027', '2026-13-01', '2026-12']) {
      expect(eventDateText(text, 'en')).toBe(text);
    }
  });
});
