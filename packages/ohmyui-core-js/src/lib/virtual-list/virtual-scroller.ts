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
 * @file virtual-scroller.ts
 * @description VirtualScroller: the state of a virtual list, which draws only
 * the rows in view. It measures the rows as they are drawn, keeps the rows in
 * view in place when rows above change or are added, stays at the end when
 * asked, scrolls to a row and says when the view is near the start or the end.
 * The component libraries draw its view and follow it with `subscribe()`.
 */

import {
  drawnRows,
  virtualItemKey,
  virtualRowAt,
  virtualScrollTop,
  visibleRows,
  type VirtualItemKey,
  type VirtualListAlign,
  type VirtualListRange,
} from './virtual-rows.js';

/** Options of a virtual list. */
export interface VirtualScrollerOptions<T> {
  /** Items, in order. */
  items: readonly T[];
  /** Property, or function, that gives the key of an item. */
  itemKey: VirtualItemKey<T>;
  /** Height of the rows before any is measured, in pixels. */
  itemSize: number;
  /** Rows drawn on each side of the view. */
  overscan: number;
  /** Rows from the start or the end within which the events are called. */
  threshold: number;
  /** Whether the list starts at the end and stays there as rows come. */
  stickToEnd: boolean;
  /** Whether more rows are loading: the events then wait. */
  loading: boolean;
}

/** Functions called as the view moves. */
export interface VirtualScrollerEvents {
  /** Called with the rows in view when they change. */
  rangeChange?: (range: VirtualListRange) => void;
  /** Called when the view comes near the start, after leaving it. */
  startReached?: () => void;
  /** Called when the view comes near the end, once for each length. */
  endReached?: () => void;
}

/** A row drawn. */
export interface VirtualRow {
  /** Position of the item, from 0. */
  index: number;
  /** Key of the item. */
  key: unknown;
  /** Distance of the row from the top of all the rows, in pixels. */
  top: number;
}

/** What a virtual list draws. */
export interface VirtualView<T> {
  /** Items of the rows. */
  items: readonly T[];
  /** Rows drawn, in order. */
  rows: readonly VirtualRow[];
  /** Height of all the rows, in pixels. */
  total: number;
  /** Rows in view. */
  visible: VirtualListRange;
  /** Whether the rows are higher than the list, which then scrolls. */
  scrolls: boolean;
}

/** Keys of the items, kept while the items are the same. */
interface KeyedItems<T> {
  items: readonly T[];
  itemKey: VirtualItemKey<T>;
  keys: readonly unknown[];
  indexes: ReadonlyMap<unknown, number>;
}

/** Items with the tops of their rows and the height of all of them. */
interface Layout<T> extends KeyedItems<T> {
  offsets: readonly number[];
}

/** Row asked by the page, by its key. */
interface PendingScroll {
  /** Key of the row; ignored for the end. */
  key: unknown;
  /** Whether the row is the last one, whatever it is. */
  end: boolean;
  /** Place of the row in the view. */
  align: VirtualListAlign;
  /** Whether the scroll is animated. */
  smooth: boolean;
}

/** What stays in place when the rows change. */
type Anchor =
  { end: true } | { key: unknown; delta: number } | { scroll: PendingScroll };

/** Distance from the end, in pixels, within which the list is at the end. */
const END_SLACK = 2;

/**
 * Time after the last correction, in milliseconds, after which a row asked by
 * the page is no longer put back in its place.
 */
const PENDING_MS = 1000;

/** Time without scroll events after which a scroll has ended, in ms. */
const SCROLL_IDLE_MS = 150;

/** Events of a user who scrolls, which end a scroll asked by the page. */
const USER_EVENTS = ['wheel', 'touchstart', 'pointerdown', 'keydown'];

/** Whether two views draw the same rows. */
function isSameView<T>(a: VirtualView<T>, b: VirtualView<T>): boolean {
  return (
    a.items === b.items &&
    a.total === b.total &&
    a.scrolls === b.scrolls &&
    a.visible.start === b.visible.start &&
    a.visible.end === b.visible.end &&
    a.rows.length === b.rows.length &&
    a.rows.every((row, i) => {
      const other = b.rows[i];
      return (
        row.index === other.index &&
        row.key === other.key &&
        row.top === other.top
      );
    })
  );
}

/**
 * State of a virtual list. `attach()` gives it the element that scrolls and
 * `observeRow()` each row drawn; `update()` changes the items and the options.
 * The rows not measured yet take the average height of the measured ones. A
 * change of `view` calls the functions of `subscribe()`.
 */
export class VirtualScroller<T> {
  private options: VirtualScrollerOptions<T>;
  private events: VirtualScrollerEvents = {};
  private keyed: KeyedItems<T> | null = null;
  private layout: Layout<T>;
  private current: VirtualView<T>;
  private readonly listeners = new Set<() => void>();
  private readonly heights = new Map<unknown, number>();
  private heightSum = 0;
  private readonly rows = new Map<HTMLElement, unknown>();
  private rowObserver: ResizeObserver | null = null;
  private viewport: HTMLElement | null = null;
  private scrollTop = 0;
  private viewHeight = 0;
  private focusKey: unknown = undefined;
  private pending: PendingScroll | null = null;
  private pendingTimer: ReturnType<typeof setTimeout> | undefined;
  private idleTimer: ReturnType<typeof setTimeout> | undefined;
  private atEnd = false;
  private lastRange: VirtualListRange = { start: -1, end: -1 };
  private endFor = -1;
  private startArmed = false;

  /**
   * Creates the state of a list that is not on the page yet.
   *
   * @param options Items and options of the list.
   */
  constructor(options: VirtualScrollerOptions<T>) {
    this.options = options;
    this.layout = this.place(options);
    this.current = this.draw(this.layout, options);
  }

  /** What the list draws. Every change makes a new object. */
  get view(): VirtualView<T> {
    return this.current;
  }

  /**
   * Calls a function after every change of the view.
   *
   * @param listener The function.
   * @returns A function that ends the calls.
   */
  readonly subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };

  /**
   * Sets the functions called as the view moves.
   *
   * @param events The functions.
   */
  listen(events: VirtualScrollerEvents): void {
    this.events = events;
  }

  /**
   * What the list would draw with other options, before `update()`.
   *
   * @param options Items and options of the list.
   */
  preview(options: VirtualScrollerOptions<T>): VirtualView<T> {
    return this.draw(this.place(options), options);
  }

  /**
   * Changes the items and the options. The rows in view stay in place, or the
   * end does with `stickToEnd`. Call `report()` after it, when the functions
   * of the page can run.
   *
   * @param options Items and options of the list.
   */
  update(options: VirtualScrollerOptions<T>): void {
    const itemsChange = options.items !== this.options.items;
    const anchor = itemsChange ? this.captureAnchor(true) : null;
    if (options.items.length < this.endFor) this.endFor = -1;
    this.options = options;
    this.layout = this.place(options);
    if (itemsChange && this.pruneHeights()) this.layout = this.place(options);
    this.applyLayout();
    this.restoreAnchor(anchor);
    // Fewer rows can leave the list at a lower position.
    if (this.viewport) this.scrollTop = this.viewport.scrollTop;
    this.refresh();
  }

  /**
   * Follows the element that scrolls, whose first child takes the height of
   * all the rows.
   *
   * @param viewport The element, on the page.
   * @returns A function that stops following it.
   */
  attach(viewport: HTMLElement): () => void {
    const onScroll = () => this.onScroll();
    const onScrollEnd = () => this.onScrollEnd();
    const onFocusIn = (event: FocusEvent) => this.onFocusIn(event);
    const onFocusOut = (event: FocusEvent) => this.onFocusOut(event);
    const onUser = () => this.setPending(null);
    viewport.addEventListener('scroll', onScroll, { passive: true });
    viewport.addEventListener('scrollend', onScrollEnd);
    viewport.addEventListener('focusin', onFocusIn);
    viewport.addEventListener('focusout', onFocusOut);
    for (const type of USER_EVENTS) {
      viewport.addEventListener(type, onUser, { passive: true });
    }

    let resize: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      resize = new ResizeObserver(() => this.onViewportResize());
      resize.observe(viewport);
      this.rowObserver = new ResizeObserver((entries) =>
        this.onRowsResize(entries),
      );
      for (const row of this.rows.keys()) this.rowObserver.observe(row);
    }

    this.viewport = viewport;
    this.viewHeight = viewport.clientHeight;
    this.scrollTop = viewport.scrollTop;
    this.applyLayout();
    if (this.options.stickToEnd) this.scrollToEnd();
    this.refresh();

    return () => {
      viewport.removeEventListener('scroll', onScroll);
      viewport.removeEventListener('scrollend', onScrollEnd);
      viewport.removeEventListener('focusin', onFocusIn);
      viewport.removeEventListener('focusout', onFocusOut);
      for (const type of USER_EVENTS) {
        viewport.removeEventListener(type, onUser);
      }
      resize?.disconnect();
      this.rowObserver?.disconnect();
      this.rowObserver = null;
      clearTimeout(this.idleTimer);
      this.setPending(null);
      this.viewport = null;
      this.focusKey = undefined;
      this.scrollTop = 0;
    };
  }

  /**
   * Measures a row as long as it is drawn.
   *
   * @param element Element of the row.
   * @param key Key of the item of the row.
   * @returns A function that stops measuring it.
   */
  observeRow(element: HTMLElement, key: unknown): () => void {
    this.rows.set(element, key);
    this.rowObserver?.observe(element);
    return () => {
      this.rows.delete(element);
      this.rowObserver?.unobserve(element);
    };
  }

  /**
   * Scrolls to the row at an index. The row is put back in its place while the
   * rows around it are measured or rows are added, until the user scrolls.
   *
   * @param index Index of the row, kept within the rows.
   * @param align Place of the row in the view.
   * @param behavior `smooth` to animate the scroll.
   */
  scrollToIndex(
    index: number,
    align: VirtualListAlign = 'auto',
    behavior: ScrollBehavior = 'auto',
  ): void {
    const { keys } = this.layout;
    const target = Math.min(Math.max(Math.round(index), 0), keys.length - 1);
    this.scrollTo({
      key: keys[target],
      end: false,
      align,
      smooth: behavior === 'smooth',
    });
  }

  /**
   * Scrolls to the last row, and stays there as `scrollToIndex()` does.
   *
   * @param behavior `smooth` to animate the scroll.
   */
  scrollToEnd(behavior: ScrollBehavior = 'auto'): void {
    this.scrollTo({
      key: undefined,
      end: true,
      align: 'end',
      smooth: behavior === 'smooth',
    });
  }

  /** Calls the functions of the page for the rows now in view. */
  report(): void {
    const count = this.options.items.length;
    // The height of the view is not known before the list is on the page.
    if (!this.viewport && count > 0) return;
    this.atEnd = this.isAtEnd();
    const { visible } = this.current;
    const ready = count > 0 && !this.options.loading;
    const threshold = Math.max(Math.round(this.options.threshold) || 0, 0);
    const moved =
      visible.start !== this.lastRange.start ||
      visible.end !== this.lastRange.end;
    this.lastRange = visible;

    const nearEnd = visible.end >= count - threshold;
    const endReached = ready && nearEnd && this.endFor !== count;
    if (endReached) this.endFor = count;

    const nearStart = visible.start <= threshold;
    const startReached = ready && nearStart && this.startArmed;
    if (!nearStart) this.startArmed = true;
    else if (startReached) this.startArmed = false;

    if (moved) this.events.rangeChange?.(visible);
    if (startReached) this.events.startReached?.();
    if (endReached) this.events.endReached?.();
  }

  /** Keys of the items, kept from the last time when nothing changed. */
  private keysOf(options: VirtualScrollerOptions<T>): KeyedItems<T> {
    const { items, itemKey } = options;
    if (this.keyed?.items === items && this.keyed.itemKey === itemKey) {
      return this.keyed;
    }
    const keys = items.map((item, i) => virtualItemKey(item, i, itemKey));
    const indexes = new Map(keys.map((key, index) => [key, index]));
    this.keyed = { items, itemKey, keys, indexes };
    return this.keyed;
  }

  /** Top of each row: the rows not measured take the average height. */
  private place(options: VirtualScrollerOptions<T>): Layout<T> {
    const keyed = this.keysOf(options);
    const average = this.heights.size
      ? this.heightSum / this.heights.size
      : options.itemSize;
    const offsets = [0];
    keyed.keys.forEach((key, index) => {
      offsets.push(offsets[index] + (this.heights.get(key) ?? average));
    });
    return { ...keyed, offsets };
  }

  /** View of the rows at the scroll position. */
  private draw(
    { items, keys, indexes, offsets }: Layout<T>,
    { overscan }: VirtualScrollerOptions<T>,
  ): VirtualView<T> {
    const total = offsets[items.length];
    const visible = visibleRows(offsets, {
      top: this.scrollTop,
      height: this.viewHeight,
    });
    const focused = indexes.get(this.focusKey);
    const drawn = drawnRows(visible, items.length, overscan, focused);
    return {
      items,
      rows: drawn.map((index) => ({
        index,
        key: keys[index],
        top: offsets[index],
      })),
      total,
      visible,
      scrolls: total > this.viewHeight + 1,
    };
  }

  /** Makes the view again, and says if it changed. */
  private refresh(): void {
    const view = this.draw(this.layout, this.options);
    if (isSameView(view, this.current)) return;
    this.current = view;
    for (const listener of this.listeners) listener();
  }

  /** Follows the scroll position. */
  private onScroll(): void {
    this.scrollTop = this.viewport?.scrollTop ?? 0;
    this.refresh();
    this.report();
    // Browsers without the scrollend event: a pause ends the scroll.
    clearTimeout(this.idleTimer);
    this.idleTimer = setTimeout(() => this.onScrollEnd(), SCROLL_IDLE_MS);
  }

  /**
   * Puts a row asked with smooth scrolling in its place, with the heights
   * measured during the animation, once the animation has ended.
   */
  private onScrollEnd(): void {
    clearTimeout(this.idleTimer);
    if (!this.pending?.smooth) return;
    this.applyLayout();
    this.restoreAnchor({ scroll: { ...this.pending, smooth: false } });
    this.refresh();
  }

  /** Keeps the row with the focus drawn. */
  private onFocusIn(event: FocusEvent): void {
    let element = event.target as HTMLElement | null;
    while (element && !this.rows.has(element)) element = element.parentElement;
    if (!element) return;
    this.focusKey = this.rows.get(element);
    this.refresh();
  }

  /** Forgets the row with the focus when the focus leaves the list. */
  private onFocusOut(event: FocusEvent): void {
    const next = event.relatedTarget;
    if (next instanceof Node && this.viewport?.contains(next)) return;
    this.focusKey = undefined;
    this.refresh();
  }

  /** Follows the height of the list, at the end with `stickToEnd`. */
  private onViewportResize(): void {
    if (!this.viewport) return;
    const wasAtEnd = this.atEnd;
    this.viewHeight = this.viewport.clientHeight;
    if (this.options.stickToEnd && wasAtEnd) this.scrollToTarget(-1, 'end');
    this.refresh();
    this.report();
  }

  /** Keeps the heights of the rows drawn, and the rows in view in place. */
  private onRowsResize(entries: ResizeObserverEntry[]): void {
    const anchor = this.captureAnchor(false);
    let changed = false;
    for (const entry of entries) {
      const row = entry.target as HTMLElement;
      if (!row.isConnected || !this.rows.has(row)) continue;
      const height = entry.borderBoxSize?.[0]?.blockSize ?? row.offsetHeight;
      const key = this.rows.get(row);
      const before = this.heights.get(key);
      if (before === height) continue;
      this.heightSum += height - (before ?? 0);
      this.heights.set(key, height);
      changed = true;
    }
    if (!changed) return;
    this.layout = this.place(this.options);
    this.applyLayout();
    this.restoreAnchor(anchor);
    this.refresh();
    this.report();
  }

  /** What to keep in place, before the rows change. */
  private captureAnchor(itemsChange: boolean): Anchor | null {
    const { keys, offsets } = this.layout;
    if (!this.viewport || keys.length === 0) return null;
    if (this.pending) return { scroll: this.pending };
    const top = this.viewport.scrollTop;
    // Rows that change height keep the end in view, unless the list has not
    // scrolled: it is at the end only until its rows are measured. New rows
    // keep it only with stickToEnd.
    const keepsEnd = this.options.stickToEnd || (!itemsChange && top > 0);
    if (keepsEnd && this.isAtEnd()) return { end: true };
    const index = virtualRowAt(offsets, top);
    return { key: keys[index], delta: top - offsets[index] };
  }

  /**
   * Puts back what stays in place. A row asked with smooth scrolling is not
   * moved during the animation, which would restart it.
   */
  private restoreAnchor(anchor: Anchor | null, start = false): void {
    if (!this.viewport || !anchor) return;
    const { indexes, offsets } = this.layout;
    if ('end' in anchor) {
      this.scrollToTarget(-1, 'end');
    } else if ('scroll' in anchor) {
      const { key, end, align, smooth } = anchor.scroll;
      const index = end ? -1 : indexes.get(key);
      if (index === undefined || (smooth && !start)) return;
      this.setPending(anchor.scroll);
      this.scrollToTarget(index, align, smooth);
    } else {
      const index = indexes.get(anchor.key);
      if (index === undefined) return;
      this.setScrollTop(offsets[index] + anchor.delta);
    }
  }

  /** Scrolls to a row asked by the page and keeps it in its place. */
  private scrollTo(scroll: PendingScroll): void {
    if (!this.viewport || this.options.items.length === 0) return;
    this.applyLayout();
    this.restoreAnchor({ scroll }, true);
    this.refresh();
  }

  /**
   * Keeps, or forgets, the row asked by the page; it is forgotten after a
   * while without corrections.
   */
  private setPending(scroll: PendingScroll | null): void {
    clearTimeout(this.pendingTimer);
    this.pending = scroll;
    if (!scroll) return;
    this.pendingTimer = setTimeout(() => this.setPending(null), PENDING_MS);
  }

  /** Scrolls a row, or the last one with -1, into its place. */
  private scrollToTarget(
    index: number,
    align: VirtualListAlign,
    smooth = false,
  ): void {
    if (!this.viewport) return;
    const { keys, offsets } = this.layout;
    const top = virtualScrollTop(
      offsets,
      index < 0 ? keys.length - 1 : index,
      align,
      { top: this.viewport.scrollTop, height: this.viewport.clientHeight },
    );
    if (top === null) return;
    if (smooth) this.viewport.scrollTo({ top, behavior: 'smooth' });
    else this.setScrollTop(top);
  }

  /** Scrolls the list now and keeps the position. */
  private setScrollTop(top: number): void {
    if (!this.viewport) return;
    if (Math.abs(this.viewport.scrollTop - top) > 0.5) {
      this.viewport.scrollTop = top;
    }
    this.scrollTop = this.viewport.scrollTop;
  }

  /**
   * Writes the height of all the rows and the place of the rows drawn at once,
   * so that the rows never overlap for a frame.
   */
  private applyLayout(): void {
    const { indexes, offsets } = this.layout;
    const sizer = this.viewport?.firstElementChild as HTMLElement | null;
    if (!sizer) return;
    sizer.style.height = `${offsets[offsets.length - 1]}px`;
    for (const [row, key] of this.rows) {
      const index = indexes.get(key);
      if (index === undefined) continue;
      row.style.transform = `translateY(${offsets[index]}px)`;
    }
  }

  /** Whether the view is at the end of the rows. */
  private isAtEnd(): boolean {
    if (!this.viewport) return false;
    const { offsets } = this.layout;
    const bottom = this.viewport.scrollTop + this.viewport.clientHeight;
    return bottom >= offsets[offsets.length - 1] - END_SLACK;
  }

  /** Forgets the heights of the items that are gone, if any. */
  private pruneHeights(): boolean {
    const { indexes } = this.layout;
    if (this.heights.size <= indexes.size) return false;
    for (const [key, height] of this.heights) {
      if (indexes.has(key)) continue;
      this.heights.delete(key);
      this.heightSum -= height;
    }
    return true;
  }
}
