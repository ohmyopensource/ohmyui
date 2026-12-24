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
 * @file direction.ts
 * @description isRtl: the reading direction of an element, for the arrow keys
 * and the places that follow it.
 */

/**
 * Whether an element reads from right to left.
 *
 * @param element The element, or null when it is not on the page.
 */
export function isRtl(element: Element | null): boolean {
  return !!element && getComputedStyle(element).direction === 'rtl';
}
