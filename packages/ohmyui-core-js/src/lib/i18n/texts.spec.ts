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
 * @file texts.spec.ts
 * @description Unit tests of the text helpers: the merge of the replaced
 * texts and the placeholders filled with their values.
 */

import { describe, it, expect } from 'vitest';
import { OHMYUI_TRANSLATIONS } from './messages.js';
import { interpolate, mergeMessages } from './texts.js';

describe('mergeMessages', () => {
  it('should return the default texts without replaced texts', () => {
    expect(mergeMessages(OHMYUI_TRANSLATIONS.en, undefined)).toBe(
      OHMYUI_TRANSLATIONS.en,
    );
  });

  it('should replace only the given texts', () => {
    const merged = mergeMessages(OHMYUI_TRANSLATIONS.it, {
      pagination: { rows: 'Elementi' },
    });
    expect(merged.pagination.rows).toBe('Elementi');
    expect(merged.pagination.goTo).toBe('Vai a');
    expect(merged.badge).toEqual(OHMYUI_TRANSLATIONS.it.badge);
  });

  it('should not change the default texts', () => {
    mergeMessages(OHMYUI_TRANSLATIONS.en, { pagination: { rows: 'Items' } });
    expect(OHMYUI_TRANSLATIONS.en.pagination.rows).toBe('Rows');
  });
});

describe('interpolate', () => {
  it('should replace the placeholders with their values', () => {
    expect(interpolate('Page {page} of {total}', { page: 2, total: 9 })).toBe(
      'Page 2 of 9',
    );
  });

  it('should keep the placeholders without a value', () => {
    expect(interpolate('Remove {label}', {})).toBe('Remove {label}');
  });
});
