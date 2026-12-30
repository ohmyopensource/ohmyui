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
 * @file initials.spec.ts
 * @description Unit tests of the initials of a name: one word, several words,
 * extra spaces, no name and characters of two code units.
 */

import { describe, expect, it } from 'vitest';
import { initialsOf } from './initials.js';

describe('initialsOf', () => {
  it('should take the first letters of the first and last word', () => {
    expect(initialsOf('  Ada   King Lovelace ')).toBe('AL');
  });

  it('should take one letter from a single word', () => {
    expect(initialsOf('ada')).toBe('A');
  });

  it('should be empty without a name', () => {
    expect(initialsOf('')).toBe('');
    expect(initialsOf('   ')).toBe('');
  });

  it('should not split a character of two code units', () => {
    const emoji = String.fromCodePoint(0x1f680);
    expect(initialsOf(`${emoji}Rocket Team`)).toBe(`${emoji}T`);
  });
});
