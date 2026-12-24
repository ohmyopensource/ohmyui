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
 * @file virtual-list.spec.ts
 * @description Unit tests of VirtualListComponent: the rows drawn, the
 * scroll, the measured heights, the rows kept in place, the end that stays
 * in view, the events of the start and the end, the row with the focus,
 * the template, the empty state and the rows that load. The size of the
 * list and the measures of the rows are simulated, as jsdom has no layout.
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OhmyuiI18n } from '../i18n/i18n';
import { VirtualItemDirective } from './virtual-item';
import { VirtualListComponent } from './virtual-list';

interface Row {
  id: number;
  title: string;
}

const rows = (from: number, count: number): Row[] =>
  Array.from({ length: count }, (_, i) => ({
    id: from + i,
    title: `Row ${from + i}`,
  }));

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

  /** Reports a height for each target that passes the filter. */
  resize(height: (target: HTMLElement) => number | null): void {
    const entries = [...this.targets]
      .map((target) => ({ target, height: height(target as HTMLElement) }))
      .filter((entry) => entry.height !== null)
      .map(({ target, height }) => ({
        target,
        borderBoxSize: [{ blockSize: height, inlineSize: 100 }],
      }));
    this.callback(
      entries as unknown as ResizeObserverEntry[],
      this as unknown as ResizeObserver,
    );
  }
}

@Component({
  standalone: true,
  imports: [VirtualListComponent, VirtualItemDirective],
  template: `
    <ohmyui-virtual-list [items]="items" [itemSize]="50">
      <ng-template
        ohmyuiVirtualItem
        let-item
        let-index="index"
        let-count="count"
      >
        <b class="custom">{{ item.title }} {{ index + 1 }}/{{ count }}</b>
      </ng-template>
    </ohmyui-virtual-list>
  `,
})
class HostComponent {
  items: Row[] = rows(0, 3);
}

describe('VirtualListComponent', () => {
  let fixture: ComponentFixture<VirtualListComponent<Row>>;
  const scrollTops = new WeakMap<Element, number>();

  function query<T extends Element = HTMLElement>(selector: string): T {
    return fixture.nativeElement.querySelector(selector);
  }

  function drawn(): number[] {
    return Array.from(
      fixture.nativeElement.querySelectorAll('[role="listitem"]'),
      (row: HTMLElement) => Number(row.dataset['index']),
    );
  }

  async function set(inputs: Record<string, unknown>): Promise<void> {
    for (const [name, value] of Object.entries(inputs)) {
      fixture.componentRef.setInput(name, value);
    }
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  }

  /** Scrolls as the user does, with the wheel. */
  async function scroll(top: number): Promise<void> {
    const viewport = query('.ohmyui-virtual-list__viewport');
    viewport.dispatchEvent(new Event('wheel'));
    viewport.scrollTop = top;
    viewport.dispatchEvent(new Event('scroll'));
    fixture.detectChanges();
    await fixture.whenStable();
  }

  /** Observer of the rows. */
  function rowObserver(): FakeResizeObserver {
    return FakeResizeObserver.instances.find((o) =>
      [...o.targets].some((t) => t.matches('[role="listitem"]')),
    ) as FakeResizeObserver;
  }

  async function measure(height: (index: number) => number): Promise<void> {
    rowObserver().resize((target) =>
      target.matches('[role="listitem"]')
        ? height(Number(target.dataset['index']))
        : null,
    );
    fixture.detectChanges();
    await fixture.whenStable();
  }

  beforeEach(async () => {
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
    fixture = TestBed.createComponent(VirtualListComponent<Row>);
    await set({ items: rows(0, 1000), itemSize: 50 });
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    TestBed.inject(OhmyuiI18n).setLocale('en');
  });

  it('should draw only the rows in view and around it', () => {
    const list = query('[role="list"]');
    expect(list.getAttribute('aria-label')).toBe('List');
    expect(list.getAttribute('tabindex')).toBe('0');
    expect(drawn()).toEqual([0, 1, 2, 3, 4, 5, 6, 7]);
    const row = query('[role="listitem"][data-index="3"]');
    expect(row.getAttribute('aria-posinset')).toBe('4');
    expect(row.getAttribute('aria-setsize')).toBe('1000');
    expect(row.style.transform).toBe('translateY(150px)');
    expect(row.textContent?.trim()).toBe('Row 3');
    expect(query('.ohmyui-virtual-list__sizer').style.height).toBe('50000px');
  });

  it('should draw the rows of the new view after a scroll', async () => {
    await scroll(1000);
    expect(drawn()).toEqual([16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27]);
    const { visible } = fixture.componentInstance.view();
    expect(visible).toEqual({ start: 20, end: 24 });
  });

  it('should place the rows by their measured height', async () => {
    await measure((index) => (index === 1 ? 120 : 50));
    const top = (index: number) =>
      query(`[data-index="${index}"]`).style.transform;
    expect(top(1)).toBe('translateY(50px)');
    expect(top(2)).toBe('translateY(170px)');
    // The other 992 rows take the average of the 8 measured: 58.75.
    expect(query('.ohmyui-virtual-list__sizer').style.height).toBe('58750px');
  });

  it('should keep the rows in view in place', async () => {
    await scroll(1000);
    // Rows 16 to 19 measure 80, 20 to 27 measure 50: the rows not measured
    // take the average, 60, and row 20 moves to 16 × 60 + 4 × 80.
    await measure((index) => (index < 20 ? 80 : 50));
    expect(query('.ohmyui-virtual-list__viewport').scrollTop).toBe(1280);

    await set({ items: [...rows(-10, 10), ...rows(0, 1000)] });
    expect(query('.ohmyui-virtual-list__viewport').scrollTop).toBe(1880);
    expect(fixture.componentInstance.view().visible.start).toBe(30);
  });

  it('should keep the end in view when the last rows change height', async () => {
    await scroll(49800);
    await measure((index) => (index >= 990 ? 80 : 50));
    const viewport = query('.ohmyui-virtual-list__viewport');
    const { total } = fixture.componentInstance.view();
    expect(total).toBeGreaterThan(50000);
    expect(viewport.scrollTop).toBe(total - 200);
  });

  it('should start at the end and stay there with stickToEnd', async () => {
    fixture = TestBed.createComponent(VirtualListComponent<Row>);
    await set({ items: rows(0, 100), itemSize: 50, stickToEnd: true });
    const viewport = query('.ohmyui-virtual-list__viewport');
    expect(viewport.scrollTop).toBe(4800);
    expect(drawn().at(-1)).toBe(99);

    await set({ items: rows(0, 102) });
    expect(viewport.scrollTop).toBe(4900);

    await scroll(1000);
    await set({ items: rows(0, 104) });
    expect(viewport.scrollTop).toBe(1000);
  });

  it('should emit the rows in view and the start and the end', async () => {
    const list = fixture.componentInstance;
    const ranges: string[] = [];
    let starts = 0;
    let ends = 0;
    list.rangeChange.subscribe((r) => ranges.push(`${r.start}-${r.end}`));
    list.startReached.subscribe(() => starts++);
    list.endReached.subscribe(() => ends++);

    await scroll(1000);
    expect(ranges.at(-1)).toBe('20-24');
    await scroll(0);
    expect(starts).toBe(1);
    await scroll(49700);
    await scroll(49800);
    expect(ends).toBe(1);
    await set({ items: rows(0, 1010) });
    await scroll(50300);
    expect(ends).toBe(2);
  });

  it('should keep drawn the row with the focus', async () => {
    const row = query('[data-index="2"]');
    row.tabIndex = -1;
    row.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
    await scroll(10000);
    expect(drawn()).toEqual([
      2, 196, 197, 198, 199, 200, 201, 202, 203, 204, 205, 206, 207,
    ]);
    query('.ohmyui-virtual-list__viewport').dispatchEvent(
      new FocusEvent('focusout', { relatedTarget: document.body }),
    );
    fixture.detectChanges();
    expect(drawn()[0]).toBe(196);
  });

  it('should scroll to a row', async () => {
    const list = fixture.componentInstance;
    const viewport = query('.ohmyui-virtual-list__viewport');
    list.scrollToIndex(100, 'start');
    expect(viewport.scrollTop).toBe(5000);
    list.scrollToIndex(100, 'end');
    expect(viewport.scrollTop).toBe(4850);
    list.scrollToIndex(100, 'center');
    expect(viewport.scrollTop).toBe(4925);
    list.scrollToIndex(101);
    expect(viewport.scrollTop).toBe(4925);
    list.scrollToEnd();
    expect(viewport.scrollTop).toBe(49800);
  });

  it('should keep a row asked by the page as rows are added', async () => {
    const list = fixture.componentInstance;
    const viewport = query('.ohmyui-virtual-list__viewport');
    list.scrollToIndex(100, 'start');
    await set({ items: [...rows(-10, 10), ...rows(0, 1000)] });
    expect(viewport.scrollTop).toBe(5500);
    list.scrollToEnd();
    await set({ items: rows(0, 1020) });
    expect(viewport.scrollTop).toBe(50800);
  });

  it('should draw the rows with the template', async () => {
    const host = TestBed.createComponent(HostComponent);
    host.detectChanges();
    await host.whenStable();
    const custom = host.nativeElement.querySelectorAll('.custom');
    expect(custom.length).toBe(3);
    expect(custom[1].textContent).toBe('Row 1 2/3');
  });

  it('should show an empty state and the rows that load', async () => {
    await set({ items: [] });
    expect(query('[role="list"]')).toBeNull();
    expect(query('ohmyui-empty-state').textContent).toContain(
      'Nothing to show',
    );
    await set({ loading: true });
    const list = query('[role="list"]');
    expect(list.getAttribute('aria-busy')).toBe('true');
    expect(
      query('.ohmyui-virtual-list__loading').getAttribute('aria-hidden'),
    ).toBe('true');
    TestBed.inject(OhmyuiI18n).setLocale('it');
    fixture.detectChanges();
    expect(query('.ohmyui-virtual-list__status').textContent?.trim()).toBe(
      'Caricamento di altri elementi',
    );
  });
});
