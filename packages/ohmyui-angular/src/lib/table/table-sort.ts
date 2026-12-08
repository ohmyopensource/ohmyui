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
 * @file table-sort.ts
 * @description Sort of the rows of TableComponent and DataTableComponent:
 * numbers by value, dates by time, text in the order of the language with
 * the numbers inside it by value, rows without a value at the end.
 */

import type { TableColumn, TableSort } from './table';

/** Collators of the languages, kept between sorts. */
const collators = new Map<string, Intl.Collator>();

/** Collator of a language that compares numbers inside text by value. */
function collator(locale: string): Intl.Collator {
  let result = collators.get(locale);
  if (!result) {
    result = new Intl.Collator(locale, { numeric: true, sensitivity: 'base' });
    collators.set(locale, result);
  }
  return result;
}

/** Value of a column in a row. */
export function cellValue<T extends object>(row: T, key: string): unknown {
  return (row as Record<string, unknown>)[key];
}

/** Whether a value counts as missing for the sort. */
function empty(value: unknown): boolean {
  return value === null || value === undefined || value === '';
}

/**
 * Rows in the order of a sort, as a new array. Without a sort, or with a
 * sort on a column that is not there, the rows keep their order.
 */
export function sortRows<T extends object>(
  rows: readonly T[],
  columns: readonly TableColumn<T>[],
  sort: TableSort | null,
  locale: string,
): T[] {
  const column = sort && columns.find((c) => c.key === sort.key);
  if (!sort || !column) return [...rows];
  const sign = sort.direction === 'asc' ? 1 : -1;
  return [...rows].sort((a, b) => {
    if (column.compare) return column.compare(a, b) * sign;
    const x = cellValue(a, column.key);
    const y = cellValue(b, column.key);
    // Keep the rows without a value at the end in both directions.
    if (empty(x) || empty(y)) return Number(empty(x)) - Number(empty(y));
    if (typeof x === 'number' && typeof y === 'number') return (x - y) * sign;
    if (x instanceof Date && y instanceof Date) {
      return (x.getTime() - y.getTime()) * sign;
    }
    return collator(locale).compare(String(x), String(y)) * sign;
  });
}
