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
 * @file pages.spec.ts
 * @description Unit tests of the pages of a list: the number of pages, the
 * page kept within them and the entries of the page list.
 */

import { describe, expect, it } from 'vitest';
import { clampPage, pageCount, pageList, type PageItem } from './pages.js';

/** Pages of the entries, with `…` for each ellipsis. */
function labels(items: PageItem[]): (number | string)[] {
  return items.map((item) => (item.type === 'page' ? item.value : '…'));
}

describe('pageCount', () => {
  it('should count the pages of the items', () => {
    expect(pageCount(237, 10)).toBe(24);
    expect(pageCount(240, 10)).toBe(24);
  });

  it('should be at least 1, even with zero items', () => {
    expect(pageCount(0, 10)).toBe(1);
  });
});

describe('clampPage', () => {
  it('should keep a page within the existing pages', () => {
    expect(clampPage(5, 20)).toBe(5);
    expect(clampPage(0, 20)).toBe(1);
    expect(clampPage(-3, 20)).toBe(1);
    expect(clampPage(99, 20)).toBe(20);
  });

  it('should take a page with decimals down to the whole page', () => {
    expect(clampPage(2.5, 20)).toBe(2);
    expect(clampPage(20.9, 20)).toBe(20);
  });
});

describe('pageList', () => {
  it('should list every page when they fit', () => {
    expect(labels(pageList(4, 2, 5))).toEqual([1, 2, 3, 4]);
  });

  it('should put an ellipsis on the right near the start', () => {
    expect(labels(pageList(20, 2, 5))).toEqual([1, 2, 3, 4, '…', 20]);
  });

  it('should put an ellipsis on the left near the end', () => {
    expect(labels(pageList(20, 19, 5))).toEqual([1, '…', 17, 18, 19, 20]);
  });

  it('should put an ellipsis on both sides in the middle', () => {
    expect(labels(pageList(20, 10, 5))).toEqual([1, '…', 9, 10, 11, '…', 20]);
  });

  it('should always include the first and the last page', () => {
    const pages = pageList(500, 250, 7).filter((item) => item.type === 'page');
    expect(pages[0]).toEqual({ type: 'page', value: 1 });
    expect(pages[pages.length - 1]).toEqual({ type: 'page', value: 500 });
  });

  it('should give the two ellipses different ids', () => {
    const ids = pageList(20, 10, 5)
      .filter((item) => item.type === 'ellipsis')
      .map((item) => (item.type === 'ellipsis' ? item.id : ''));
    expect(ids).toEqual(['left', 'right']);
  });
});
