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
 * @file description-pairs.ts
 * @description Pairs of a description list: the values of a pair, and the
 * columns of a grid, with those that fit the width and the pairs of the first
 * row.
 */

/** Value of a pair: a text, a number, several of them, or nothing. */
export type DescriptionValue =
  string | number | readonly (string | number)[] | null | undefined;

/** Width of a column of a grid, in em, below which it loses a column. */
const COLUMN_MIN_EM = 12;

/**
 * Values of a pair, none when it has no value.
 *
 * @param value Value of the pair.
 */
export function descriptionValues(
  value: DescriptionValue,
): (string | number)[] {
  const values: readonly DescriptionValue[] = Array.isArray(value)
    ? value
    : [value];
  return values.filter(
    (item): item is string | number =>
      item !== null && item !== undefined && item !== '',
  );
}

/**
 * Columns of a grid as a whole number from 1 to 6.
 *
 * @param columns Columns set by the application.
 */
export function clampDescriptionColumns(columns: number): number {
  return Math.min(Math.max(Math.round(columns) || 1, 1), 6);
}

/**
 * Columns that a pair takes in a grid, 1 or more.
 *
 * @param span Columns set by the application.
 */
export function descriptionSpan(span: number | undefined): number {
  return Math.max(Math.round(span ?? 1) || 1, 1);
}

/**
 * Columns of at least 12em that fit a width, at least 1.
 *
 * @param width Width of the grid in pixels.
 * @param gap Space between two columns in pixels.
 * @param fontSize Size of the text in pixels.
 */
export function fittingDescriptionColumns(
  width: number,
  gap: number,
  fontSize: number,
): number {
  const column = COLUMN_MIN_EM * fontSize;
  return Math.max(Math.floor((width + gap) / (column + gap)), 1);
}

/**
 * Number of pairs in the first row of a grid, which has no line above it.
 *
 * @param spans Columns that each pair takes, in order.
 * @param columns Columns of the grid.
 */
export function firstDescriptionRow(
  spans: readonly number[],
  columns: number,
): number {
  let used = 0;
  let count = 0;
  for (const span of spans) {
    used += Math.min(span, columns);
    if (used > columns) break;
    count++;
  }
  return count;
}
