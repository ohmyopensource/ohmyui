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
 * @file virtual-list.spec.tsx
 * @description Unit tests of VirtualList: the rows drawn, the scroll, the
 * measured heights, the rows kept in place, the end that stays in view, the
 * callbacks, the functions that scroll, the row with the focus, new items, the
 * empty state, the rows that load, the classes, the texts and the refs. The
 * size of the list and the measures of the rows are simulated, as jsdom has no
 * layout.
 */

import { StrictMode, createRef } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render } from '@testing-library/react';
import { OhmyuiI18nProvider } from '../i18n/i18n.js';
import {
  OhmyuiVirtualList,
  type OhmyuiVirtualListHandle,
  type OhmyuiVirtualListProps,
} from './virtual-list.js';

interface Item {
  id: number;
  title: string;
}

const items = (from: number, count: number): Item[] =>
  Array.from({ length: count }, (_, i) => ({
    id: from + i,
    title: `Row ${from + i}`,
  }));
const thousand = items(0, 1000);

/** ResizeObserver whose measures the test gives. */
class FakeResizeObserver {
  static instances: FakeResizeObserver[] = [];
  readonly targets = new Set<HTMLElement>();

  constructor(readonly callback: ResizeObserverCallback) {
    FakeResizeObserver.instances.push(this);
  }

  observe(target: HTMLElement): void {
    this.targets.add(target);
  }

  unobserve(target: HTMLElement): void {
    this.targets.delete(target);
  }

  disconnect(): void {
    this.targets.clear();
  }
}

/** Reports the height of each row drawn, from its position. */
function measure(height: (index: number) => number): void {
  const observer = FakeResizeObserver.instances.find(({ targets }) =>
    [...targets].some((target) => target.matches('[role="listitem"]')),
  ) as FakeResizeObserver;
  const entries = [...observer.targets].map((target) => ({
    target,
    borderBoxSize: [
      { blockSize: height(Number(target.dataset['index'])), inlineSize: 100 },
    ],
  }));
  act(() =>
    observer.callback(
      entries as unknown as ResizeObserverEntry[],
      observer as unknown as ResizeObserver,
    ),
  );
}

/** Renders a list and returns functions that read its parts. */
function renderList(
  props: OhmyuiVirtualListProps<Item> = {},
  locale: 'en' | 'it' = 'en',
) {
  const ui = (next: OhmyuiVirtualListProps<Item>) => (
    <OhmyuiI18nProvider locale={locale}>
      <OhmyuiVirtualList items={thousand} itemSize={50} {...next} />
    </OhmyuiI18nProvider>
  );
  const { container, rerender } = render(ui(props));
  const query = (selector: string) =>
    container.querySelector<HTMLElement>(selector) as HTMLElement;
  const viewport = () => query('.ohmyui-virtual-list__viewport');
  const rows = () =>
    Array.from(container.querySelectorAll<HTMLElement>('[role="listitem"]'));
  return {
    query,
    viewport,
    rows,
    /** Positions of the rows drawn. */
    drawn: () => rows().map((row) => Number(row.dataset['index'])),
    /** Scrolls as the user does, with the wheel. */
    scroll: (top: number) => {
      fireEvent(viewport(), new Event('wheel'));
      viewport().scrollTop = top;
      fireEvent.scroll(viewport());
    },
    update: (next: OhmyuiVirtualListProps<Item>) => rerender(ui(next)),
  };
}

describe('VirtualList', () => {
  const scrollTops = new WeakMap<Element, number>();

  beforeEach(() => {
    FakeResizeObserver.instances = [];
    vi.stubGlobal('ResizeObserver', FakeResizeObserver);
    vi.spyOn(Element.prototype, 'clientHeight', 'get').mockImplementation(
      function (this: Element) {
        return this.classList.contains('ohmyui-virtual-list__viewport')
          ? 200
          : 0;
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
    cleanup();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('should draw only the rows in view and around it', () => {
    const { query, viewport, rows, drawn, scroll } = renderList();
    expect(viewport().getAttribute('role')).toBe('list');
    expect(viewport().getAttribute('aria-label')).toBe('List');
    expect(viewport().tabIndex).toBe(0);
    expect(viewport().style.height).toBe('24rem');
    expect(drawn()).toEqual([0, 1, 2, 3, 4, 5, 6, 7]);
    const row = rows()[3];
    expect(row.getAttribute('aria-posinset')).toBe('4');
    expect(row.getAttribute('aria-setsize')).toBe('1000');
    expect(row.style.transform).toBe('translateY(150px)');
    expect(row.textContent).toBe('Row 3');
    expect(query('.ohmyui-virtual-list__sizer').style.height).toBe('50000px');
    scroll(1000);
    expect(drawn()).toEqual([16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27]);
  });

  it('should work in the strict mode of React', () => {
    const { container } = render(
      <StrictMode>
        <OhmyuiVirtualList items={items(0, 100)} itemSize={50} stickToEnd />
      </StrictMode>,
    );
    const rows = container.querySelectorAll('[role="listitem"]');
    expect(rows.length).toBe(8);
    expect(rows[7].textContent).toBe('Row 99');
    expect(rows[7].className).toBe(
      'ohmyui-virtual-list__item ohmyui-virtual-list__item--last',
    );
  });

  it('should keep the rows in view in place', () => {
    const { query, viewport, scroll, update } = renderList();
    scroll(1000);
    // Rows 16 to 19 measure 80, 20 to 27 measure 50: the rows not measured
    // take the average, 60, and row 20 moves to 16 × 60 + 4 × 80.
    measure((index) => (index < 20 ? 80 : 50));
    expect(viewport().scrollTop).toBe(1280);
    expect(query('[data-index="20"]').style.transform).toBe(
      'translateY(1280px)',
    );
    update({ items: [...items(-10, 10), ...thousand] });
    expect(viewport().scrollTop).toBe(1880);
    expect(query('[data-index="30"]').textContent).toBe('Row 20');
    expect(query('[data-index="30"]').style.transform).toBe(
      'translateY(1880px)',
    );
  });

  it('should start at the end and stay there with stickToEnd', () => {
    const props = { items: items(0, 100), stickToEnd: true };
    const { viewport, drawn, scroll, update } = renderList(props);
    expect(viewport().scrollTop).toBe(4800);
    expect(drawn().at(-1)).toBe(99);
    update({ ...props, items: items(0, 102) });
    expect(viewport().scrollTop).toBe(4900);
    expect(drawn().at(-1)).toBe(101);
    scroll(1000);
    update({ ...props, items: items(0, 104) });
    expect(viewport().scrollTop).toBe(1000);
  });

  it('should call the functions of the page as the view moves', () => {
    const onRangeChange = vi.fn();
    const onStartReached = vi.fn();
    const onEndReached = vi.fn();
    const props = { onRangeChange, onStartReached, onEndReached };
    const { scroll, update } = renderList(props);
    expect(onRangeChange).toHaveBeenCalledExactlyOnceWith({ start: 0, end: 4 });
    scroll(1000);
    expect(onRangeChange).toHaveBeenLastCalledWith({ start: 20, end: 24 });
    scroll(0);
    expect(onStartReached).toHaveBeenCalledOnce();
    scroll(49700);
    scroll(49800);
    expect(onEndReached).toHaveBeenCalledOnce();
    update({ ...props, items: items(0, 1010) });
    scroll(50300);
    expect(onEndReached).toHaveBeenCalledTimes(2);
  });

  it('should give the functions that scroll', () => {
    const handle = createRef<OhmyuiVirtualListHandle>();
    const { viewport, drawn } = renderList({ handleRef: handle });
    act(() => handle.current?.scrollToIndex(100, 'start'));
    expect(viewport().scrollTop).toBe(5000);
    expect(drawn()).toContain(100);
    act(() => handle.current?.scrollToIndex(100, 'center'));
    expect(viewport().scrollTop).toBe(4925);
    act(() => handle.current?.scrollToIndex(101));
    expect(viewport().scrollTop).toBe(4925);
    act(() => handle.current?.scrollToEnd());
    expect(viewport().scrollTop).toBe(49800);
    expect(drawn().at(-1)).toBe(999);
  });

  it('should keep drawn the row with the focus', () => {
    const { rows, drawn, scroll } = renderList({
      renderItem: ({ title }) => <button type="button">{title}</button>,
    });
    const button = rows()[2].querySelector('button');
    act(() => button?.focus());
    scroll(10000);
    expect(drawn().slice(0, 2)).toEqual([2, 196]);
    expect(document.activeElement).toBe(button);
    act(() => button?.blur());
    expect(drawn()[0]).toBe(196);
  });

  it('should draw new items at once, never the old ones again', () => {
    const { rows, update } = renderList({ items: items(0, 3) });
    const renderItem = vi.fn(({ title }: Item, index: number) => (
      <b>{`${title}, ${index}`}</b>
    ));
    const renamed = items(0, 3).map((item) => ({
      ...item,
      title: item.title.toUpperCase(),
    }));
    update({ items: renamed, renderItem });
    expect(rows().map(({ textContent }) => textContent)).toEqual([
      'ROW 0, 0',
      'ROW 1, 1',
      'ROW 2, 2',
    ]);
    const drawn = renderItem.mock.calls.map(([item]) => item);
    expect(drawn.every((item) => renamed.includes(item))).toBe(true);
  });

  it('should show an empty state and the rows that load', () => {
    const { query, viewport, drawn, update } = renderList(
      { items: [], emptyActions: <button type="button">Add</button> },
      'it',
    );
    expect(viewport()).toBeNull();
    expect(query('ohmyui-empty-state').textContent).toContain(
      'Niente da mostrare',
    );
    expect(query('ohmyui-empty-state button').textContent).toBe('Add');
    update({ items: [], loading: true });
    expect(viewport().getAttribute('aria-busy')).toBe('true');
    expect(viewport().hasAttribute('tabindex')).toBe(false);
    const loading = query('.ohmyui-virtual-list__loading');
    expect(loading.getAttribute('aria-hidden')).toBe('true');
    expect(query('.ohmyui-virtual-list__status').textContent).toBe(
      'Caricamento di altri elementi',
    );
    update({});
    expect(drawn()).toEqual([0, 1, 2, 3, 4, 5, 6, 7]);
    expect(query('.ohmyui-virtual-list__status').textContent).toBe('');
  });

  it('should set the classes and the ref', () => {
    const ref = createRef<HTMLDivElement>();
    const { query, viewport } = renderList({
      ref,
      variant: 'info',
      framed: true,
    });
    expect(ref.current).toBe(viewport());
    expect(query('ohmyui-virtual-list > div').className).toBe(
      'ohmyui-virtual-list ohmyui-virtual-list--info ohmyui-virtual-list--framed',
    );
  });
});
