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
 * @file heading-level.ts
 * @description clampHeadingLevel: the level of the heading of a component,
 * chosen by the application to fit the page.
 */

/**
 * Level of a heading as a whole number from 1 to 6, or 3 when it is not a
 * number.
 *
 * @param level Level set by the application.
 */
export function clampHeadingLevel(level: number): number {
  return Math.min(Math.max(Math.round(level) || 3, 1), 6);
}
