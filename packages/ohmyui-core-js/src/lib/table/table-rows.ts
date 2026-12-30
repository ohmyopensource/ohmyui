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
 * @file table-rows.ts
 * @description Rows of a table: the value and the text of a cell, the next
 * sort of a header and the rows in the order of a sort, with numbers by value,
 * dates by time, text in the order of the language with the numbers inside it
 * by value, and the rows without a value at the end.
 */

import type { OhmyuiLocale } from '../i18n/messages.js';

/** Direction of a sort. */
export type TableSortDirection = 'asc' | 'desc';

/** Column and direction of the sort of the rows. */
export interface TableSort {
  /** Key of the sorted column. */
  key: string;
  /** Direction of the sort. */
  direction: TableSortDirection;
}

/** Fields of the columns of a table that this file reads. */
export interface TableColumnData<T> {
  /** Property of the rows shown in the column. */
  key: string;
  /** Text of a cell from its value. */
  format?: (value: unknown, row: T) => string;
  /** Order of two rows for the sort, as in `Array.prototype.sort`. */
  compare?: (a: T, b: T) => number;
}

/** Collators of the languages, kept between sorts. */
const collators = new Map<OhmyuiLocale, Intl.Collator>();

/** Collator of a language that compares numbers inside text by value. */
function collator(locale: OhmyuiLocale): Intl.Collator {
  let result = collators.get(locale);
  if (!result) {
    result = new Intl.Collator(locale, { numeric: true, sensitivity: 'base' });
    collators.set(locale, result);
  }
  return result;
}

/** Whether a value counts as missing for the sort. */
function isMissing(value: unknown): boolean {
  return value === null || value === undefined || value === '';
}

/**
 * Value of a column in a row.
 *
 * @param row The row.
 * @param key Key of the column.
 */
export function cellValue<T extends object>(row: T, key: string): unknown {
  return (row as Record<string, unknown>)[key];
}

/**
 * Text of a cell: the one of `format`, or else its value, empty when there is
 * none.
 *
 * @param row The row.
 * @param column The column.
 */
export function cellText<T extends object>(
  row: T,
  column: TableColumnData<T>,
): string {
  const value = cellValue(row, column.key);
  if (column.format) return column.format(value, row);
  return value === null || value === undefined ? '' : String(value);
}

/**
 * Sort after the header of a column is used: ascending, then descending, then
 * null, the order in which the rows are given.
 *
 * @param sort Current sort.
 * @param key Key of the column.
 */
export function nextTableSort(
  sort: TableSort | null,
  key: string,
): TableSort | null {
  if (sort?.key !== key) return { key, direction: 'asc' };
  return sort.direction === 'asc' ? { key, direction: 'desc' } : null;
}

/**
 * Rows in the order of a sort, as a new array. Without a sort, or with a sort
 * on a column that is not there, the rows keep their order.
 *
 * @param rows The rows.
 * @param columns Columns of the table.
 * @param sort Column and direction of the sort.
 * @param locale Language of the text.
 */
export function sortRows<T extends object>(
  rows: readonly T[],
  columns: readonly TableColumnData<T>[],
  sort: TableSort | null,
  locale: OhmyuiLocale,
): T[] {
  const column = sort && columns.find(({ key }) => key === sort.key);
  if (!sort || !column) return [...rows];
  const sign = sort.direction === 'asc' ? 1 : -1;
  return [...rows].sort((a, b) => {
    if (column.compare) return column.compare(a, b) * sign;
    const x = cellValue(a, column.key);
    const y = cellValue(b, column.key);
    // Keep the rows without a value at the end in both directions.
    if (isMissing(x) || isMissing(y)) {
      return Number(isMissing(x)) - Number(isMissing(y));
    }
    if (typeof x === 'number' && typeof y === 'number') return (x - y) * sign;
    if (x instanceof Date && y instanceof Date) {
      return (x.getTime() - y.getTime()) * sign;
    }
    return collator(locale).compare(String(x), String(y)) * sign;
  });
}
