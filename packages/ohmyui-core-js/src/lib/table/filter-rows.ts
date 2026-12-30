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
 * @file filter-rows.ts
 * @description Rows of a table that pass its filters: the values chosen in the
 * select and chip filters, and a search over the text of the columns without
 * case and accents.
 */

import { normalizeText } from '../listbox/listbox.js';
import { cellText, cellValue, type TableColumnData } from './table-rows.js';

/** Search and filters of a table; each filter has the key of a property. */
export interface TableFilters {
  /** Text to search. */
  search: string;
  /** Value of each select filter, or `null` for any value. */
  selects: Readonly<Record<string, unknown>>;
  /** Values of each group of chips; none for any value. */
  chips: Readonly<Record<string, readonly unknown[]>>;
}

/**
 * Rows that pass the search and every filter, in their order. The filters
 * compare the values as text, so that `1` and `'1'` are the same.
 *
 * @param rows The rows.
 * @param columns Columns of the table.
 * @param filters Search and filters.
 * @param searchKeys Keys of the columns searched; all of them when empty.
 */
export function filterRows<T extends object>(
  rows: readonly T[],
  columns: readonly TableColumnData<T>[],
  filters: TableFilters,
  searchKeys: readonly string[] = [],
): T[] {
  const chosen: [string, string[]][] = [];
  for (const [key, value] of Object.entries(filters.selects)) {
    if (value !== null) chosen.push([key, [String(value)]]);
  }
  for (const [key, values] of Object.entries(filters.chips)) {
    if (values.length > 0) chosen.push([key, values.map(String)]);
  }
  const term = normalizeText(filters.search);
  const searched = searchKeys.length
    ? searchKeys.map((key) => columns.find((c) => c.key === key) ?? { key })
    : columns;
  return rows.filter(
    (row) =>
      chosen.every(([key, values]) =>
        values.includes(String(cellValue(row, key))),
      ) &&
      (!term ||
        searched.some((column) =>
          normalizeText(cellText(row, column)).includes(term),
        )),
  );
}
