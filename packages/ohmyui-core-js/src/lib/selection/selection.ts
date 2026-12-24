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
 * @file selection.ts
 * @description Keys of the chosen rows of a list or a table: one row added or
 * removed, and all the rows chosen or left out together.
 */

/**
 * Keys after a row is added to them, at the end, or removed from them.
 *
 * @param selection Keys of the chosen rows.
 * @param key Key of the row.
 * @param chosen Whether the row is now chosen; without it, the row changes
 * its state.
 */
export function toggleKey<K>(
  selection: readonly K[],
  key: K,
  chosen = !selection.includes(key),
): K[] {
  const rest = selection.filter((other) => other !== key);
  return chosen ? [...rest, key] : rest;
}

/**
 * Keys after all the rows shown are chosen, or left out when they all are
 * already. The keys of the rows that are not shown stay.
 *
 * @param selection Keys of the chosen rows.
 * @param keys Keys of the rows shown.
 */
export function toggleAllKeys<K>(
  selection: readonly K[],
  keys: readonly K[],
): K[] {
  const rest = selection.filter((key) => !keys.includes(key));
  const all = keys.every((key) => selection.includes(key));
  return all ? rest : [...rest, ...keys];
}
