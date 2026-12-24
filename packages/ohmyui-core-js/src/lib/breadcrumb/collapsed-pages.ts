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
 * @file collapsed-pages.ts
 * @description Pages hidden in the middle of a long path, which a breadcrumb
 * replaces with a button.
 */

/** Pages hidden in the middle of a path. */
export interface CollapsedPages {
  /** Index of the first hidden page. */
  start: number;
  /** Index of the first page after the hidden ones. */
  end: number;
}

/**
 * Pages to hide in the middle of a path, or null when the path stays whole.
 *
 * @param count Number of pages of the path.
 * @param maxItems Number of pages above which the path collapses, or 0 to
 * never collapse it.
 * @param before Number of pages shown before the hidden ones.
 * @param after Number of pages shown after the hidden ones.
 */
export function collapsedPages(
  count: number,
  maxItems: number,
  before: number,
  after: number,
): CollapsedPages | null {
  if (maxItems <= 0 || count <= maxItems) return null;
  const start = Math.max(0, Math.floor(before));
  const end = count - Math.max(0, Math.floor(after));
  return start < end ? { start, end } : null;
}
