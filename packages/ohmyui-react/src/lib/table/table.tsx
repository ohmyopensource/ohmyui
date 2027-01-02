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
 * @file table.tsx
 * @description Table (`ohmyui-table`): a native table in a frame like a card,
 * with columns that sort, rows that can be selected, custom cells, rows that
 * shimmer while loading, an empty state and rows as cards in a narrow space,
 * in eight colors and three densities. It renders the same HTML as
 * TableComponent of the Angular library.
 */

'use client';

import {
  createElement,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
  type Ref,
} from 'react';
import { ArrowDown, ArrowUp, ArrowUpDown, Inbox } from 'lucide-react';
import {
  cellText,
  cellValue,
  interpolate,
  nextTableSort,
  sortRows,
  toggleAllKeys,
  toggleKey,
  type TableSort,
} from '@ohmyopensource/ohmyui-core-js';
import { OhmyuiCheckbox } from '../checkbox/checkbox.js';
import { OhmyuiEmptyState } from '../empty-state/empty-state.js';
import { useFieldValue } from '../field/field.js';
import { useOhmyuiI18n } from '../i18n/i18n.js';
import { classNames } from '../utils/class-names.js';

export type {
  TableSort as OhmyuiTableSort,
  TableSortDirection as OhmyuiTableSortDirection,
} from '@ohmyopensource/ohmyui-core-js';

/** Color of the selected rows, of the sort icons and of the focus. */
export type OhmyuiTableVariant =
  | 'primary'
  | 'secondary'
  | 'tertiary'
  | 'success'
  | 'warning'
  | 'error'
  | 'info'
  | 'neutral';
/** Density of the cells and size of the text. */
export type OhmyuiTableSize = 'sm' | 'md' | 'lg';
/** Alignment of the cells of a column. */
export type OhmyuiTableAlign = 'start' | 'center' | 'end';
/** Key of a row. */
export type OhmyuiTableKey = string | number;

/** Column of a table. */
export interface OhmyuiTableColumn<T = Record<string, unknown>> {
  /** Property of the rows shown in the column, and id of the column. */
  key: string;
  /** Text of the header. */
  label: string;
  /** Whether the header sorts the rows. */
  sortable?: boolean;
  /** Alignment of the cells; `end` for numbers. */
  align?: OhmyuiTableAlign;
  /** CSS width of the column. */
  width?: string;
  /** Whether the header is read by screen readers only. */
  labelHidden?: boolean;
  /** Text of a cell from its value. */
  format?: (value: unknown, row: T) => string;
  /** Order of two rows for the sort, as in `Array.prototype.sort`. */
  compare?: (a: T, b: T) => number;
  /**
   * Content of a cell in place of its text, such as a Badge, from the value,
   * the row and its position among the rows shown.
   */
  render?: (value: unknown, row: T, index: number) => ReactNode;
}

/** Props of Table. */
export interface OhmyuiTableProps<T extends object = Record<string, unknown>> {
  /** Columns, in order. */
  columns?: readonly OhmyuiTableColumn<T>[];
  /** Rows. */
  rows?: readonly T[];
  /** Property, or function, that gives the key of a row. */
  rowKey?: string | ((row: T) => OhmyuiTableKey);
  /**
   * Key of the column that names each row for the checkboxes ("Select Ada");
   * the first column by default.
   */
  rowLabel?: string;
  /** Title shown above the table, which names it. */
  caption?: string;
  /** Name of the table for screen readers, when there is no caption. */
  ariaLabel?: string;
  /**
   * Column and direction of the sort, or `null` for the given order, set by
   * the application together with `onSortChange`. Leave it out to let the
   * table keep its sort.
   */
  sort?: TableSort | null;
  /** Sort at the start when `sort` is left out. */
  defaultSort?: TableSort | null;
  /** Whether the rows stay as given and only `onSortChange` is called. */
  manualSort?: boolean;
  /** Whether each row has a checkbox. */
  selectable?: boolean;
  /**
   * Keys of the selected rows, set by the application together with
   * `onSelectionChange`. Leave it out to let the table keep them.
   */
  selection?: readonly OhmyuiTableKey[];
  /** Keys of the rows selected at the start when `selection` is left out. */
  defaultSelection?: readonly OhmyuiTableKey[];
  /** Whether the rows are loading. */
  loading?: boolean;
  /** Rows that shimmer while loading. */
  loadingRows?: number;
  /** Title of the empty state. */
  emptyTitle?: string;
  /** Text of the empty state. */
  emptyDescription?: string;
  /** Icon of the empty state, an inbox by default, or `null` for none. */
  emptyIcon?: ReactNode;
  /** Actions of the empty state, such as a Button. */
  emptyActions?: ReactNode;
  /** Color of the selected rows, of the sort icons and of the focus. */
  variant?: OhmyuiTableVariant;
  /** Density of the cells and size of the text. */
  size?: OhmyuiTableSize;
  /** Whether every other row has a darker background. */
  striped?: boolean;
  /** CSS height after which the rows scroll under the headers. */
  maxHeight?: string;
  /** Width in pixels below which rows become cards; 0 never. */
  stackBelow?: number;
  /** Called with the new sort, or `null` when the sort is removed. */
  onSortChange?: (sort: TableSort | null) => void;
  /** Called with the keys of the selected rows when the user changes them. */
  onSelectionChange?: (keys: OhmyuiTableKey[]) => void;
  /** Native table. */
  ref?: Ref<HTMLTableElement>;
}

/** Layout of a table, which follows its width. */
interface TableLayout {
  /** Whether the rows are shown as cards. */
  stacked: boolean;
  /** Whether the frame scrolls. */
  scrolls: boolean;
}

/** Icon of the sort button of a column. */
function SortIcon({
  sort,
  column,
}: {
  sort: TableSort | null;
  column: string;
}) {
  if (sort?.key !== column) return <ArrowUpDown />;
  return sort.direction === 'asc' ? <ArrowUp /> : <ArrowDown />;
}

/**
 * Table of rows and columns. Underneath it is a native `table`, so screen
 * readers read rows, columns and headers; around it, a frame like a card.
 * Sortable headers are buttons that sort the rows (or only call
 * `onSortChange` with `manualSort`); `selectable` adds a checkbox to each row
 * and one to select them all. Cells show the value of the column, the text of
 * `format` or the elements of `render`. While `loading` the rows shimmer;
 * without rows an empty state takes their place, with the `emptyActions`.
 * Below `stackBelow` pixels of width each row becomes a card with the labels
 * of its values.
 */
export function OhmyuiTable<T extends object = Record<string, unknown>>({
  columns = [],
  rows = [],
  rowKey = 'id',
  rowLabel = '',
  caption = '',
  ariaLabel = '',
  sort,
  defaultSort = null,
  manualSort = false,
  selectable = false,
  selection,
  defaultSelection = [],
  loading = false,
  loadingRows = 5,
  emptyTitle = '',
  emptyDescription = '',
  emptyIcon = <Inbox />,
  emptyActions,
  variant = 'primary',
  size = 'md',
  striped = false,
  maxHeight = '',
  stackBelow = 640,
  onSortChange,
  onSelectionChange,
  ref,
}: OhmyuiTableProps<T>) {
  const { locale, messages } = useOhmyuiI18n();
  const texts = messages.table;
  const captionId = `ohmyui-table-${useId()}-caption`;
  const host = useRef<HTMLElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const [currentSort, setOwnSort] = useFieldValue(sort, defaultSort);
  const [selected, setOwnSelection] = useFieldValue(
    selection,
    defaultSelection,
  );
  // Sort chosen last by the user, read by screen readers, if any.
  const [chosenSort, setChosenSort] = useState<TableSort | null>();
  const [{ stacked, scrolls }, setLayout] = useState<TableLayout>({
    stacked: false,
    scrolls: false,
  });

  const viewRows = useMemo(
    () => (manualSort ? rows : sortRows(rows, columns, currentSort, locale)),
    [manualSort, rows, columns, currentSort, locale],
  );

  // Show the rows as cards when narrow, and let a frame that scrolls take the
  // focus. The class is set on the element, so that the other layout never
  // shows for a frame.
  useLayoutEffect(() => {
    const scroll = frame.current;
    if (!host.current || !scroll) return undefined;
    if (typeof ResizeObserver === 'undefined') return undefined;
    const observer = new ResizeObserver(() => {
      const width = host.current?.clientWidth ?? 0;
      const next = {
        stacked: width > 0 && width < stackBelow,
        scrolls:
          scroll.scrollHeight > scroll.clientHeight + 1 ||
          scroll.scrollWidth > scroll.clientWidth + 1,
      };
      root.current?.classList.toggle('ohmyui-table--stacked', next.stacked);
      setLayout((layout) =>
        layout.stacked === next.stacked && layout.scrolls === next.scrolls
          ? layout
          : next,
      );
    });
    observer.observe(host.current);
    observer.observe(scroll);
    if (scroll.firstElementChild) observer.observe(scroll.firstElementChild);
    return () => observer.disconnect();
  }, [stackBelow]);

  /** Key of a row. */
  function keyOf(row: T): OhmyuiTableKey {
    return typeof rowKey === 'function'
      ? rowKey(row)
      : (cellValue(row, rowKey) as OhmyuiTableKey);
  }

  const viewKeys = viewRows.map(keyOf);
  const allSelected =
    viewKeys.length > 0 && viewKeys.every((key) => selected.includes(key));
  const someSelected =
    !allSelected && viewKeys.some((key) => selected.includes(key));

  /** Keeps the keys of the selected rows and calls `onSelectionChange`. */
  function select(keys: OhmyuiTableKey[]): void {
    setOwnSelection(keys);
    onSelectionChange?.(keys);
  }

  /** Name of the checkbox of a row. */
  function selectLabel(row: T): string {
    const column = columns.find(({ key }) => key === rowLabel) ?? columns[0];
    return interpolate(texts.selectRow, {
      name: column ? cellText(row, column) : '',
    });
  }

  /** Sorts by a column: ascending, then descending, then not sorted. */
  function toggleSort(column: OhmyuiTableColumn<T>): void {
    const next = nextTableSort(currentSort, column.key);
    setOwnSort(next);
    setChosenSort(next);
    onSortChange?.(next);
  }

  /** What screen readers hear: the loading, or the last sort of the user. */
  function statusText(): string {
    if (loading) return texts.loading;
    if (chosenSort === undefined) return '';
    if (chosenSort === null) return texts.notSorted;
    const { key, direction } = chosenSort;
    return interpolate(
      direction === 'asc' ? texts.sortedAscending : texts.sortedDescending,
      { column: columns.find((column) => column.key === key)?.label ?? key },
    );
  }

  /**
   * Role of an element of the table. As cards, the elements are no longer laid
   * out as a table, and browsers would drop their roles.
   */
  function roleOf(role: string): string | undefined {
    return stacked ? role : undefined;
  }

  /** CSS classes of a cell of a column, or of its header. */
  function cellClasses(
    name: string,
    { key, align = 'start' }: OhmyuiTableColumn<T>,
  ): Record<string, boolean> {
    return {
      [name]: true,
      [`ohmyui-table__cell--${align}`]: true,
      'ohmyui-table__cell--sorted': currentSort?.key === key,
    };
  }

  /** Header of a column, with a button when it sorts the rows. */
  function renderHeader(column: OhmyuiTableColumn<T>): ReactNode {
    const { key, label, width, sortable, labelHidden } = column;
    let ariaSort: 'ascending' | 'descending' | undefined;
    if (currentSort?.key === key) {
      ariaSort = currentSort.direction === 'asc' ? 'ascending' : 'descending';
    }
    return (
      <th
        key={key}
        scope="col"
        className={classNames({
          ...cellClasses('ohmyui-table__header', column),
          'ohmyui-table__header--sortable': !!sortable,
        })}
        style={width ? { width } : undefined}
        role={roleOf('columnheader')}
        aria-sort={ariaSort}
      >
        {sortable ? (
          <button
            type="button"
            className="ohmyui-table__sort"
            disabled={loading}
            onClick={() => toggleSort(column)}
          >
            <span>{label}</span>
            <span className="ohmyui-table__sort-icon" aria-hidden="true">
              <SortIcon sort={currentSort} column={key} />
            </span>
          </button>
        ) : (
          <span className={labelHidden ? 'ohmyui-table__hidden' : undefined}>
            {label}
          </span>
        )}
      </th>
    );
  }

  /** Row that shimmers while the rows load. */
  function renderLoadingRow(index: number): ReactNode {
    return (
      <tr
        key={index}
        className="ohmyui-table__row ohmyui-table__row--loading"
        aria-hidden="true"
      >
        {selectable ? (
          <td className="ohmyui-table__select">
            <span className="ohmyui-table__bar ohmyui-table__bar--box" />
          </td>
        ) : null}
        {columns.map((column) => (
          <td
            key={column.key}
            className={classNames(cellClasses('ohmyui-table__cell', column))}
          >
            <span className="ohmyui-table__bar" />
          </td>
        ))}
      </tr>
    );
  }

  /** Row with its checkbox and its cells. */
  function renderRow(row: T, index: number): ReactNode {
    const key = viewKeys[index];
    const isSelected = selected.includes(key);
    return (
      <tr
        key={key ?? index}
        className={classNames({
          'ohmyui-table__row': true,
          'ohmyui-table__row--striped': striped && index % 2 === 1,
          'ohmyui-table__row--selected': selectable && isSelected,
        })}
        role={roleOf('row')}
      >
        {selectable ? (
          <td className="ohmyui-table__select" role={roleOf('cell')}>
            <OhmyuiCheckbox
              size="sm"
              variant={variant}
              checked={isSelected}
              ariaLabel={selectLabel(row)}
              onCheckedChange={(checked) =>
                select(toggleKey(selected, key, checked))
              }
            />
          </td>
        ) : null}
        {columns.map((column) => (
          <td
            key={column.key}
            className={classNames(cellClasses('ohmyui-table__cell', column))}
            role={roleOf('cell')}
          >
            <span className="ohmyui-table__label" aria-hidden="true">
              {column.label}
            </span>
            <span className="ohmyui-table__value">
              {column.render
                ? column.render(cellValue(row, column.key), row, index)
                : cellText(row, column)}
            </span>
          </td>
        ))}
      </tr>
    );
  }

  /** Rows that shimmer, the empty state or the rows. */
  function renderBody(): ReactNode {
    if (loading) {
      return Array.from({ length: Math.max(loadingRows, 1) }, (_, index) =>
        renderLoadingRow(index),
      );
    }
    if (viewRows.length > 0) return viewRows.map(renderRow);
    return (
      <tr className="ohmyui-table__row--empty" role={roleOf('row')}>
        <td
          className="ohmyui-table__empty"
          colSpan={columns.length + (selectable ? 1 : 0)}
          role={roleOf('cell')}
        >
          <OhmyuiEmptyState
            size="sm"
            variant={variant}
            icon={emptyIcon}
            title={emptyTitle || texts.emptyTitle}
            description={emptyDescription || texts.emptyDescription}
            actions={emptyActions}
          />
        </td>
      </tr>
    );
  }

  const classes = classNames({
    'ohmyui-table': true,
    [`ohmyui-table--${variant}`]: true,
    [`ohmyui-table--${size}`]: true,
    'ohmyui-table--stacked': stacked,
  });
  return createElement(
    'ohmyui-table',
    { ref: host },
    <div ref={root} className={classes}>
      {caption ? (
        <p className="ohmyui-table__caption" id={captionId}>
          {caption}
        </p>
      ) : null}
      <div
        ref={frame}
        className="ohmyui-table__scroll"
        style={maxHeight ? { maxHeight } : undefined}
        tabIndex={scrolls ? 0 : undefined}
        role={scrolls ? 'region' : undefined}
        aria-labelledby={scrolls && caption ? captionId : undefined}
        aria-label={scrolls && !caption ? ariaLabel || texts.label : undefined}
      >
        <table
          ref={ref}
          className="ohmyui-table__table"
          role={roleOf('table')}
          aria-labelledby={caption ? captionId : undefined}
          aria-label={caption ? undefined : ariaLabel || undefined}
          aria-busy={loading || undefined}
        >
          <thead role={roleOf('rowgroup')}>
            <tr role={roleOf('row')}>
              {selectable ? (
                <th
                  scope="col"
                  className="ohmyui-table__select"
                  role={roleOf('columnheader')}
                >
                  <OhmyuiCheckbox
                    size="sm"
                    variant={variant}
                    checked={allSelected}
                    indeterminate={someSelected}
                    disabled={loading || viewRows.length === 0}
                    ariaLabel={texts.selectAll}
                    onCheckedChange={() =>
                      select(toggleAllKeys(selected, viewKeys))
                    }
                  />
                </th>
              ) : null}
              {columns.map(renderHeader)}
            </tr>
          </thead>
          <tbody role={roleOf('rowgroup')}>{renderBody()}</tbody>
        </table>
      </div>
      <span className="ohmyui-table__status" role="status">
        {statusText()}
      </span>
    </div>,
  );
}
