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
 * @file pages.ts
 * @description Pages of a list split into pages: the number of pages, a page
 * kept within them, and the entries of a page list, with an ellipsis in place
 * of the skipped pages.
 */

/** Entry of a page list: a page or an ellipsis for skipped pages. */
export type PageItem =
  { type: 'page'; value: number } | { type: 'ellipsis'; id: string };

/**
 * Number of pages of a list, at least 1.
 *
 * @param totalItems Number of items of the list.
 * @param pageSize Number of items per page.
 */
export function pageCount(totalItems: number, pageSize: number): number {
  return Math.max(1, Math.ceil(totalItems / pageSize));
}

/**
 * Whole page within the existing pages: a page with decimals goes down to
 * the whole page, a page outside the list goes to the first or the last one.
 *
 * @param page Page to go to.
 * @param totalPages Number of pages.
 */
export function clampPage(page: number, totalPages: number): number {
  return Math.max(1, Math.min(Math.trunc(page), totalPages));
}

/**
 * Integers from `from` to `to`, both included.
 *
 * @param from First integer.
 * @param to Last integer.
 */
function range(from: number, to: number): number[] {
  return Array.from({ length: to - from + 1 }, (_, i) => from + i);
}

/**
 * Entries of a page list: the first and the last page, the pages around the
 * current one, and an ellipsis for each range of skipped pages.
 *
 * @param totalPages Number of pages.
 * @param currentPage Current page, starting from 1.
 * @param maxVisiblePages Highest number of pages in the list, first and last
 * page included.
 */
export function pageList(
  totalPages: number,
  currentPage: number,
  maxVisiblePages: number,
): PageItem[] {
  if (totalPages <= maxVisiblePages) {
    return range(1, totalPages).map((value) => ({
      type: 'page' as const,
      value,
    }));
  }
  const inner = maxVisiblePages - 2;
  const half = Math.floor(inner / 2);
  let start = Math.max(2, currentPage - half);
  let end = start + inner - 1;
  if (end >= totalPages) {
    end = totalPages - 1;
    start = Math.max(2, end - inner + 1);
  }
  const items: PageItem[] = [{ type: 'page', value: 1 }];
  if (start > 2) items.push({ type: 'ellipsis', id: 'left' });
  for (const value of range(start, end)) items.push({ type: 'page', value });
  if (end < totalPages - 1) items.push({ type: 'ellipsis', id: 'right' });
  items.push({ type: 'page', value: totalPages });
  return items;
}
