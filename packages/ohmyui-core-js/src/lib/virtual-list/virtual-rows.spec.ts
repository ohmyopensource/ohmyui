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
 * @file virtual-rows.spec.ts
 * @description Unit tests of the rows of a virtual list: the key and the text
 * of an item, the rows in view and drawn, and the scroll to a row.
 */

import { describe, expect, it } from 'vitest';
import {
  drawnRows,
  virtualItemKey,
  virtualItemText,
  virtualRowAt,
  virtualScrollTop,
  visibleRows,
} from './virtual-rows.js';

/** Tops of five rows of 50, 120, 50, 50 and 50 pixels. */
const offsets = [0, 50, 170, 220, 270, 320];

describe('items', () => {
  it('should give the key of an item, or its index', () => {
    expect(virtualItemKey({ id: 'a' }, 3, 'id')).toBe('a');
    expect(virtualItemKey({ id: 0 }, 3, 'id')).toBe(0);
    expect(virtualItemKey({}, 3, 'id')).toBe(3);
    expect(virtualItemKey('text', 3, 'id')).toBe(3);
    expect(virtualItemKey({ code: 7 }, 3, ({ code }) => code)).toBe(7);
    expect(virtualItemKey({ code: 7 }, 3, () => undefined)).toBe(3);
  });

  it('should give the text of an item', () => {
    expect(virtualItemText({ title: 'Row', label: 'Label' })).toBe('Row');
    expect(virtualItemText({ label: 'Label' })).toBe('Label');
    expect(virtualItemText({})).toBe('');
    expect(virtualItemText(12)).toBe('12');
    expect(virtualItemText(null)).toBe('');
  });
});

describe('rows in view', () => {
  it('should find the row at a position', () => {
    expect(virtualRowAt(offsets, 0)).toBe(0);
    expect(virtualRowAt(offsets, 169)).toBe(1);
    expect(virtualRowAt(offsets, 170)).toBe(2);
    expect(virtualRowAt(offsets, 5000)).toBe(4);
    expect(virtualRowAt([0], 100)).toBe(0);
  });

  it('should give the rows in view', () => {
    expect(visibleRows(offsets, { top: 0, height: 100 })).toEqual({
      start: 0,
      end: 2,
    });
    expect(visibleRows(offsets, { top: 60, height: 200 })).toEqual({
      start: 1,
      end: 4,
    });
    // A list not measured yet shows its first row.
    expect(visibleRows(offsets, { top: 0, height: 0 })).toEqual({
      start: 0,
      end: 1,
    });
    expect(visibleRows([0], { top: 0, height: 100 })).toEqual({
      start: 0,
      end: 0,
    });
  });

  it('should draw rows around the view and the row with the focus', () => {
    const visible = { start: 10, end: 12 };
    expect(drawnRows(visible, 100, 2)).toEqual([8, 9, 10, 11, 12, 13]);
    expect(drawnRows(visible, 13, 2)).toEqual([8, 9, 10, 11, 12]);
    expect(drawnRows(visible, 100, -1)).toEqual([10, 11]);
    expect(drawnRows(visible, 100, 0, 3)).toEqual([3, 10, 11]);
    expect(drawnRows(visible, 100, 0, 11)).toEqual([10, 11]);
    expect(drawnRows(visible, 100, 0, 50)).toEqual([10, 11, 50]);
  });
});

describe('virtualScrollTop', () => {
  const at = (index: number, align: 'start' | 'center' | 'end' | 'auto') =>
    virtualScrollTop(offsets, index, align, { top: 60, height: 100 });

  it('should put a row in its place', () => {
    expect(at(2, 'start')).toBe(170);
    expect(at(2, 'end')).toBe(120);
    expect(at(2, 'center')).toBe(145);
  });

  it('should stay within the start and the end of the list', () => {
    expect(at(4, 'start')).toBe(220);
    expect(at(0, 'end')).toBe(0);
    expect(at(-1, 'start')).toBeNull();
    expect(at(5, 'start')).toBeNull();
  });

  it('should scroll as little as possible with auto', () => {
    expect(at(0, 'auto')).toBe(0);
    expect(at(3, 'auto')).toBe(170);
    expect(
      virtualScrollTop(offsets, 2, 'auto', { top: 150, height: 100 }),
    ).toBeNull();
  });
});
