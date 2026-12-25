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
 * @file code-lines.spec.ts
 * @description Unit tests of the lines of a block of code: the text, the
 * numbers, the highlighted lines and the digits.
 */

import { describe, expect, it } from 'vitest';
import { codeLineDigits, codeLines, codeText } from './code-lines.js';
import { tokenizeCode } from './code-tokens.js';

describe('codeText', () => {
  it('should use one kind of line break and drop the last one', () => {
    expect(codeText('a\r\nb\rc\n')).toBe('a\nb\nc');
    expect(codeText('a\n\n')).toBe('a\n');
    expect(codeText('')).toBe('');
  });
});

describe('codeLines', () => {
  it('should number the lines and highlight some', () => {
    const lines = codeLines(tokenizeCode('let a\n\nb', 'ts'), 9, [10, 11]);
    expect(lines.map(({ number }) => number)).toEqual([9, 10, 11]);
    expect(lines.map(({ highlighted }) => highlighted)).toEqual([
      false,
      true,
      true,
    ]);
    expect(lines[0].tokens).toEqual([
      { type: 'keyword', text: 'let' },
      { type: null, text: ' a' },
    ]);
    expect(lines[1].tokens).toEqual([]);
  });
});

describe('codeLineDigits', () => {
  it('should count the digits of the last number', () => {
    expect(codeLineDigits(1, 9)).toBe(1);
    expect(codeLineDigits(1, 10)).toBe(2);
    expect(codeLineDigits(98, 3)).toBe(3);
    expect(codeLineDigits(5, 0)).toBe(1);
  });
});
