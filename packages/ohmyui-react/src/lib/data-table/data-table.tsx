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
 * @file data-table.tsx
 * @description DataTable (`ohmyui-data-table`): a table with a search, select
 * and chip filters above it and pages below it, which filters, sorts and
 * splits the rows by itself. It renders the same HTML as DataTableComponent of
 * the Angular library.
 */

'use client';

import { createElement, useMemo, useRef, useState, type Ref } from 'react';
import { Inbox, SearchX } from 'lucide-react';
import {
  clampPage,
  filterRows,
  interpolate,
  pageCount,
  sortRows,
} from '@ohmyopensource/ohmyui-core-js';
import { useFieldValue } from '../field/field.js';
import {
  OhmyuiFilter,
  type OhmyuiFilterChipConfig,
  type OhmyuiFilterSelectConfig,
  type OhmyuiFilterState,
} from '../filter/filter.js';
import { useOhmyuiI18n } from '../i18n/i18n.js';
import { OhmyuiPagination } from '../pagination/pagination.js';
import {
  OhmyuiTable,
  type OhmyuiTableProps,
  type OhmyuiTableSize,
  type OhmyuiTableSort,
  type OhmyuiTableVariant,
} from '../table/table.js';

/** Color of the table, of the filters and of the pages. */
export type OhmyuiDataTableVariant = OhmyuiTableVariant;
/** Density of the table and size of the filters and of the pages. */
export type OhmyuiDataTableSize = OhmyuiTableSize;

/** Page shown and number of rows in a page. */
export interface OhmyuiDataTablePage {
  /** Page shown, from 1. */
  page: number;
  /** Rows in a page. */
  pageSize: number;
}

/** Props of DataTable: the ones of Table, with the filters and the pages. */
export interface OhmyuiDataTableProps<
  T extends object = Record<string, unknown>,
> extends Omit<OhmyuiTableProps<T>, 'manualSort' | 'ref'> {
  /** Whether there is a search field. */
  searchable?: boolean;
  /** Placeholder of the search field. "Search…" when empty. */
  searchPlaceholder?: string;
  /** Keys of the columns searched; all the columns by default. */
  searchKeys?: readonly string[];
  /** Select filters, by property of the rows. */
  selects?: OhmyuiFilterSelectConfig[];
  /** Chip filters, by property of the rows. */
  chips?: OhmyuiFilterChipConfig[];
  /**
   * Rows in a page, set by the application together with `onPageChange`. Leave
   * it out to let the table keep the number.
   */
  pageSize?: number;
  /** Rows in a page at the start when `pageSize` is left out. */
  defaultPageSize?: number;
  /** Choices of rows in a page. */
  pageSizeOptions?: number[];
  /** Called with the state of the filters when they change. */
  onFilterChange?: (state: OhmyuiFilterState) => void;
  /** Called with the page and the rows in a page when the user changes them. */
  onPageChange?: (page: OhmyuiDataTablePage) => void;
  /** Element around the filters, the table and the pages. */
  ref?: Ref<HTMLDivElement>;
}

/** Props of the empty state of the table. */
type EmptyProps = Pick<
  OhmyuiTableProps,
  'emptyIcon' | 'emptyTitle' | 'emptyDescription' | 'emptyActions'
>;

/** Filters that let every row pass. */
const NO_FILTERS: OhmyuiFilterState = { search: '', selects: {}, chips: {} };
/** Every column is searched, the same list at every render. */
const EVERY_COLUMN: readonly string[] = [];

/**
 * Table with its tools, for data that the page already has: a search over the
 * columns, select and chip filters on the properties of the rows (the `key` of
 * each filter), a sort on the headers and pages. The component filters, sorts
 * and splits the rows itself and calls a function at each change; the columns,
 * with the cells of `render`, the selection and the empty state are the ones of
 * Table. When the filters leave no rows, the empty state says so.
 */
export function OhmyuiDataTable<T extends object = Record<string, unknown>>({
  columns = [],
  rows = [],
  caption = '',
  ariaLabel = '',
  searchable = true,
  searchPlaceholder = '',
  searchKeys = EVERY_COLUMN,
  selects = [],
  chips = [],
  sort,
  defaultSort = null,
  pageSize,
  defaultPageSize = 10,
  pageSizeOptions = [10, 25, 50, 100],
  loading = false,
  emptyTitle = '',
  emptyDescription = '',
  emptyIcon = <Inbox />,
  emptyActions,
  variant = 'primary',
  size = 'md',
  onFilterChange,
  onSortChange,
  onPageChange,
  ref,
  ...table
}: OhmyuiDataTableProps<T>) {
  const { locale, messages } = useOhmyuiI18n();
  const texts = messages.dataTable;
  const [currentSort, setOwnSort] = useFieldValue(sort, defaultSort);
  const [chosenSize, setOwnSize] = useFieldValue(pageSize, defaultPageSize);
  const [page, setPage] = useState(1);
  // Filters set by the user, or null before the first change.
  const [filters, setFilters] = useState<OhmyuiFilterState | null>(null);
  // Rows in a page just chosen by the user, until the pages go to the first.
  const newSize = useRef<number | null>(null);

  // Go back to the first page when the number of rows in a page changes.
  const rowsInPage = Math.max(Math.floor(chosenSize), 1);
  const [lastRowsInPage, setLastRowsInPage] = useState(rowsInPage);
  if (rowsInPage !== lastRowsInPage) {
    setLastRowsInPage(rowsInPage);
    setPage(1);
  }

  const filtered = useMemo(
    () =>
      sortRows(
        filterRows(rows, columns, filters ?? NO_FILTERS, searchKeys),
        columns,
        currentSort,
        locale,
      ),
    [rows, columns, filters, searchKeys, currentSort, locale],
  );
  const count = filtered.length;
  const currentPage = clampPage(page, pageCount(count, rowsInPage));
  const start = (currentPage - 1) * rowsInPage;
  const noResults = rows.length > 0 && count === 0;

  /** Applies new filters and goes back to the first page. */
  function handleFilterChange(state: OhmyuiFilterState): void {
    setFilters(state);
    setPage(1);
    onFilterChange?.(state);
  }

  /** Sorts the rows. */
  function handleSortChange(next: OhmyuiTableSort | null): void {
    setOwnSort(next);
    onSortChange?.(next);
  }

  /**
   * Keeps the rows in a page chosen by the user. The pages then go to the first
   * one, and the application hears of both changes together.
   */
  function handlePageSizeChange(next: number): void {
    newSize.current = next;
    setOwnSize(next);
  }

  /** Shows a page. */
  function handlePageChange(next: number): void {
    setPage(next);
    onPageChange?.({ page: next, pageSize: newSize.current ?? rowsInPage });
    newSize.current = null;
  }

  // Message for screen readers after the filters change.
  let status = '';
  if (filters) {
    status =
      count === 1 ? texts.resultsOne : interpolate(texts.results, { count });
  }

  // Without results the empty state of the table says so, without actions.
  const empty: EmptyProps = noResults
    ? {
        emptyIcon: <SearchX />,
        emptyTitle: texts.noResultsTitle,
        emptyDescription: texts.noResultsDescription,
      }
    : { emptyIcon, emptyTitle, emptyDescription, emptyActions };

  // The filters and the pages are named after the table and have no neutral.
  const name = caption || ariaLabel || messages.table.label;
  const toolVariant = variant === 'neutral' ? 'primary' : variant;

  return createElement(
    'ohmyui-data-table',
    null,
    <div ref={ref} className={`ohmyui-data-table ohmyui-data-table--${size}`}>
      {caption ? <p className="ohmyui-data-table__caption">{caption}</p> : null}
      {searchable || selects.length > 0 || chips.length > 0 ? (
        <OhmyuiFilter
          live
          searchable={searchable}
          searchPlaceholder={searchPlaceholder}
          selects={selects}
          chips={chips}
          variant={toolVariant}
          size={size}
          ariaLabel={interpolate(texts.filterLabel, { name })}
          onFilterChange={handleFilterChange}
        />
      ) : null}
      <OhmyuiTable
        {...table}
        {...empty}
        columns={columns}
        rows={filtered.slice(start, start + rowsInPage)}
        ariaLabel={caption || ariaLabel}
        sort={currentSort}
        manualSort
        loading={loading}
        variant={variant}
        size={size}
        onSortChange={handleSortChange}
      />
      {count > 0 && !loading ? (
        <OhmyuiPagination
          totalItems={count}
          pageSize={rowsInPage}
          currentPage={currentPage}
          pageSizeOptions={pageSizeOptions}
          variant={toolVariant}
          size={size}
          ariaLabel={interpolate(texts.pagesLabel, { name })}
          onPageChange={handlePageChange}
          onPageSizeChange={handlePageSizeChange}
        />
      ) : null}
      <span className="ohmyui-data-table__status" role="status">
        {status}
      </span>
    </div>,
  );
}
