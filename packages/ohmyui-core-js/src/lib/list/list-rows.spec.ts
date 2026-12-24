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
 * @file list-rows.spec.ts
 * @description Unit tests of the rows of a list to choose from: the keys, the
 * choice of one or more rows, the arrows, Home, End and typed letters.
 */

import { describe, expect, it } from 'vitest';
import {
  chooseListRow,
  enabledListKeys,
  listKeyMove,
  listRowKey,
  typedListRow,
  type ListRowData,
} from './list-rows.js';

const rows: ListRowData[] = [
  { title: 'Archive', disabled: true },
  { id: 'ada', title: 'Ada' },
  { id: 'alan', title: 'Álan' },
  { id: 'anna', title: 'Anna', disabled: true },
  { title: 'Grace' },
];

describe('list rows', () => {
  it('should know a row by its id, or by its position', () => {
    expect(rows.map(listRowKey)).toEqual([0, 'ada', 'alan', 'anna', 4]);
    expect(enabledListKeys(rows)).toEqual(['ada', 'alan', 4]);
  });

  it('should choose one row in place of the others', () => {
    expect(chooseListRow(['ada'], 4, false)).toEqual([4]);
    expect(chooseListRow([], 4, false)).toEqual([4]);
    expect(chooseListRow([4], 4, false)).toBeNull();
  });

  it('should add and remove a row with multiple', () => {
    expect(chooseListRow(['ada'], 4, true)).toEqual(['ada', 4]);
    expect(chooseListRow(['ada', 4], 'ada', true)).toEqual([4]);
  });

  it('should move past the disabled rows without wrapping', () => {
    expect(listKeyMove('ArrowDown', rows, 2)).toBe(4);
    expect(listKeyMove('ArrowDown', rows, 4)).toBe(4);
    expect(listKeyMove('ArrowUp', rows, 4)).toBe(2);
    expect(listKeyMove('ArrowUp', rows, 1)).toBe(1);
    expect(listKeyMove('Home', rows, 4)).toBe(1);
    expect(listKeyMove('End', rows, 1)).toBe(4);
    expect(listKeyMove('Enter', rows, 1)).toBeNull();
  });

  it('should find the row that starts with the typed letters', () => {
    expect(typedListRow(rows, 'g', 1)).toBe(4);
    expect(typedListRow(rows, 'al', 1)).toBe(2);
    expect(typedListRow(rows, 'z', 1)).toBe(-1);
  });

  it('should go on with the same letter, past the disabled rows', () => {
    expect(typedListRow(rows, 'a', 1)).toBe(2);
    expect(typedListRow(rows, 'aa', 2)).toBe(1);
  });
});
