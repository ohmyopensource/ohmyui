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
 * @file data-table.ts
 * @description DataTableComponent (`ohmyui-data-table`): a table with a
 * search, select and chip filters above it and pages below it, which
 * filters, sorts and splits the rows by itself.
 */

import {
  AfterContentInit,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  ContentChildren,
  DestroyRef,
  EventEmitter,
  Input,
  OnChanges,
  Output,
  QueryList,
  SimpleChanges,
  inject,
} from '@angular/core';
import { NgClass } from '@angular/common';
import { LucideIconData, LucideInbox, LucideSearchX } from '@lucide/angular';
import { FilterComponent } from '../filter/filter';
import type {
  FilterChipConfig,
  FilterSelectConfig,
  FilterState,
  FilterVariant,
} from '../filter/filter';
import { OhmyuiI18n, interpolate } from '../i18n/i18n';
import type { OhmyuiMessages } from '@ohmyopensource/ohmyui-core-js';
import { normalizeText } from '@ohmyopensource/ohmyui-core-js';
import { PaginationComponent } from '../pagination/pagination';
import type { PaginationSize } from '../pagination/pagination';
import { TableComponent } from '../table/table';
import type {
  TableColumn,
  TableSize,
  TableSort,
  TableVariant,
} from '../table/table';
import { TableCellDirective } from '../table/table-cell';
import { cellValue, sortRows } from '../table/table-sort';

/** Color of the table, of the filters and of the pages. */
export type DataTableVariant = TableVariant;

/** Density of the table and size of the filters and of the pages. */
export type DataTableSize = TableSize;

/** Page shown and number of rows in a page. */
export interface DataTablePage {
  /** Page shown, from 1. */
  page: number;
  /** Rows in a page. */
  pageSize: number;
}

/**
 * Table with its tools, for data that the page already has: a search over
 * the columns, select and chip filters on the properties of the rows (the
 * `key` of each filter), a sort on the headers and pages. The component
 * filters, sorts and splits the rows itself and emits each change; cell
 * templates (`ohmyuiTableCell`) and empty actions
 * (`ohmyuiTableEmptyActions`) go inside it as in `ohmyui-table`. When the
 * filters leave no rows, the empty state says so.
 */
@Component({
  selector: 'ohmyui-data-table',
  standalone: true,
  imports: [NgClass, FilterComponent, TableComponent, PaginationComponent],
  templateUrl: './data-table.html',
  styleUrl: './data-table.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DataTableComponent<T extends object = Record<string, unknown>>
  implements OnChanges, AfterContentInit
{
  private readonly i18n = inject(OhmyuiI18n);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly destroyRef = inject(DestroyRef);
  private filters: FilterState = { search: '', selects: {}, chips: {} };

  /** Columns, in order. */
  @Input() columns: TableColumn<T>[] = [];
  /** All the rows. */
  @Input() rows: T[] = [];
  /** Property, or function, that gives the key of a row. */
  @Input() rowKey: string | ((row: T) => unknown) = 'id';
  /** Key of the column that names each row for the checkboxes. */
  @Input() rowLabel = '';
  /** Title shown above the filters, which names the table. */
  @Input() caption = '';
  /** Name of the table for screen readers, when there is no caption. */
  @Input() ariaLabel = '';
  /** Whether there is a search field. */
  @Input() searchable = true;
  /** Placeholder of the search field. */
  @Input() searchPlaceholder = '';
  /** Keys of the columns searched; all the columns by default. */
  @Input() searchKeys: string[] = [];
  /** Select filters, by property of the rows. */
  @Input() selects: FilterSelectConfig[] = [];
  /** Chip filters, by property of the rows. */
  @Input() chips: FilterChipConfig[] = [];
  /** Column and direction of the sort. */
  @Input() sort: TableSort | null = null;
  /** Rows in a page. */
  @Input() pageSize = 10;
  /** Choices of rows in a page. */
  @Input() pageSizeOptions: number[] = [10, 25, 50, 100];
  /** Whether each row has a checkbox. */
  @Input() selectable = false;
  /** Keys of the selected rows. */
  @Input() selection: unknown[] = [];
  /** Whether the rows are loading. */
  @Input() loading = false;
  /** Rows that shimmer while loading. */
  @Input() loadingRows = 5;
  /** Title of the empty state when there are no rows at all. */
  @Input() emptyTitle = '';
  /** Text of the empty state when there are no rows at all. */
  @Input() emptyDescription = '';
  /** Icon of the empty state when there are no rows at all. */
  @Input() emptyIcon: LucideIconData | null = LucideInbox.icon;
  /** Color of the table, of the filters and of the pages. */
  @Input() variant: DataTableVariant = 'primary';
  /** Density of the table and size of the filters and of the pages. */
  @Input() size: DataTableSize = 'md';
  /** Whether every other row has a darker background. */
  @Input() striped = false;
  /** CSS height after which the rows scroll under the headers. */
  @Input() maxHeight = '';
  /** Width in pixels below which rows become cards; 0 never. */
  @Input() stackBelow = 640;

  /** Emitted with the state of the filters when they change. */
  @Output() filterChange = new EventEmitter<FilterState>();
  /** Emitted with the new sort, or `null` when the sort is removed. */
  @Output() sortChange = new EventEmitter<TableSort | null>();
  /** Emitted with the page and the rows in a page when they change. */
  @Output() pageChange = new EventEmitter<DataTablePage>();
  /** Emitted with the keys of the selected rows. */
  @Output() selectionChange = new EventEmitter<unknown[]>();

  @ContentChildren(TableCellDirective)
  private projectedCells?: QueryList<TableCellDirective>;

  /** Templates of the cells, passed to the table. */
  cells: TableCellDirective[] = [];
  /** Rows that pass the filters, in the order of the sort. */
  filtered: T[] = [];
  /** Rows of the page shown. */
  pageRows: T[] = [];
  /** Page shown, from 1. */
  page = 1;
  /** Rows in a page, as chosen. */
  currentPageSize = 10;
  /** Sort in use. */
  currentSort: TableSort | null = null;
  /** Message read by screen readers after the filters change. */
  status = '';

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['sort']) this.currentSort = this.sort;
    if (changes['pageSize']) {
      this.currentPageSize = Math.max(Math.floor(this.pageSize), 1);
      this.page = 1;
    }
    this.update();
  }

  ngAfterContentInit(): void {
    const collect = () => (this.cells = this.projectedCells?.toArray() ?? []);
    collect();
    const subscription = this.projectedCells?.changes.subscribe(() => {
      collect();
      this.cdr.markForCheck();
    });
    this.destroyRef.onDestroy(() => subscription?.unsubscribe());
  }

  /** Texts of the component in the current language. */
  get messages(): OhmyuiMessages['dataTable'] {
    return this.i18n.messages().dataTable;
  }

  /** Whether the filters are shown. */
  get hasFilters(): boolean {
    return this.searchable || this.selects.length > 0 || this.chips.length > 0;
  }

  /** Whether the filters left no rows out of some. */
  get noResults(): boolean {
    return this.rows.length > 0 && this.filtered.length === 0;
  }

  /** Name of the table in the names of the filters and of the pages. */
  private get name(): string {
    return this.caption || this.ariaLabel || this.i18n.messages().table.label;
  }

  /** Name of the filters. */
  get filterLabel(): string {
    return interpolate(this.messages.filterLabel, { name: this.name });
  }

  /** Name of the pages. */
  get pagesLabel(): string {
    return interpolate(this.messages.pagesLabel, { name: this.name });
  }

  /** Color of the filters and of the pages, which have no neutral. */
  get toolVariant(): FilterVariant {
    return this.variant === 'neutral' ? 'primary' : this.variant;
  }

  /** Size of the pages. */
  get paginationSize(): PaginationSize {
    return this.size;
  }

  /** Icon of the empty state. */
  get shownEmptyIcon(): LucideIconData | null {
    return this.noResults ? LucideSearchX.icon : this.emptyIcon;
  }

  /** Title of the empty state. */
  get shownEmptyTitle(): string {
    return this.noResults ? this.messages.noResultsTitle : this.emptyTitle;
  }

  /** Text of the empty state. */
  get shownEmptyDescription(): string {
    return this.noResults
      ? this.messages.noResultsDescription
      : this.emptyDescription;
  }

  /** Applies new filters and goes back to the first page. */
  onFilter(state: FilterState): void {
    this.filters = state;
    this.page = 1;
    this.update();
    const count = this.filtered.length;
    this.status =
      count === 1
        ? this.messages.resultsOne
        : interpolate(this.messages.results, { count });
    this.filterChange.emit(state);
  }

  /** Sorts the rows. */
  onSort(sort: TableSort | null): void {
    this.currentSort = sort;
    this.update();
    this.sortChange.emit(sort);
  }

  /** Shows a page. */
  onPage(page: number): void {
    this.page = page;
    this.update();
    this.pageChange.emit({ page, pageSize: this.currentPageSize });
  }

  /** Changes the rows in a page; the pages then go back to the first. */
  onPageSize(pageSize: number): void {
    this.currentPageSize = pageSize;
    this.update();
  }

  /** Keeps and emits a new selection. */
  onSelection(keys: unknown[]): void {
    this.selection = keys;
    this.selectionChange.emit(keys);
  }

  /** Filters, sorts and splits the rows. */
  private update(): void {
    const matching = this.rows.filter((row) => this.matches(row));
    this.filtered = sortRows(
      matching,
      this.columns,
      this.currentSort,
      this.i18n.locale(),
    );
    const pages = Math.max(
      Math.ceil(this.filtered.length / this.currentPageSize),
      1,
    );
    this.page = Math.min(Math.max(this.page, 1), pages);
    const start = (this.page - 1) * this.currentPageSize;
    this.pageRows = this.filtered.slice(start, start + this.currentPageSize);
    this.cdr.markForCheck();
  }

  /** Whether a row passes the search and the filters. */
  private matches(row: T): boolean {
    const { search, selects, chips } = this.filters;
    for (const [key, value] of Object.entries(selects)) {
      if (value !== null && String(cellValue(row, key)) !== String(value)) {
        return false;
      }
    }
    for (const [key, values] of Object.entries(chips)) {
      const value = String(cellValue(row, key));
      if (values.length > 0 && !values.some((v) => String(v) === value)) {
        return false;
      }
    }
    if (!search) return true;
    const term = normalizeText(search);
    const keys = this.searchKeys.length
      ? this.searchKeys
      : this.columns.map((c) => c.key);
    return keys.some((key) => {
      const column = this.columns.find((c) => c.key === key);
      const value = cellValue(row, key);
      const text = column?.format
        ? column.format(value, row)
        : value === null || value === undefined
          ? ''
          : String(value);
      return normalizeText(text).includes(term);
    });
  }
}
