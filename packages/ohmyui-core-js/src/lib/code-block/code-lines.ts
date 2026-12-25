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
 * @file code-lines.ts
 * @description Lines of a block of code: the text as it is shown and copied,
 * the lines with their number, their highlight and their tokens, and the space
 * that the numbers take.
 */

import type { CodeToken } from './code-tokens.js';

/** A line of a block of code. */
export interface CodeLine {
  /** Number of the line. */
  number: number;
  /** Whether the line is highlighted. */
  highlighted: boolean;
  /** Pieces of the line. */
  tokens: CodeToken[];
}

/**
 * Text of a block of code, with `\n` line breaks and without the last one.
 *
 * @param code Code as it is given.
 */
export function codeText(code: string): string {
  return code.replace(/\r\n?/g, '\n').replace(/\n$/, '');
}

/**
 * Lines of a block of code with their numbers.
 *
 * @param tokens Tokens of each line, from `tokenizeCode()`.
 * @param startLine Number of the first line.
 * @param highlight Numbers of the highlighted lines, counted from `startLine`.
 */
export function codeLines(
  tokens: readonly CodeToken[][],
  startLine: number,
  highlight: readonly number[],
): CodeLine[] {
  return tokens.map((line, index) => {
    const number = startLine + index;
    return { number, highlighted: highlight.includes(number), tokens: line };
  });
}

/**
 * Number of digits of the last line number.
 *
 * @param startLine Number of the first line.
 * @param count Number of lines.
 */
export function codeLineDigits(startLine: number, count: number): number {
  return String(startLine + Math.max(count - 1, 0)).length;
}
