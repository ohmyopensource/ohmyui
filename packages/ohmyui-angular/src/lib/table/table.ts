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
 * @file table.ts
 * @description TableComponent (`ohmyui-table`): a native table in a frame
 * like a card, with columns that sort, rows that can be selected, cells with
 * templates, rows that shimmer while loading, an empty state and rows as
 * cards in a narrow space, in eight colors and three densities.
 */

import {
  AfterContentInit,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  ContentChildren,
  DestroyRef,
  ElementRef,
  EventEmitter,
  Injector,
  Input,
  OnChanges,
  Output,
  QueryList,
  SimpleChanges,
  TemplateRef,
  ViewChild,
  afterNextRender,
  inject,
} from '@angular/core';
import { NgClass, NgTemplateOutlet } from '@angular/common';
import {
  LucideArrowDown,
  LucideArrowUp,
  LucideArrowUpDown,
  LucideDynamicIcon,
  LucideIconData,
  LucideInbox,
} from '@lucide/angular';
import { CheckboxComponent } from '../checkbox/checkbox';
import { EmptyStateComponent } from '../empty-state/empty-state';
import { OhmyuiI18n, interpolate } from '../i18n/i18n';
import type { OhmyuiMessages } from '@ohmyopensource/ohmyui-core-js';
import { TableCellDirective } from './table-cell';
import type { TableCellContext } from './table-cell';
import { cellValue, sortRows } from './table-sort';

/** Color of the selected rows, of the sort icons and of the focus. */
export type TableVariant =
  | 'primary'
  | 'secondary'
  | 'tertiary'
  | 'success'
  | 'warning'
  | 'error'
  | 'info'
  | 'neutral';

/** Density of the cells and size of the text. */
export type TableSize = 'sm' | 'md' | 'lg';

/** Alignment of the cells of a column. */
export type TableAlign = 'start' | 'center' | 'end';

/** Direction of a sort. */
export type TableSortDirection = 'asc' | 'desc';

/** Column and direction of the sort of the rows. */
export interface TableSort {
  /** Key of the sorted column. */
  key: string;
  /** Direction of the sort. */
  direction: TableSortDirection;
}

/** Column of a table. */
export interface TableColumn<T = Record<string, unknown>> {
  /** Property of the rows shown in the column, and id of the column. */
  key: string;
  /** Text of the header. */
  label: string;
  /** Whether the header sorts the rows. */
  sortable?: boolean;
  /** Alignment of the cells; `end` for numbers. */
  align?: TableAlign;
  /** CSS width of the column. */
  width?: string;
  /** Whether the header is read by screen readers only. */
  labelHidden?: boolean;
  /** Text of a cell from its value. */
  format?: (value: unknown, row: T) => string;
  /** Order of two rows for the sort, as in `Array.prototype.sort`. */
  compare?: (a: T, b: T) => number;
}

let nextTableId = 0;

/**
 * Table of rows and columns. Underneath it is a native `table`, so screen
 * readers read rows, columns and headers; around it, a frame like a card.
 * Sortable headers are buttons that sort the rows (or only emit
 * `sortChange` with `manualSort`); `selectable` adds a checkbox to each row
 * and one to select them all. Cells show the value of the column, the text
 * of `format` or a template marked with `ohmyuiTableCell`. While `loading`
 * the rows shimmer; without rows an empty state takes their place, with the
 * actions projected with `ohmyuiTableEmptyActions`. Below `stackBelow`
 * pixels of width each row becomes a card with the labels of its values.
 */
@Component({
  selector: 'ohmyui-table',
  standalone: true,
  imports: [
    NgClass,
    NgTemplateOutlet,
    LucideDynamicIcon,
    CheckboxComponent,
    EmptyStateComponent,
  ],
  templateUrl: './table.html',
  styleUrl: './table.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TableComponent<T extends object = Record<string, unknown>>
  implements OnChanges, AfterContentInit
{
  private readonly i18n = inject(OhmyuiI18n);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly host: ElementRef<HTMLElement> = inject(ElementRef);
  private readonly injector = inject(Injector);
  private readonly destroyRef = inject(DestroyRef);
  private templates = new Map<string, TemplateRef<TableCellContext>>();

  /** Columns, in order. */
  @Input() columns: TableColumn<T>[] = [];
  /** Rows. */
  @Input() rows: T[] = [];
  /** Property, or function, that gives the key of a row. */
  @Input() rowKey: string | ((row: T) => unknown) = 'id';
  /**
   * Key of the column that names each row for the checkboxes ("Select
   * Ada"); the first column by default.
   */
  @Input() rowLabel = '';
  /** Title shown above the table, which names it. */
  @Input() caption = '';
  /** Name of the table for screen readers, when there is no caption. */
  @Input() ariaLabel = '';
  /** Column and direction of the sort, or `null` for the given order. */
  @Input() sort: TableSort | null = null;
  /** Whether the rows stay as given and only `sortChange` is emitted. */
  @Input() manualSort = false;
  /** Whether each row has a checkbox. */
  @Input() selectable = false;
  /** Keys of the selected rows. */
  @Input() selection: unknown[] = [];
  /** Whether the rows are loading. */
  @Input() loading = false;
  /** Rows that shimmer while loading. */
  @Input() loadingRows = 5;
  /** Title of the empty state. */
  @Input() emptyTitle = '';
  /** Text of the empty state. */
  @Input() emptyDescription = '';
  /** Icon of the empty state, or `null` for none. */
  @Input() emptyIcon: LucideIconData | null = LucideInbox.icon;
  /** Color of the selected rows, of the sort icons and of the focus. */
  @Input() variant: TableVariant = 'primary';
  /** Density of the cells and size of the text. */
  @Input() size: TableSize = 'md';
  /** Whether every other row has a darker background. */
  @Input() striped = false;
  /** CSS height after which the rows scroll under the headers. */
  @Input() maxHeight = '';
  /** Width in pixels below which rows become cards; 0 never. */
  @Input() stackBelow = 640;
  /** Templates of cells found by a component that wraps the table. */
  @Input() cellTemplates: readonly TableCellDirective[] = [];

  /** Emitted with the new sort, or `null` when the sort is removed. */
  @Output() sortChange = new EventEmitter<TableSort | null>();
  /** Emitted with the keys of the selected rows. */
  @Output() selectionChange = new EventEmitter<unknown[]>();

  @ContentChildren(TableCellDirective)
  private projectedCells?: QueryList<TableCellDirective>;
  @ViewChild('root', { static: true })
  private rootRef!: ElementRef<HTMLElement>;
  @ViewChild('scroll', { static: true })
  private scrollRef!: ElementRef<HTMLElement>;

  readonly captionId = `ohmyui-table-${nextTableId++}-caption`;
  /** Rows in the order shown. */
  viewRows: T[] = [];
  /** Sort in use. */
  currentSort: TableSort | null = null;
  /** Whether the rows are shown as cards. */
  stacked = false;
  /** Whether the frame scrolls. */
  scrolls = false;
  /** Message read by screen readers after a sort. */
  status = '';

  constructor() {
    afterNextRender(
      () => {
        if (typeof ResizeObserver === 'undefined') return;
        const observer = new ResizeObserver(() => this.measure());
        observer.observe(this.host.nativeElement);
        observer.observe(this.scrollRef.nativeElement);
        const table = this.scrollRef.nativeElement.firstElementChild;
        if (table) observer.observe(table);
        this.destroyRef.onDestroy(() => observer.disconnect());
      },
      { injector: this.injector },
    );
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['sort']) this.currentSort = this.sort;
    if (changes['cellTemplates']) this.collectTemplates();
    this.arrange();
  }

  ngAfterContentInit(): void {
    this.collectTemplates();
    const subscription = this.projectedCells?.changes.subscribe(() => {
      this.collectTemplates();
      this.cdr.markForCheck();
    });
    this.destroyRef.onDestroy(() => subscription?.unsubscribe());
  }

  /** Texts of the component in the current language. */
  get messages(): OhmyuiMessages['table'] {
    return this.i18n.messages().table;
  }

  /** CSS classes of the component. */
  get classes(): Record<string, boolean> {
    return {
      [`ohmyui-table--${this.variant}`]: true,
      [`ohmyui-table--${this.size}`]: true,
    };
  }

  /** Name of the table when it has no caption. */
  get name(): string {
    return this.ariaLabel || this.messages.label;
  }

  /** Cells in a row, the checkbox included. */
  get columnCount(): number {
    return this.columns.length + (this.selectable ? 1 : 0);
  }

  /** Positions of the rows that shimmer. */
  get loadingIndexes(): number[] {
    return Array.from({ length: Math.max(this.loadingRows, 1) }, (_, i) => i);
  }

  /** Whether every row shown is selected. */
  get allSelected(): boolean {
    return (
      this.viewRows.length > 0 && this.viewRows.every((r) => this.isSelected(r))
    );
  }

  /** Whether some rows shown, but not all, are selected. */
  get someSelected(): boolean {
    return !this.allSelected && this.viewRows.some((r) => this.isSelected(r));
  }

  /** Key of a row. */
  keyOf(row: T): unknown {
    return typeof this.rowKey === 'function'
      ? this.rowKey(row)
      : (row as Record<string, unknown>)[this.rowKey];
  }

  /** Identity of a row for the list: its key, or its position. */
  trackRow(row: T, index: number): unknown {
    return this.keyOf(row) ?? index;
  }

  /** Value of a column in a row. */
  valueOf(row: T, column: TableColumn<T>): unknown {
    return cellValue(row, column.key);
  }

  /** Text of a cell. */
  text(row: T, column: TableColumn<T>): string {
    const value = this.valueOf(row, column);
    if (column.format) return column.format(value, row);
    return value === null || value === undefined ? '' : String(value);
  }

  /** Template of the cells of a column, if any. */
  templateFor(key: string): TemplateRef<TableCellContext> | null {
    return this.templates.get(key) ?? null;
  }

  /** Context of the template of a cell. */
  context(row: T, column: TableColumn<T>, index: number): TableCellContext {
    return {
      $implicit: row as Record<string, unknown>,
      value: this.valueOf(row, column),
      index,
    };
  }

  /** Whether a row is selected. */
  isSelected(row: T): boolean {
    const key = this.keyOf(row);
    return this.selection.some((k) => k === key);
  }

  /** Name of the checkbox of a row. */
  selectLabel(row: T): string {
    const column =
      this.columns.find((c) => c.key === this.rowLabel) ?? this.columns[0];
    const name = column ? this.text(row, column) : '';
    return interpolate(this.messages.selectRow, { name });
  }

  /** Selects or deselects a row. */
  toggleRow(row: T, checked: boolean): void {
    const key = this.keyOf(row);
    const rest = this.selection.filter((k) => k !== key);
    this.updateSelection(checked ? [...rest, key] : rest);
  }

  /** Selects every row shown, or deselects them when all are selected. */
  toggleAll(): void {
    const keys = this.viewRows.map((r) => this.keyOf(r));
    const rest = this.selection.filter((k) => !keys.includes(k));
    this.updateSelection(this.allSelected ? rest : [...rest, ...keys]);
  }

  /** Value of `aria-sort` of a header. */
  ariaSort(column: TableColumn<T>): string | null {
    if (this.currentSort?.key !== column.key) return null;
    return this.currentSort.direction === 'asc' ? 'ascending' : 'descending';
  }

  /** Icon of the sort button of a column. */
  sortIcon(column: TableColumn<T>): LucideIconData {
    if (this.currentSort?.key !== column.key) return LucideArrowUpDown.icon;
    return this.currentSort.direction === 'asc'
      ? LucideArrowUp.icon
      : LucideArrowDown.icon;
  }

  /** Sorts by a column: ascending, then descending, then not sorted. */
  toggleSort(column: TableColumn<T>): void {
    const current = this.currentSort;
    let next: TableSort | null = { key: column.key, direction: 'asc' };
    if (current?.key === column.key) {
      next =
        current.direction === 'asc'
          ? { key: column.key, direction: 'desc' }
          : null;
    }
    this.currentSort = next;
    this.arrange();
    this.status = next
      ? interpolate(
          next.direction === 'asc'
            ? this.messages.sortedAscending
            : this.messages.sortedDescending,
          { column: column.label },
        )
      : this.messages.notSorted;
    this.sortChange.emit(next);
  }

  /** CSS classes of the cells of a column. */
  cellClasses(column: TableColumn<T>): Record<string, boolean> {
    return {
      [`ohmyui-table__cell--${column.align ?? 'start'}`]: true,
      'ohmyui-table__cell--sorted': this.currentSort?.key === column.key,
    };
  }

  /** CSS classes of the header of a column. */
  headerClasses(column: TableColumn<T>): Record<string, boolean> {
    return {
      ...this.cellClasses(column),
      'ohmyui-table__header--sortable': !!column.sortable,
    };
  }

  /** Rows in the order of the sort. */
  private arrange(): void {
    this.viewRows = this.manualSort
      ? [...this.rows]
      : sortRows(this.rows, this.columns, this.currentSort, this.i18n.locale());
  }

  /** Emits and keeps a new selection. */
  private updateSelection(keys: unknown[]): void {
    this.selection = keys;
    this.selectionChange.emit(keys);
  }

  /** Templates of the cells, by key, the projected ones last. */
  private collectTemplates(): void {
    this.templates = new Map(
      [...this.cellTemplates, ...(this.projectedCells ?? [])].map((cell) => [
        cell.key,
        cell.template,
      ]),
    );
  }

  /** Shows the rows as cards when narrow, and makes the frame focusable. */
  private measure(): void {
    const width = this.host.nativeElement.clientWidth;
    const stacked = this.stackBelow > 0 && width > 0 && width < this.stackBelow;
    // Set the class now, so that the other layout never shows for a frame.
    this.rootRef.nativeElement.classList.toggle(
      'ohmyui-table--stacked',
      stacked,
    );
    const scroll = this.scrollRef.nativeElement;
    const scrolls =
      scroll.scrollHeight > scroll.clientHeight + 1 ||
      scroll.scrollWidth > scroll.clientWidth + 1;
    if (stacked !== this.stacked || scrolls !== this.scrolls) {
      this.stacked = stacked;
      this.scrolls = scrolls;
      this.cdr.markForCheck();
    }
  }
}
