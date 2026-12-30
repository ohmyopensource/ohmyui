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
 * @file class-names.ts
 * @description classNames: the `className` of an element from a map of CSS
 * classes and their conditions, as `ngClass` takes it in the Angular library,
 * so that the two libraries build the same class list in the same order.
 */

/**
 * Space-separated list of the classes whose condition is true, in the order
 * of the map.
 *
 * @param classes CSS classes and whether each one applies.
 */
export function classNames(classes: Record<string, boolean>): string {
  return Object.keys(classes)
    .filter((name) => classes[name])
    .join(' ');
}
