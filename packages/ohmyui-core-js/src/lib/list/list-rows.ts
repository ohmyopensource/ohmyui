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
 * @file list-rows.ts
 * @description Rows of a list to choose from: their keys, the choice of a
 * row, and the moves with the arrows, Home, End and typed letters.
 */

import { firstEnabled, lastEnabled, stepEnabled } from '../listbox/listbox.js';
import { typedItemIndex } from '../menu/menu-items.js';
import { toggleKey } from '../selection/selection.js';

/** Key of a row. */
export type ListKey = string | number;

/** Fields of the rows of a list that this file reads. */
export interface ListRowData {
  /** Key of the row. */
  id?: ListKey;
  /** Title of the row. */
  title: string;
  /** Whether the row cannot be used. */
  disabled?: boolean;
}

/**
 * Key of a row: its id, or else its position.
 *
 * @param row The row.
 * @param index Position of the row.
 */
export function listRowKey(row: ListRowData, index: number): ListKey {
  return row.id ?? index;
}

/**
 * Keys of the rows that can be chosen.
 *
 * @param rows Rows of the list.
 */
export function enabledListKeys(rows: readonly ListRowData[]): ListKey[] {
  return rows.flatMap((row, index) =>
    row.disabled ? [] : [listRowKey(row, index)],
  );
}

/**
 * Keys of the chosen rows after a row is chosen, or null when they do not
 * change: the row takes the place of the others or, with `multiple`, is added
 * or removed.
 *
 * @param selection Keys of the chosen rows.
 * @param key Key of the row.
 * @param multiple Whether more than one row can be chosen.
 */
export function chooseListRow(
  selection: readonly ListKey[],
  key: ListKey,
  multiple: boolean,
): ListKey[] | null {
  if (multiple) return toggleKey(selection, key);
  return selection.length === 1 && selection[0] === key ? null : [key];
}

/**
 * Position of the row that an arrow, Home or End moves to, without wrapping
 * and past the disabled rows, or null for the other keys.
 *
 * @param key Pressed key.
 * @param rows Rows of the list.
 * @param index Position of the row that has the focus.
 */
export function listKeyMove(
  key: string,
  rows: readonly ListRowData[],
  index: number,
): number | null {
  if (key === 'ArrowDown') return stepEnabled(rows, index, 1);
  if (key === 'ArrowUp') return stepEnabled(rows, index, -1);
  if (key === 'Home') return firstEnabled(rows);
  if (key === 'End') return lastEnabled(rows);
  return null;
}

/**
 * Position of the next enabled row whose title starts with the typed letters,
 * or -1. The same letter typed again moves to the next row that starts with
 * it.
 *
 * @param rows Rows of the list.
 * @param typed Letters typed so far.
 * @param index Position of the row that has the focus.
 */
export function typedListRow(
  rows: readonly ListRowData[],
  typed: string,
  index: number,
): number {
  const enabled = rows.flatMap((row, i) => (row.disabled ? [] : [i]));
  const titles = enabled.map((i) => rows[i].title);
  const found = typedItemIndex(titles, typed, enabled.indexOf(index));
  return found === -1 ? -1 : enabled[found];
}
