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
 * @file wrap-index.ts
 * @description Position reached in a row of slides or images: past the ends it
 * goes on from the other side with `loop`, or stops there without it.
 */

/**
 * Position kept within a row.
 *
 * @param index Position asked, from 0, also out of the row.
 * @param count Number of positions of the row.
 * @param loop Whether the row goes on from the other side past its ends.
 */
export function wrapIndex(index: number, count: number, loop: boolean): number {
  if (count < 1) return 0;
  if (loop) return ((index % count) + count) % count;
  return Math.min(Math.max(index, 0), count - 1);
}
