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
 * @file listbox.spec.ts
 * @description Unit tests of the list helpers: the comparison without case
 * and accents, the matched part of a label, the filters, the groups and the
 * moves between enabled options.
 */

import { describe, it, expect } from 'vitest';
import {
  filterItems,
  firstEnabled,
  groupItems,
  labelIndex,
  lastEnabled,
  matchRange,
  normalizeText,
  orderItems,
  splitMatch,
  stepEnabled,
  type ListboxItem,
} from './listbox.js';

const items: ListboxItem[] = [
  { label: 'Ancona', value: 'an', disabled: true },
  { label: 'Cantù', value: 'co' },
  { label: 'Forlì-Cesena', value: 'fc' },
  { label: 'Roma', value: 'rm' },
  { label: 'Romagna', value: 'rn', disabled: true },
];

describe('listbox helpers', () => {
  it('should compare texts without case and accents', () => {
    expect(normalizeText('Cantù')).toBe('cantu');
    expect(normalizeText('ÉLAN')).toBe('elan');
  });

  it('should find the typed text in a label', () => {
    expect(matchRange('Forlì-Cesena', 'LI-c', 'contains')).toEqual([3, 7]);
    expect(matchRange('Cantù', 'tu', 'contains')).toEqual([3, 5]);
    expect(matchRange('Cantù', 'tu', 'startsWith')).toBeNull();
    expect(matchRange('Cantù', 'can', 'startsWith')).toEqual([0, 3]);
    expect(matchRange('Roma', '  ', 'contains')).toBeNull();
  });

  it('should keep a separate accent with its letter', () => {
    // "u" followed by a combining grave accent (U+0300).
    const label = `Cantu${String.fromCharCode(0x300)} Bianco`;
    expect(matchRange(label, 'cantu', 'contains')).toEqual([0, 6]);
  });

  it('should split a label around the match', () => {
    expect(splitMatch('Romagna', 'mag', 'contains')).toEqual([
      { text: 'Ro', match: false },
      { text: 'mag', match: true },
      { text: 'na', match: false },
    ]);
    expect(splitMatch('Roma', 'ro', 'contains')).toEqual([
      { text: 'Ro', match: true },
      { text: 'ma', match: false },
    ]);
    expect(splitMatch('Roma', 'ro', 'none')).toEqual([
      { text: 'Roma', match: false },
    ]);
  });

  it('should filter the options', () => {
    const labels = (list: ListboxItem[]) => list.map((item) => item.label);
    expect(labels(filterItems(items, 'rom', 'contains'))).toEqual([
      'Roma',
      'Romagna',
    ]);
    expect(labels(filterItems(items, 'na', 'contains'))).toEqual([
      'Ancona',
      'Forlì-Cesena',
      'Romagna',
    ]);
    expect(labels(filterItems(items, 'na', 'startsWith'))).toEqual([]);
    expect(filterItems(items, 'zzz', 'none')).toHaveLength(5);
    expect(filterItems(items, '', 'contains')).toHaveLength(5);
  });

  it('should gather the options in groups and keep their order', () => {
    const grouped: ListboxItem[] = [
      { label: 'Angular', value: 1, group: 'Frontend' },
      { label: 'Spring', value: 2, group: 'Backend' },
      { label: 'React', value: 3, group: 'Frontend' },
      { label: 'Other', value: 4 },
    ];
    const groups = groupItems(orderItems(grouped));
    expect(groups.map((group) => group.label)).toEqual([
      'Frontend',
      'Backend',
      '',
    ]);
    expect(
      groups.flatMap((group) =>
        group.items.map((entry) => `${entry.index}:${entry.item.label}`),
      ),
    ).toEqual(['0:Angular', '1:React', '2:Spring', '3:Other']);
  });

  it('should find the enabled option with a label', () => {
    expect(labelIndex(items, ' cantu ')).toBe(1);
    expect(labelIndex(items, 'ROMA')).toBe(3);
    expect(labelIndex(items, 'Rom')).toBe(-1);
    expect(labelIndex(items, 'Ancona')).toBe(-1);
  });

  it('should move between the enabled options without wrapping', () => {
    expect(firstEnabled(items)).toBe(1);
    expect(lastEnabled(items)).toBe(3);
    expect(stepEnabled(items, -1, 1)).toBe(1);
    expect(stepEnabled(items, -1, -1)).toBe(3);
    expect(stepEnabled(items, 1, 1)).toBe(2);
    expect(stepEnabled(items, 3, 1)).toBe(3);
    expect(stepEnabled(items, 1, -1)).toBe(1);
    expect(firstEnabled([])).toBe(-1);
  });
});
