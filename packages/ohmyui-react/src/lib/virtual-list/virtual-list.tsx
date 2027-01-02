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
 * @file virtual-list.tsx
 * @description VirtualList (`ohmyui-virtual-list`): a long list that draws only
 * the rows in view, measured as they are drawn, keeping the place of the rows
 * in view when rows above change or are added, with the end that stays in view,
 * callbacks to load more rows, an empty state and a frame like a card, in eight
 * colors. It renders the same HTML as VirtualListComponent of the Angular
 * library.
 */

'use client';

import {
  createElement,
  useImperativeHandle,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
  type Ref,
} from 'react';
import { Inbox } from 'lucide-react';
import {
  VirtualScroller,
  virtualItemText,
  type VirtualListAlign,
  type VirtualListRange,
  type VirtualRow,
  type VirtualScrollerOptions,
} from '@ohmyopensource/ohmyui-core-js';
import { OhmyuiEmptyState } from '../empty-state/empty-state.js';
import { useOhmyuiI18n } from '../i18n/i18n.js';
import { OhmyuiSpinner } from '../spinner/spinner.js';
import { classNames } from '../utils/class-names.js';
import { mergeRefs } from '../utils/merge-refs.js';

export type {
  VirtualListAlign as OhmyuiVirtualListAlign,
  VirtualListRange as OhmyuiVirtualListRange,
} from '@ohmyopensource/ohmyui-core-js';

/** Color of the focus, of the spinner and of the empty state. */
export type OhmyuiVirtualListVariant =
  | 'primary'
  | 'secondary'
  | 'tertiary'
  | 'success'
  | 'warning'
  | 'error'
  | 'info'
  | 'neutral';

/** Functions that scroll a list, given by `handleRef`. */
export interface OhmyuiVirtualListHandle {
  /**
   * Scrolls to the row at an index: at the `start`, `center` or `end` of the
   * view, or with the least scrolling (`auto`, by default). The row is put back
   * in its place while the rows around it are measured or rows are added, until
   * the user scrolls. `smooth` animates the scroll.
   */
  scrollToIndex: (
    index: number,
    align?: VirtualListAlign,
    behavior?: ScrollBehavior,
  ) => void;
  /** Scrolls to the last row; `smooth` animates the scroll. */
  scrollToEnd: (behavior?: ScrollBehavior) => void;
}

/** Props of VirtualList. */
export interface OhmyuiVirtualListProps<T = unknown> {
  /** Items, in order. */
  items?: readonly T[];
  /**
   * Property, or function, that gives the key of an item, so that a row keeps
   * its height when items are added before it; its index without. Define a
   * function outside the component, or keep it with `useCallback`.
   */
  itemKey?: string | ((item: T, index: number) => string | number);
  /**
   * Height of the rows before any is measured, in pixels; then the rows not
   * measured yet take the average height of the measured ones.
   */
  itemSize?: number;
  /** CSS height of the list. */
  height?: string;
  /** Rows drawn on each side of the view. */
  overscan?: number;
  /** Rows from the start or the end within which the callbacks are called. */
  threshold?: number;
  /** Whether the list starts at the end and stays there as rows come. */
  stickToEnd?: boolean;
  /** Whether more rows are loading, shown after the last one. */
  loading?: boolean;
  /** Title of the empty state. */
  emptyTitle?: string;
  /** Text of the empty state. */
  emptyDescription?: string;
  /** Icon of the empty state, an inbox by default, or `null` for none. */
  emptyIcon?: ReactNode;
  /** Actions of the empty state, such as a Button. */
  emptyActions?: ReactNode;
  /** Color of the focus, of the spinner and of the empty state. */
  variant?: OhmyuiVirtualListVariant;
  /** Whether the list is in a frame like a card. */
  framed?: boolean;
  /**
   * Content of a row, from its item and its position; without it, the `title`
   * or the `label` of the item, or the item itself.
   */
  renderItem?: (item: T, index: number) => ReactNode;
  /** Name of the list for screen readers; "List" by default. */
  ariaLabel?: string;
  /** Called with the rows in view when they change. */
  onRangeChange?: (range: VirtualListRange) => void;
  /** Called when the view comes near the start, after leaving it. */
  onStartReached?: () => void;
  /** Called when the view comes near the end, once for each length. */
  onEndReached?: () => void;
  /** Receives the functions that scroll the list. */
  handleRef?: Ref<OhmyuiVirtualListHandle>;
  /** Element that scrolls, there when the list is not empty. */
  ref?: Ref<HTMLDivElement>;
}

/** Items of a list without `items`, the same at every render. */
const NO_ITEMS: readonly never[] = [];

/** Props of Row. */
interface RowProps {
  /** Place of the row. */
  row: VirtualRow;
  /** Number of rows of the list. */
  count: number;
  /** State of the list, which measures the row. */
  scroller: Pick<VirtualScroller<unknown>, 'observeRow'>;
  /** Content of the row. */
  children: ReactNode;
}

/** A row in its place, measured as long as it is drawn. */
function Row({ row, count, scroller, children }: RowProps) {
  const element = useRef<HTMLDivElement>(null);
  const { index, key, top } = row;
  useLayoutEffect(
    () =>
      element.current ? scroller.observeRow(element.current, key) : undefined,
    [scroller, key],
  );
  return (
    <div
      ref={element}
      className={classNames({
        'ohmyui-virtual-list__item': true,
        'ohmyui-virtual-list__item--last': index === count - 1,
      })}
      role="listitem"
      style={{ transform: `translateY(${top}px)` }}
      data-index={index}
      aria-posinset={index + 1}
      aria-setsize={count}
    >
      {children}
    </div>
  );
}

/**
 * A long list that draws only the rows in view, plus `overscan` rows on each
 * side: 10,000 items cost as much as the few on screen. Each row is drawn by
 * `renderItem` and measured as it is drawn, so rows can have different heights;
 * the rows not measured yet take `itemSize`, then the average of the measured
 * ones. When the rows above the view change height, or rows are added above,
 * the rows in view stay where they are; with `stickToEnd` the list starts at
 * the end and stays there when rows are added, as a chat. `onStartReached` and
 * `onEndReached` are called when the view is near the start or the end, to load
 * more rows; `onRangeChange` gives the rows in view; `handleRef` gives the
 * functions that scroll to a row or to the end.
 *
 * The list is a `role="list"` with each row in a `listitem` with its position
 * and the number of items, so screen readers know the size of the list; the row
 * with the focus stays drawn, and the list takes the focus to scroll with the
 * keyboard. Total height is limited by the browser to about 30 million pixels.
 */
export function OhmyuiVirtualList<T = unknown>({
  items = NO_ITEMS,
  itemKey = 'id',
  itemSize = 48,
  height = '24rem',
  overscan = 4,
  threshold = 5,
  stickToEnd = false,
  loading = false,
  emptyTitle = '',
  emptyDescription = '',
  emptyIcon = <Inbox />,
  emptyActions,
  variant = 'primary',
  framed = false,
  renderItem,
  ariaLabel = '',
  onRangeChange,
  onStartReached,
  onEndReached,
  handleRef,
  ref,
}: OhmyuiVirtualListProps<T>) {
  const texts = useOhmyuiI18n().messages.virtualList;
  const viewport = useRef<HTMLDivElement>(null);
  const viewportRef = useMemo(() => mergeRefs(viewport, ref), [ref]);
  const isEmpty = !loading && items.length === 0;

  const options = useMemo<VirtualScrollerOptions<T>>(
    () => ({
      items,
      itemKey,
      itemSize,
      overscan,
      threshold,
      stickToEnd,
      loading,
    }),
    [items, itemKey, itemSize, overscan, threshold, stickToEnd, loading],
  );
  const [scroller] = useState(() => new VirtualScroller<T>(options));
  const current = useSyncExternalStore(
    scroller.subscribe,
    () => scroller.view,
    () => scroller.view,
  );
  // New items are drawn at once, before the scroller puts them in their place,
  // so that a field in a row never goes back to its old value.
  const view = current.items === items ? current : scroller.preview(options);
  const [, setAttached] = useState(false);

  useLayoutEffect(() => {
    scroller.listen({
      rangeChange: onRangeChange,
      startReached: onStartReached,
      endReached: onEndReached,
    });
  }, [scroller, onRangeChange, onStartReached, onEndReached]);

  useLayoutEffect(() => {
    scroller.update(options);
    scroller.report();
  }, [scroller, options]);

  // Follow the element that scrolls, which is not there while the list is
  // empty.
  useLayoutEffect(() => {
    if (isEmpty || !viewport.current) return undefined;
    const detach = scroller.attach(viewport.current);
    scroller.report();
    // React follows the scroller only after the first paint: this change of
    // state draws the rows of the measured view before it.
    setAttached(true);
    return detach;
  }, [scroller, isEmpty]);

  useImperativeHandle(
    handleRef,
    () => ({
      scrollToIndex: (index, align, behavior) =>
        scroller.scrollToIndex(index, align, behavior),
      scrollToEnd: (behavior) => scroller.scrollToEnd(behavior),
    }),
    [scroller],
  );

  /** The empty state. */
  function renderEmpty(): ReactNode {
    return (
      <div className="ohmyui-virtual-list__empty">
        <OhmyuiEmptyState
          size="sm"
          variant={variant}
          icon={emptyIcon}
          title={emptyTitle || texts.emptyTitle}
          description={emptyDescription || texts.emptyDescription}
          actions={emptyActions}
        />
      </div>
    );
  }

  /** The list that scrolls, with the rows drawn in their place. */
  function renderList(): ReactNode {
    const tabStop = view.scrolls ? 0 : undefined;
    return (
      <div
        ref={viewportRef}
        className="ohmyui-virtual-list__viewport"
        role="list"
        style={{ height }}
        aria-label={ariaLabel || texts.label}
        aria-busy={loading || undefined}
        tabIndex={tabStop}
      >
        <div
          className="ohmyui-virtual-list__sizer"
          style={{ height: current.total }}
        >
          {view.rows.map((row) => {
            const item = view.items[row.index];
            return (
              <Row
                key={String(row.key)}
                row={row}
                count={view.items.length}
                scroller={scroller}
              >
                {renderItem
                  ? renderItem(item, row.index)
                  : virtualItemText(item)}
              </Row>
            );
          })}
        </div>
        {loading ? (
          <div className="ohmyui-virtual-list__loading" aria-hidden="true">
            <OhmyuiSpinner size="sm" variant={variant} decorative />
            <span>{texts.loading}</span>
          </div>
        ) : null}
      </div>
    );
  }

  const classes = classNames({
    'ohmyui-virtual-list': true,
    [`ohmyui-virtual-list--${variant}`]: true,
    'ohmyui-virtual-list--framed': framed,
  });
  return createElement(
    'ohmyui-virtual-list',
    null,
    <div className={classes}>
      {isEmpty ? renderEmpty() : renderList()}
      <span className="ohmyui-virtual-list__status" role="status">
        {loading ? texts.loading : ''}
      </span>
    </div>,
  );
}
