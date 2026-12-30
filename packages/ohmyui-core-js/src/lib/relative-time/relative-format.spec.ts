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
 * @file relative-format.spec.ts
 * @description Unit tests of the times written by the components: reading an
 * instant, and the time passed or left, or the date after the threshold.
 */

import { describe, expect, it } from 'vitest';
import {
  parseTime,
  relativeText,
  type RelativeTextOptions,
} from './relative-format.js';

const NOW = Date.parse('2026-12-05T12:00:00Z');
const MINUTE = 60 * 1000;
const DAY = 24 * 60 * MINUTE;

describe('parseTime', () => {
  it('should read texts, milliseconds and dates', () => {
    expect(parseTime('2026-12-05T12:00:00Z')).toBe(NOW);
    expect(parseTime(NOW)).toBe(NOW);
    expect(parseTime(new Date(NOW))).toBe(NOW);
  });

  it('should give null for what is not an instant', () => {
    expect(parseTime('yesterday')).toBeNull();
    expect(parseTime(' ')).toBeNull();
    expect(parseTime(null)).toBeNull();
    expect(parseTime(new Date(NaN))).toBeNull();
    // Dates end 100 million days after 1970.
    expect(parseTime(1e20)).toBeNull();
  });
});

describe('relativeText', () => {
  /** Text of an instant at `offset` milliseconds from now. */
  const text = (offset: number, options: Partial<RelativeTextOptions> = {}) =>
    relativeText(NOW + offset, NOW, {
      locale: 'en',
      format: 'long',
      threshold: 30,
      ...options,
    });

  it('should write the time passed or left', () => {
    expect(text(-20 * 1000)).toBe('now');
    expect(text(-5 * MINUTE)).toBe('5 minutes ago');
    expect(text(2 * DAY)).toBe('in 2 days');
    expect(text(-5 * MINUTE, { locale: 'it' })).toBe('5 minuti fa');
    expect(text(-5 * MINUTE, { format: 'short' })).toBe('5 min. ago');
  });

  it('should write the date after the threshold', () => {
    expect(text(-40 * DAY)).toBe('Oct 26');
    expect(text(-400 * DAY)).toBe('Oct 31, 2025');
    expect(text(-3 * DAY, { threshold: 2 })).toBe('Dec 2');
    expect(text(-40 * DAY, { threshold: null })).toBe('1 month ago');
  });
});
