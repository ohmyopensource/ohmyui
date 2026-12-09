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
 * @file virtual-list.ts
 * @description VirtualListComponent (`ohmyui-virtual-list`): a long list
 * that draws only the rows in view, measured as they are drawn, keeping the
 * place of the rows in view when rows above change or are added, with the
 * end that stays in view, events to load more rows, an empty state and a
 * frame like a card, in eight colors.
 */

import {
  ChangeDetectionStrategy,
  Component,
  ContentChild,
  DestroyRef,
  Directive,
  ElementRef,
  EventEmitter,
  InjectionToken,
  Injector,
  Input,
  NgZone,
  OnChanges,
  OnDestroy,
  OnInit,
  Output,
  SimpleChanges,
  TemplateRef,
  ViewChild,
  afterNextRender,
  computed,
  forwardRef,
  inject,
  signal,
} from '@angular/core';
import { NgClass, NgTemplateOutlet } from '@angular/common';
import { LucideIconData, LucideInbox } from '@lucide/angular';
import { EmptyStateComponent } from '../empty-state/empty-state';
import { OhmyuiI18n } from '../i18n/i18n';
import type { OhmyuiMessages } from '@ohmyopensource/ohmyui-core-js';
import { SpinnerComponent } from '../spinner/spinner';
import { VirtualItemDirective } from './virtual-item';
import type { VirtualItemContext } from './virtual-item';

/** Color of the focus, of the spinner and of the empty state. */
export type VirtualListVariant =
  | 'primary'
  | 'secondary'
  | 'tertiary'
  | 'success'
  | 'warning'
  | 'error'
  | 'info'
  | 'neutral';

/**
 * Place of a row after `scrollToIndex`: at the top, in the middle, at the
 * bottom, or the least scrolling that brings it in view (`auto`).
 */
export type VirtualListAlign = 'start' | 'center' | 'end' | 'auto';

/** Rows from `start` to `end`, `end` excluded. */
export interface VirtualListRange {
  /** Index of the first row. */
  start: number;
  /** Index after the last row. */
  end: number;
}

/** Component that measures the rows. */
interface VirtualRowHost {
  observeRow(element: HTMLElement, key: unknown): void;
  unobserveRow(element: HTMLElement): void;
}

/** Row asked by `scrollToIndex` or `scrollToEnd`, by its key. */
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

/** Row in view, kept in place when the rows change. */
type Anchor =
  { end: true } | { key: unknown; delta: number } | { scroll: PendingScroll };

const VIRTUAL_ROW_HOST = new InjectionToken<VirtualRowHost>('VirtualRowHost');

/** Distance from the end, in pixels, within which the list is at the end. */
const END_SLACK = 2;

/**
 * Time after the last correction, in milliseconds, after which a row asked
 * by `scrollToIndex` is no longer put back in its place.
 */
const PENDING_MS = 1000;

/** Time without scroll events after which a scroll has ended, in ms. */
const SCROLL_IDLE_MS = 150;

/** Registers a drawn row with the list, which measures it. */
@Directive({ selector: '[ohmyuiVirtualRow]', standalone: true })
class VirtualRowDirective implements OnInit, OnDestroy {
  private readonly host = inject(VIRTUAL_ROW_HOST);
  private readonly element: ElementRef<HTMLElement> = inject(ElementRef);

  /** Key of the item of the row. */
  @Input({ alias: 'ohmyuiVirtualRow', required: true }) key: unknown;

  ngOnInit(): void {
    this.host.observeRow(this.element.nativeElement, this.key);
  }

  ngOnDestroy(): void {
    this.host.unobserveRow(this.element.nativeElement);
  }
}

/**
 * A long list that draws only the rows in view, plus `overscan` rows on
 * each side: 10,000 items cost as much as the few on screen. Each row is
 * drawn by the template marked with `ohmyuiVirtualItem` (or
 * `itemTemplate`) and measured as it is drawn, so rows can have different
 * heights; the rows not measured yet take `itemSize`, then the average of
 * the measured ones. When the rows above the view change height, or rows
 * are added above, the rows in view stay where they are; with `stickToEnd`
 * the list starts at the end and stays there when rows are added, as a
 * chat. `startReached` and `endReached` say when the view is near the
 * start or the end, to load more rows; `rangeChange` gives the rows in
 * view; `scrollToIndex` and `scrollToEnd` scroll. The list is a
 * `role="list"` with each row in a `listitem` with its position and the
 * number of items, so screen readers know the size of the list; the row
 * with the focus stays drawn, and the list takes the focus to scroll with
 * the keyboard. Total height is limited by the browser to about 30 million
 * pixels.
 */
@Component({
  selector: 'ohmyui-virtual-list',
  standalone: true,
  imports: [
    NgClass,
    NgTemplateOutlet,
    EmptyStateComponent,
    SpinnerComponent,
    VirtualRowDirective,
  ],
  templateUrl: './virtual-list.html',
  styleUrl: './virtual-list.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: VIRTUAL_ROW_HOST,
      useExisting: forwardRef(() => VirtualListComponent),
    },
  ],
})
export class VirtualListComponent<T = unknown>
  implements OnChanges, VirtualRowHost
{
  private readonly i18n = inject(OhmyuiI18n);
  private readonly zone = inject(NgZone);
  private readonly injector = inject(Injector);

  /** Items, in order. */
  @Input() items: readonly T[] = [];
  /**
   * Property, or function, that gives the key of an item, so that a row
   * keeps its height when items are added before it; its index without.
   */
  @Input() itemKey: string | ((item: T, index: number) => unknown) = 'id';
  /**
   * Height of the rows before any is measured, in pixels; then the rows not
   * measured yet take the average height of the measured ones.
   */
  @Input() itemSize = 48;
  /** CSS height of the list. */
  @Input() height = '24rem';
  /** Rows drawn on each side of the view. */
  @Input() overscan = 4;
  /** Rows from the start or the end within which the events are emitted. */
  @Input() threshold = 5;
  /** Whether the list starts at the end and stays there as rows come. */
  @Input() stickToEnd = false;
  /** Whether more rows are loading, shown after the last one. */
  @Input() loading = false;
  /** Title of the empty state. */
  @Input() emptyTitle = '';
  /** Text of the empty state. */
  @Input() emptyDescription = '';
  /** Icon of the empty state, or `null` for none. */
  @Input() emptyIcon: LucideIconData | null = LucideInbox.icon;
  /** Color of the focus, of the spinner and of the empty state. */
  @Input() variant: VirtualListVariant = 'primary';
  /** Whether the list is in a frame like a card. */
  @Input() framed = false;
  /** Template of the rows, in place of the one marked in the content. */
  @Input() itemTemplate: TemplateRef<VirtualItemContext<T>> | null = null;
  /** Name of the list for screen readers. */
  @Input() ariaLabel = '';

  /** Emitted with the rows in view when they change. */
  @Output() rangeChange = new EventEmitter<VirtualListRange>();
  /** Emitted when the view comes near the start, after leaving it. */
  @Output() startReached = new EventEmitter<void>();
  /** Emitted when the view comes near the end, once for each length. */
  @Output() endReached = new EventEmitter<void>();

  @ContentChild(VirtualItemDirective)
  private projectedTemplate?: VirtualItemDirective;

  private readonly list = signal<readonly T[]>([]);
  private readonly inputs = signal(0);
  private readonly measured = signal(0);
  private readonly scrollTop = signal(0);
  private readonly viewportHeight = signal(0);
  private readonly focusKey = signal<unknown>(undefined);
  private readonly heights = new Map<unknown, number>();
  private measuredSum = 0;
  private readonly rows = new Map<HTMLElement, unknown>();
  private viewport: HTMLElement | null = null;
  private rowObserver: ResizeObserver | null = null;
  private detach: (() => void) | null = null;
  private pending: PendingScroll | null = null;
  private pendingTimer: ReturnType<typeof setTimeout> | null = null;
  private idleTimer: ReturnType<typeof setTimeout> | null = null;
  private atEnd = false;
  private lastRange: VirtualListRange = { start: -1, end: -1 };
  private endFor = -1;
  private startArmed = false;

  /** Keys of the items. */
  readonly keys = computed(() => {
    this.inputs();
    return this.list().map((item, index) => this.keyOf(item, index));
  });

  /** Index of each key. */
  private readonly indexes = computed(
    () => new Map(this.keys().map((key, index) => [key, index])),
  );

  /** Top of each row and height of all rows. */
  readonly layout = computed(() => {
    this.measured();
    this.inputs();
    const keys = this.keys();
    const estimate = this.heights.size
      ? this.measuredSum / this.heights.size
      : this.itemSize;
    const offsets = new Array<number>(keys.length + 1);
    offsets[0] = 0;
    for (let i = 0; i < keys.length; i++) {
      offsets[i + 1] = offsets[i] + (this.heights.get(keys[i]) ?? estimate);
    }
    return { offsets, total: offsets[keys.length] };
  });

  /** Rows in view. */
  readonly visible = computed<VirtualListRange>(() => {
    const { offsets } = this.layout();
    const count = this.list().length;
    if (count === 0) return { start: 0, end: 0 };
    const top = this.scrollTop();
    const bottom = top + Math.max(this.viewportHeight(), 1);
    const start = this.indexAt(offsets, top);
    let end = start + 1;
    while (end < count && offsets[end] < bottom) end++;
    return { start, end };
  });

  /** Indexes of the rows drawn, in order. */
  readonly drawn = computed(() => {
    this.inputs();
    const { start, end } = this.visible();
    const count = this.list().length;
    const overscan = Math.max(Math.round(this.overscan) || 0, 0);
    const from = Math.max(start - overscan, 0);
    const to = Math.min(end + overscan, count);
    const indexes: number[] = [];
    for (let i = from; i < to; i++) indexes.push(i);
    const focused = this.indexes().get(this.focusKey());
    if (focused !== undefined && (focused < from || focused >= to)) {
      indexes.splice(focused < from ? 0 : indexes.length, 0, focused);
    }
    return indexes;
  });

  /** Whether the rows are higher than the list, which then scrolls. */
  readonly scrolls = computed(
    () => this.layout().total > this.viewportHeight() + 1,
  );

  constructor() {
    inject(DestroyRef).onDestroy(() => {
      this.detach?.();
      this.rowObserver?.disconnect();
      this.setPending(null);
      if (this.idleTimer !== null) clearTimeout(this.idleTimer);
    });
  }

  @ViewChild('viewport')
  private set viewportRef(ref: ElementRef<HTMLElement> | undefined) {
    this.attach(ref?.nativeElement ?? null);
  }

  ngOnChanges(changes: SimpleChanges): void {
    const anchor = changes['items'] ? this.captureAnchor(true) : null;
    if (changes['items'] && this.items.length < this.endFor) this.endFor = -1;
    this.list.set(this.items ?? []);
    this.inputs.update((v) => v + 1);
    if (changes['items']) this.pruneHeights();
    afterNextRender(
      () => {
        this.applyLayout();
        this.restoreAnchor(anchor);
        this.report();
      },
      { injector: this.injector },
    );
  }

  /** Texts of the component in the current language. */
  get messages(): OhmyuiMessages['virtualList'] {
    return this.i18n.messages().virtualList;
  }

  /** CSS classes of the component. */
  get classes(): Record<string, boolean> {
    return {
      [`ohmyui-virtual-list--${this.variant}`]: true,
      'ohmyui-virtual-list--framed': this.framed,
    };
  }

  /** Name of the list. */
  get name(): string {
    return this.ariaLabel || this.messages.label;
  }

  /** Template of the rows. */
  get template(): TemplateRef<VirtualItemContext<T>> | null {
    return (
      this.itemTemplate ??
      (this.projectedTemplate?.template as
        TemplateRef<VirtualItemContext<T>> | undefined) ??
      null
    );
  }

  /** Key of an item. */
  keyOf(item: T, index: number): unknown {
    const key =
      typeof this.itemKey === 'function'
        ? this.itemKey(item, index)
        : item !== null && typeof item === 'object'
          ? (item as Record<string, unknown>)[this.itemKey]
          : undefined;
    return key ?? index;
  }

  /** Key of the item at an index. */
  keyAt(index: number): unknown {
    return this.keys()[index];
  }

  /** Top of the row at an index, in pixels. */
  offsetAt(index: number): number {
    return this.layout().offsets[index] ?? 0;
  }

  /** Context of the template of a row. */
  context(index: number): VirtualItemContext<T> {
    const items = this.list();
    return { $implicit: items[index], index, count: items.length };
  }

  /** Text of an item without a template. */
  textOf(index: number): string {
    const item = this.list()[index] as unknown;
    if (item !== null && typeof item === 'object') {
      const record = item as Record<string, unknown>;
      return String(record['title'] ?? record['label'] ?? '');
    }
    return item === undefined || item === null ? '' : String(item);
  }

  /**
   * Scrolls to the row at an index. The row is put back in its place while
   * the rows around it are measured or rows are added, until the user
   * scrolls.
   *
   * @param index Index of the row.
   * @param align Place of the row in the view.
   * @param behavior `smooth` to animate the scroll.
   */
  scrollToIndex(
    index: number,
    align: VirtualListAlign = 'auto',
    behavior: ScrollBehavior = 'auto',
  ): void {
    const count = this.list().length;
    if (!this.viewport || count === 0) return;
    const target = Math.min(Math.max(Math.round(index), 0), count - 1);
    this.scrollToPending({
      key: this.keys()[target],
      end: false,
      align,
      smooth: behavior === 'smooth',
    });
  }

  /**
   * Scrolls to the last row.
   *
   * @param behavior `smooth` to animate the scroll.
   */
  scrollToEnd(behavior: ScrollBehavior = 'auto'): void {
    if (!this.viewport || this.list().length === 0) return;
    this.scrollToPending({
      key: undefined,
      end: true,
      align: 'end',
      smooth: behavior === 'smooth',
    });
  }

  /** Measures a drawn row. */
  observeRow(element: HTMLElement, key: unknown): void {
    this.rows.set(element, key);
    this.rowObserver?.observe(element);
  }

  /** Stops measuring a row that is no longer drawn. */
  unobserveRow(element: HTMLElement): void {
    this.rows.delete(element);
    this.rowObserver?.unobserve(element);
  }

  /** Listens to the scroll, the focus and the size of the list. */
  private attach(viewport: HTMLElement | null): void {
    if (viewport === this.viewport) return;
    this.detach?.();
    this.detach = null;
    this.viewport = viewport;
    if (!viewport) return;
    this.viewportHeight.set(viewport.clientHeight);
    this.scrollTop.set(viewport.scrollTop);
    this.zone.runOutsideAngular(() => {
      const onScroll = () => this.onScroll();
      const onScrollEnd = () => this.onScrollEnd();
      const onFocusin = (event: FocusEvent) => this.onFocusin(event);
      const onFocusout = (event: FocusEvent) => this.onFocusout(event);
      const onUser = () => this.setPending(null);
      const user = ['wheel', 'touchstart', 'pointerdown', 'keydown'];
      viewport.addEventListener('scroll', onScroll, { passive: true });
      viewport.addEventListener('scrollend', onScrollEnd);
      viewport.addEventListener('focusin', onFocusin);
      viewport.addEventListener('focusout', onFocusout);
      for (const type of user) {
        viewport.addEventListener(type, onUser, { passive: true });
      }
      let resize: ResizeObserver | null = null;
      if (typeof ResizeObserver !== 'undefined') {
        resize = new ResizeObserver(() => this.onViewportResize());
        resize.observe(viewport);
        this.rowObserver ??= new ResizeObserver((entries) =>
          this.onRowsResize(entries),
        );
        for (const row of this.rows.keys()) this.rowObserver.observe(row);
      }
      this.detach = () => {
        viewport.removeEventListener('scroll', onScroll);
        viewport.removeEventListener('scrollend', onScrollEnd);
        viewport.removeEventListener('focusin', onFocusin);
        viewport.removeEventListener('focusout', onFocusout);
        for (const type of user) viewport.removeEventListener(type, onUser);
        resize?.disconnect();
      };
    });
    afterNextRender(
      () => {
        this.applyLayout();
        if (this.stickToEnd) this.scrollToEnd();
        this.report();
      },
      { injector: this.injector },
    );
  }

  /** Keeps the scroll position and the rows in view. */
  private onScroll(): void {
    const viewport = this.viewport;
    if (!viewport) return;
    this.scrollTop.set(viewport.scrollTop);
    this.report();
    // Browsers without the scrollend event: a pause ends the scroll.
    if (this.idleTimer !== null) clearTimeout(this.idleTimer);
    this.idleTimer = setTimeout(() => this.onScrollEnd(), SCROLL_IDLE_MS);
  }

  /**
   * Puts the row asked with smooth scrolling in its place, measured during
   * the animation, once the animation has ended.
   */
  private onScrollEnd(): void {
    if (this.idleTimer !== null) clearTimeout(this.idleTimer);
    this.idleTimer = null;
    const pending = this.pending;
    if (!pending?.smooth) return;
    this.applyLayout();
    this.restoreAnchor({ scroll: { ...pending, smooth: false } });
  }

  /** Keeps the row with the focus drawn. */
  private onFocusin(event: FocusEvent): void {
    const row = (event.target as Element).closest('[data-index]');
    if (row instanceof HTMLElement && this.rows.has(row)) {
      this.focusKey.set(this.rows.get(row));
    }
  }

  /** Forgets the row with the focus when the focus leaves the list. */
  private onFocusout(event: FocusEvent): void {
    const next = event.relatedTarget;
    if (!(next instanceof Node) || !this.viewport?.contains(next)) {
      this.focusKey.set(undefined);
    }
  }

  /** Follows the height of the list, at the end with `stickToEnd`. */
  private onViewportResize(): void {
    const viewport = this.viewport;
    if (!viewport) return;
    const wasAtEnd = this.atEnd;
    this.viewportHeight.set(viewport.clientHeight);
    if (this.stickToEnd && wasAtEnd) this.scrollToTarget(-1, 'end');
    this.report();
  }

  /** Keeps the heights of the rows drawn, and the rows in view in place. */
  private onRowsResize(entries: ResizeObserverEntry[]): void {
    const anchor = this.captureAnchor(false);
    let changed = false;
    for (const entry of entries) {
      const row = entry.target as HTMLElement;
      if (!row.isConnected || !this.rows.has(row)) continue;
      const box = entry.borderBoxSize?.[0];
      const height = box ? box.blockSize : row.offsetHeight;
      const key = this.rows.get(row);
      const before = this.heights.get(key);
      if (before !== height) {
        this.measuredSum += height - (before ?? 0);
        this.heights.set(key, height);
        changed = true;
      }
    }
    if (!changed) return;
    this.measured.update((v) => v + 1);
    this.applyLayout();
    this.restoreAnchor(anchor);
    this.report();
  }

  /** Row in view to keep in place, before the rows change. */
  private captureAnchor(itemsChange: boolean): Anchor | null {
    const viewport = this.viewport;
    if (!viewport || this.list().length === 0) return null;
    if (this.pending) return { scroll: this.pending };
    // Rows that change height keep the end in view; new rows only with
    // stickToEnd.
    if ((this.stickToEnd || !itemsChange) && this.isAtEnd()) {
      return { end: true };
    }
    const top = viewport.scrollTop;
    const { offsets } = this.layout();
    const index = this.indexAt(offsets, top);
    return { key: this.keys()[index], delta: top - offsets[index] };
  }

  /**
   * Puts the row kept in place back where it was. A row asked with smooth
   * scrolling is not moved during the animation, which would restart it.
   */
  private restoreAnchor(anchor: Anchor | null, start = false): void {
    const viewport = this.viewport;
    if (!viewport || !anchor) return;
    if ('scroll' in anchor && anchor.scroll.smooth && !start) return;
    if ('end' in anchor) {
      this.scrollToTarget(-1, 'end');
    } else if ('scroll' in anchor) {
      const { key, end, align, smooth } = anchor.scroll;
      const index = end ? -1 : this.indexes().get(key);
      if (index === undefined) return;
      this.setPending(anchor.scroll);
      this.scrollToTarget(index, align, smooth);
    } else {
      const index = this.indexes().get(anchor.key);
      if (index === undefined) return;
      this.setScrollTop(this.layout().offsets[index] + anchor.delta);
    }
  }

  /** Scrolls to a row asked by the page and keeps it in its place. */
  private scrollToPending(scroll: PendingScroll): void {
    this.applyLayout();
    this.restoreAnchor({ scroll }, true);
  }

  /**
   * Keeps, or forgets, the row asked by the page; it is forgotten after a
   * while without corrections.
   */
  private setPending(scroll: PendingScroll | null): void {
    if (this.pendingTimer !== null) clearTimeout(this.pendingTimer);
    this.pendingTimer = null;
    this.pending = scroll;
    if (!scroll) return;
    this.zone.runOutsideAngular(() => {
      this.pendingTimer = setTimeout(() => this.setPending(null), PENDING_MS);
    });
  }

  /** Scrolls a row, or the last one with -1, into its place. */
  private scrollToTarget(
    index: number,
    align: VirtualListAlign,
    smooth = false,
  ): void {
    const count = this.list().length;
    const target = index < 0 ? count - 1 : index;
    const top = this.targetTop(target, align);
    if (top === null) return;
    if (smooth) this.viewport?.scrollTo({ top, behavior: 'smooth' });
    else this.setScrollTop(top);
  }

  /** Scroll position that puts a row in its place, or null if in view. */
  private targetTop(index: number, align: VirtualListAlign): number | null {
    const viewport = this.viewport;
    const { offsets, total } = this.layout();
    if (!viewport || index < 0 || index >= offsets.length - 1) return null;
    const view = viewport.clientHeight;
    const top = offsets[index];
    const size = offsets[index + 1] - top;
    const current = viewport.scrollTop;
    let target: number;
    if (align === 'start') target = top;
    else if (align === 'end') target = top + size - view;
    else if (align === 'center') target = top + size / 2 - view / 2;
    else if (top < current) target = top;
    else if (top + size > current + view) target = top + size - view;
    else return null;
    return Math.min(Math.max(target, 0), Math.max(total - view, 0));
  }

  /** Scrolls the list now and keeps the position. */
  private setScrollTop(top: number): void {
    const viewport = this.viewport;
    if (!viewport) return;
    if (Math.abs(viewport.scrollTop - top) > 0.5) viewport.scrollTop = top;
    this.scrollTop.set(viewport.scrollTop);
  }

  /**
   * Writes the height of the rows and the place of the rows drawn now, so
   * that rows never overlap for a frame.
   */
  private applyLayout(): void {
    const viewport = this.viewport;
    if (!viewport) return;
    const { offsets, total } = this.layout();
    const sizer = viewport.firstElementChild as HTMLElement | null;
    if (sizer) sizer.style.height = `${total}px`;
    const indexes = this.indexes();
    for (const [row, key] of this.rows) {
      const index = indexes.get(key);
      if (index !== undefined) {
        row.style.transform = `translateY(${offsets[index]}px)`;
      }
    }
  }

  /** Emits the rows in view and the events of the start and the end. */
  private report(): void {
    this.atEnd = this.isAtEnd();
    const range = this.visible();
    const count = this.list().length;
    const threshold = Math.max(Math.round(this.threshold) || 0, 0);
    const changed =
      range.start !== this.lastRange.start || range.end !== this.lastRange.end;
    this.lastRange = range;
    const emitEnd =
      count > 0 &&
      !this.loading &&
      range.end >= count - threshold &&
      this.endFor !== count;
    if (emitEnd) this.endFor = count;
    let emitStart = false;
    if (range.start > threshold) this.startArmed = true;
    else if (this.startArmed && count > 0 && !this.loading) {
      this.startArmed = false;
      emitStart = true;
    }
    if (!changed && !emitEnd && !emitStart) return;
    this.zone.run(() => {
      if (changed) this.rangeChange.emit(range);
      if (emitStart) this.startReached.emit();
      if (emitEnd) this.endReached.emit();
    });
  }

  /** Whether the view is at the end of the rows. */
  private isAtEnd(): boolean {
    const viewport = this.viewport;
    if (!viewport) return false;
    const { total } = this.layout();
    const bottom = viewport.scrollTop + viewport.clientHeight;
    return bottom >= total - END_SLACK;
  }

  /** Index of the row at a position, by binary search. */
  private indexAt(offsets: number[], top: number): number {
    let low = 0;
    let high = offsets.length - 2;
    while (low < high) {
      const middle = (low + high + 1) >> 1;
      if (offsets[middle] <= top) low = middle;
      else high = middle - 1;
    }
    return Math.max(low, 0);
  }

  /** Forgets the heights of the items that are gone. */
  private pruneHeights(): void {
    if (this.heights.size <= this.list().length) return;
    const keys = new Set(this.keys());
    for (const [key, height] of this.heights) {
      if (keys.has(key)) continue;
      this.heights.delete(key);
      this.measuredSum -= height;
    }
  }
}
