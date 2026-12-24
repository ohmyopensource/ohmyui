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
 * @file virtual-rows.ts
 * @description Rows of a virtual list: the key and the text of an item, the
 * rows in view and the rows drawn around them, and the scroll position that
 * brings a row into view. The tops of the rows are a list of offsets, one for
 * each row and a last one with the height of all the rows.
 */

/** Rows from `start` to `end`, `end` excluded. */
export interface VirtualListRange {
  /** Index of the first row. */
  start: number;
  /** Index after the last row. */
  end: number;
}

/**
 * Place of a row after a scroll to it: at the top, in the middle, at the
 * bottom, or the least scrolling that brings it into view (`auto`).
 */
export type VirtualListAlign = 'start' | 'center' | 'end' | 'auto';

/** Property, or function, that gives the key of an item. */
export type VirtualItemKey<T> = string | ((item: T, index: number) => unknown);

/** Part of the list in view. */
export interface VirtualViewport {
  /** Scroll position. */
  top: number;
  /** Height of the part in view. */
  height: number;
}

/**
 * Key of an item: its index when the property or the function gives none.
 *
 * @param item The item.
 * @param index Position of the item, from 0.
 * @param itemKey Property, or function, that gives the key.
 */
export function virtualItemKey<T>(
  item: T,
  index: number,
  itemKey: VirtualItemKey<T>,
): unknown {
  if (typeof itemKey === 'function') return itemKey(item, index) ?? index;
  if (item === null || typeof item !== 'object') return index;
  return (item as Record<string, unknown>)[itemKey] ?? index;
}

/**
 * Text of an item that has no template: its `title` or `label`, or the item
 * itself when it is not an object.
 *
 * @param item The item.
 */
export function virtualItemText(item: unknown): string {
  if (item === null || item === undefined) return '';
  if (typeof item !== 'object') return String(item);
  const { title, label } = item as Record<string, unknown>;
  return String(title ?? label ?? '');
}

/**
 * Index of the row at a scroll position, by binary search.
 *
 * @param offsets Tops of the rows, and the height of all of them.
 * @param top Scroll position.
 */
export function virtualRowAt(offsets: readonly number[], top: number): number {
  let low = 0;
  let high = offsets.length - 2;
  while (low < high) {
    const middle = (low + high + 1) >> 1;
    if (offsets[middle] <= top) low = middle;
    else high = middle - 1;
  }
  return low;
}

/**
 * Rows in view, at least one when there are rows.
 *
 * @param offsets Tops of the rows, and the height of all of them.
 * @param viewport Part of the list in view.
 */
export function visibleRows(
  offsets: readonly number[],
  { top, height }: VirtualViewport,
): VirtualListRange {
  const count = offsets.length - 1;
  if (count < 1) return { start: 0, end: 0 };
  const bottom = top + Math.max(height, 1);
  const start = virtualRowAt(offsets, top);
  let end = start + 1;
  while (end < count && offsets[end] < bottom) end++;
  return { start, end };
}

/**
 * Indexes of the rows drawn, in order: the rows in view, some rows on each
 * side and the row with the focus, wherever it is.
 *
 * @param visible Rows in view.
 * @param count Number of rows.
 * @param overscan Rows drawn on each side of the view.
 * @param focused Index of the row with the focus, if any.
 */
export function drawnRows(
  visible: VirtualListRange,
  count: number,
  overscan: number,
  focused?: number,
): number[] {
  const around = Math.max(Math.round(overscan) || 0, 0);
  const from = Math.max(visible.start - around, 0);
  const to = Math.min(visible.end + around, count);
  const indexes = Array.from({ length: to - from }, (_, i) => from + i);
  if (focused === undefined || (focused >= from && focused < to)) {
    return indexes;
  }
  return focused < from ? [focused, ...indexes] : [...indexes, focused];
}

/**
 * Scroll position that puts a row in its place, within the start and the end
 * of the list, or null when an `auto` row is in view already.
 *
 * @param offsets Tops of the rows, and the height of all of them.
 * @param index Index of the row.
 * @param align Place of the row in the view.
 * @param viewport Part of the list in view.
 */
export function virtualScrollTop(
  offsets: readonly number[],
  index: number,
  align: VirtualListAlign,
  { top, height }: VirtualViewport,
): number | null {
  const count = offsets.length - 1;
  if (index < 0 || index >= count) return null;
  const start = offsets[index];
  const end = offsets[index + 1];
  let target: number;
  if (align === 'start') target = start;
  else if (align === 'end') target = end - height;
  else if (align === 'center') target = (start + end - height) / 2;
  else if (start < top) target = start;
  else if (end > top + height) target = end - height;
  else return null;
  return Math.min(Math.max(target, 0), Math.max(offsets[count] - height, 0));
}
