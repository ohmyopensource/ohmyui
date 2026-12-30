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
 * @file filter-rows.spec.ts
 * @description Unit tests of the rows of a table that pass its filters: the
 * select and chip filters, the search without case and accents and the columns
 * searched.
 */

import { describe, expect, it } from 'vitest';
import { filterRows, type TableFilters } from './filter-rows.js';
import type { TableColumnData } from './table-rows.js';

interface Book {
  id: number;
  title: string;
  author: string;
  year: number;
}

const books: Book[] = [
  { id: 1, title: 'Perché leggere', author: 'Calvino', year: 1991 },
  { id: 2, title: 'Il nome della rosa', author: 'Eco', year: 1980 },
  { id: 3, title: 'Le città invisibili', author: 'Calvino', year: 1972 },
];
const columns: TableColumnData<Book>[] = [
  { key: 'title' },
  { key: 'year', format: (value) => `Year ${String(value)}` },
];

/** Ids of the books that pass the filters. */
const ids = (filters: Partial<TableFilters>, searchKeys?: string[]) =>
  filterRows(
    books,
    columns,
    { search: '', selects: {}, chips: {}, ...filters },
    searchKeys,
  ).map(({ id }) => id);

describe('filterRows', () => {
  it('should keep every row without filters', () => {
    expect(ids({})).toEqual([1, 2, 3]);
    expect(ids({ selects: { author: null }, chips: { year: [] } })).toEqual([
      1, 2, 3,
    ]);
  });

  it('should keep the rows with the chosen values', () => {
    expect(ids({ selects: { author: 'Calvino' } })).toEqual([1, 3]);
    expect(ids({ selects: { year: '1980' } })).toEqual([2]);
    expect(ids({ chips: { year: [1980, 1972] } })).toEqual([2, 3]);
    expect(
      ids({ selects: { author: 'Calvino' }, chips: { year: [1980, 1972] } }),
    ).toEqual([3]);
  });

  it('should search the text of the columns without case and accents', () => {
    expect(ids({ search: 'PERCHE' })).toEqual([1]);
    expect(ids({ search: 'citta' })).toEqual([3]);
    expect(ids({ search: 'year 19' })).toEqual([1, 2, 3]);
    expect(ids({ search: 'calvino' })).toEqual([]);
  });

  it('should search only the given columns, also when they are not shown', () => {
    expect(ids({ search: 'calvino' }, ['author'])).toEqual([1, 3]);
    expect(ids({ search: 'year' }, ['title'])).toEqual([]);
    expect(ids({ search: 'year 1980' }, ['year'])).toEqual([2]);
  });
});
