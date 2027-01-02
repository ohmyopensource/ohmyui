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
 * @file virtual-scroller.spec.ts
 * @description Unit tests of VirtualScroller: the view, the measured heights,
 * the rows and the end kept in place, the scroll to a row, the events, the row
 * with the focus and the preview. The size of the list and the measures of the
 * rows are simulated, as jsdom has no layout.
 */

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  VirtualScroller,
  type VirtualScrollerOptions,
} from './virtual-scroller.js';

interface Item {
  id: number;
}

/** ResizeObserver whose measures the test gives. */
class FakeResizeObserver {
  static instances: FakeResizeObserver[] = [];
  readonly targets = new Set<Element>();

  constructor(readonly callback: ResizeObserverCallback) {
    FakeResizeObserver.instances.push(this);
  }

  observe(target: Element): void {
    this.targets.add(target);
  }

  unobserve(target: Element): void {
    this.targets.delete(target);
  }

  disconnect(): void {
    this.targets.clear();
  }
}

const items = (from: number, count: number): Item[] =>
  Array.from({ length: count }, (_, i) => ({ id: from + i }));

const base: VirtualScrollerOptions<Item> = {
  items: items(0, 1000),
  itemKey: 'id',
  itemSize: 50,
  overscan: 4,
  threshold: 5,
  stickToEnd: false,
  loading: false,
};

/** Creates a list on the page that draws its rows at every change. */
function createList(options: Partial<VirtualScrollerOptions<Item>> = {}) {
  let current = { ...base, ...options };
  const scroller = new VirtualScroller<Item>(current);
  const viewport = document.createElement('div');
  viewport.className = 'viewport';
  const sizer = document.createElement('div');
  viewport.append(sizer);
  document.body.append(viewport);
  const rows = new Map<unknown, { element: HTMLElement; stop: () => void }>();

  /** Adds the rows of the view and removes the others. */
  const draw = () => {
    const keys = new Set(scroller.view.rows.map(({ key }) => key));
    for (const [key, { element, stop }] of rows) {
      if (keys.has(key)) continue;
      stop();
      element.remove();
      rows.delete(key);
    }
    for (const { key, top } of scroller.view.rows) {
      if (rows.has(key)) continue;
      const element = document.createElement('div');
      element.style.transform = `translateY(${top}px)`;
      sizer.append(element);
      rows.set(key, { element, stop: scroller.observeRow(element, key) });
    }
  };
  scroller.subscribe(draw);
  draw();
  const detach = scroller.attach(viewport);
  scroller.report();

  return {
    scroller,
    viewport,
    sizer,
    detach,
    row: (key: unknown) => rows.get(key)?.element as HTMLElement,
    drawn: () => scroller.view.rows.map(({ index }) => index),
    /** Scrolls as the user does, with the wheel. */
    scroll: (top: number) => {
      viewport.dispatchEvent(new Event('wheel'));
      viewport.scrollTop = top;
      viewport.dispatchEvent(new Event('scroll'));
    },
    /** Reports the height of each row drawn, from its key. */
    measure: (height: (key: number) => number) => {
      const entries = [...rows].map(([key, { element }]) => ({
        target: element,
        borderBoxSize: [{ blockSize: height(key as number), inlineSize: 100 }],
      }));
      const observer = FakeResizeObserver.instances.at(-1);
      observer?.callback(
        entries as unknown as ResizeObserverEntry[],
        observer as unknown as ResizeObserver,
      );
    },
    update: (changes: Partial<VirtualScrollerOptions<Item>>) => {
      current = { ...current, ...changes };
      scroller.update(current);
      scroller.report();
    },
  };
}

describe('VirtualScroller', () => {
  const scrollTops = new WeakMap<Element, number>();

  beforeEach(() => {
    vi.useFakeTimers();
    FakeResizeObserver.instances = [];
    vi.stubGlobal('ResizeObserver', FakeResizeObserver);
    vi.spyOn(Element.prototype, 'clientHeight', 'get').mockImplementation(
      function (this: Element) {
        return this.className === 'viewport' ? 200 : 0;
      },
    );
    vi.spyOn(Element.prototype, 'scrollTop', 'get').mockImplementation(
      function (this: Element) {
        return scrollTops.get(this) ?? 0;
      },
    );
    vi.spyOn(Element.prototype, 'scrollTop', 'set').mockImplementation(
      function (this: Element, value: number) {
        scrollTops.set(this, value);
      },
    );
  });

  afterEach(() => {
    document.body.replaceChildren();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it('should draw the rows in view and around it', () => {
    const { scroller, drawn, scroll, sizer } = createList();
    expect(drawn()).toEqual([0, 1, 2, 3, 4, 5, 6, 7]);
    expect(scroller.view).toMatchObject({ total: 50000, scrolls: true });
    expect(sizer.style.height).toBe('50000px');
    scroll(1000);
    expect(drawn()).toEqual([16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27]);
    expect(scroller.view.visible).toEqual({ start: 20, end: 24 });
    expect(scroller.view.rows[0]).toEqual({ index: 16, key: 16, top: 800 });
  });

  it('should tell its listeners only when the view changes', () => {
    const { scroller, scroll, update } = createList();
    const listener = vi.fn();
    const stop = scroller.subscribe(listener);
    const { view } = scroller;
    scroll(0);
    update({ threshold: 2 });
    expect(listener).not.toHaveBeenCalled();
    expect(scroller.view).toBe(view);
    scroll(60);
    expect(listener).toHaveBeenCalledOnce();
    stop();
    scroll(1000);
    expect(listener).toHaveBeenCalledOnce();
  });

  it('should place the rows by their height, in view in place', () => {
    const { viewport, sizer, row, scroll, measure, update } = createList();
    scroll(1000);
    // Rows 16 to 19 measure 80, 20 to 27 measure 50: the rows not measured
    // take the average, 60, and row 20 moves to 16 × 60 + 4 × 80.
    measure((key) => (key < 20 ? 80 : 50));
    expect(viewport.scrollTop).toBe(1280);
    expect(row(20).style.transform).toBe('translateY(1280px)');
    expect(sizer.style.height).toBe('60000px');
    update({ items: [...items(-10, 10), ...items(0, 1000)] });
    expect(viewport.scrollTop).toBe(1880);
    expect(row(20).style.transform).toBe('translateY(1880px)');
  });

  it('should keep the end in view only after a scroll', () => {
    // With 50 pixels each, the rows fill the view.
    const { viewport, scroll, measure } = createList({ items: items(0, 4) });
    measure(() => 80);
    expect(viewport.scrollTop).toBe(0);
    scroll(120);
    measure(() => 100);
    expect(viewport.scrollTop).toBe(200);
  });

  it('should forget the heights of the rows that are gone', () => {
    const { scroller, measure, update } = createList();
    measure(() => 100);
    expect(scroller.view.total).toBe(100000);
    update({ items: items(2000, 4) });
    expect(scroller.view.total).toBe(200);
    expect(scroller.view.scrolls).toBe(false);
  });

  it('should start at the end and stay there with stickToEnd', () => {
    const { viewport, scroll, update } = createList({
      items: items(0, 100),
      stickToEnd: true,
    });
    expect(viewport.scrollTop).toBe(4800);
    update({ items: items(0, 102) });
    expect(viewport.scrollTop).toBe(4900);
    scroll(1000);
    update({ items: items(0, 104) });
    expect(viewport.scrollTop).toBe(1000);
  });

  it('should keep a row asked by the page until the user scrolls', () => {
    const { scroller, viewport, scroll, update } = createList();
    scroller.scrollToIndex(100, 'start');
    expect(viewport.scrollTop).toBe(5000);
    update({ items: items(-10, 1010) });
    expect(viewport.scrollTop).toBe(5500);
    scroller.scrollToEnd();
    update({ items: items(-10, 1030) });
    expect(viewport.scrollTop).toBe(51300);
    scroll(51300);
    update({ items: items(-10, 1050) });
    expect(viewport.scrollTop).toBe(51300);
  });

  it('should correct a smooth scroll when it ends', () => {
    const { scroller, viewport, measure } = createList();
    const scrollTo = vi.fn();
    viewport.scrollTo = scrollTo;
    scroller.scrollToIndex(4, 'start', 'smooth');
    expect(scrollTo).toHaveBeenCalledExactlyOnceWith({
      top: 200,
      behavior: 'smooth',
    });
    measure(() => 60);
    expect(viewport.scrollTop).toBe(0);
    viewport.dispatchEvent(new Event('scrollend'));
    expect(viewport.scrollTop).toBe(240);
  });

  it('should call the functions of the page as the view moves', () => {
    const { scroller, scroll, update } = createList();
    const rangeChange = vi.fn();
    const startReached = vi.fn();
    const endReached = vi.fn();
    scroller.listen({ rangeChange, startReached, endReached });
    scroll(1000);
    expect(rangeChange).toHaveBeenLastCalledWith({ start: 20, end: 24 });
    expect(startReached).not.toHaveBeenCalled();
    scroll(0);
    expect(startReached).toHaveBeenCalledOnce();
    update({ loading: true });
    scroll(49700);
    expect(endReached).not.toHaveBeenCalled();
    update({ loading: false });
    scroll(49800);
    expect(endReached).toHaveBeenCalledOnce();
    update({ items: items(0, 1010) });
    scroll(50300);
    expect(endReached).toHaveBeenCalledTimes(2);
  });

  it('should keep drawn the row with the focus', () => {
    const { viewport, row, drawn, scroll } = createList();
    const inner = document.createElement('button');
    inner.dataset['index'] = '0';
    row(2).append(inner);
    inner.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
    scroll(10000);
    expect(drawn().slice(0, 2)).toEqual([2, 196]);
    viewport.dispatchEvent(
      new FocusEvent('focusout', { relatedTarget: document.body }),
    );
    expect(drawn()[0]).toBe(196);
  });

  it('should preview other items without keeping them', () => {
    const { scroller, scroll } = createList();
    scroll(1000);
    const { view } = scroller;
    const next = scroller.preview({ ...base, items: items(500, 30) });
    expect(next.total).toBe(1500);
    expect(next.rows[0]).toEqual({ index: 16, key: 516, top: 800 });
    expect(scroller.view).toBe(view);
  });

  it('should stop following a list that leaves the page', () => {
    const { scroller, viewport, detach } = createList();
    const listener = vi.fn();
    scroller.subscribe(listener);
    detach();
    viewport.scrollTop = 1000;
    viewport.dispatchEvent(new Event('scroll'));
    scroller.scrollToEnd();
    expect(listener).not.toHaveBeenCalled();
    expect(vi.getTimerCount()).toBe(0);
  });
});
