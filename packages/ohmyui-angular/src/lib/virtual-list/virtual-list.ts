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
  Injector,
  Input,
  NgZone,
  OnChanges,
  OnDestroy,
  OnInit,
  Output,
  TemplateRef,
  ViewChild,
  afterNextRender,
  inject,
  signal,
} from '@angular/core';
import { NgClass, NgTemplateOutlet } from '@angular/common';
import { LucideIconData, LucideInbox } from '@lucide/angular';
import { EmptyStateComponent } from '../empty-state/empty-state';
import { OhmyuiI18n } from '../i18n/i18n';
import type {
  OhmyuiMessages,
  VirtualListAlign,
  VirtualListRange,
  VirtualScrollerOptions,
} from '@ohmyopensource/ohmyui-core-js';
import {
  VirtualScroller,
  virtualItemText,
} from '@ohmyopensource/ohmyui-core-js';
import { SpinnerComponent } from '../spinner/spinner';
import { VirtualItemDirective } from './virtual-item';
import type { VirtualItemContext } from './virtual-item';

export type {
  VirtualListAlign,
  VirtualListRange,
} from '@ohmyopensource/ohmyui-core-js';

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

/** Part of the state of a list that measures its rows. */
type RowMeter = Pick<VirtualScroller<unknown>, 'observeRow'>;

/** Measures a row as long as it is drawn. */
@Directive({ selector: '[ohmyuiVirtualRow]', standalone: true })
class VirtualRowDirective implements OnInit, OnDestroy {
  private readonly element: ElementRef<HTMLElement> = inject(ElementRef);
  private stop: (() => void) | null = null;

  /** Key of the item of the row. */
  @Input({ alias: 'ohmyuiVirtualRow', required: true }) key: unknown;
  /** State of the list of the row. */
  @Input({ required: true }) scroller!: RowMeter;

  ngOnInit(): void {
    const { nativeElement } = this.element;
    this.stop = this.scroller.observeRow(nativeElement, this.key);
  }

  ngOnDestroy(): void {
    this.stop?.();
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
})
export class VirtualListComponent<T = unknown> implements OnChanges {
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

  private viewport: HTMLElement | null = null;
  private detach: (() => void) | null = null;

  /** State of the list: the rows drawn and the scroll. */
  readonly scroller = new VirtualScroller<T>(this.options);
  /** What the list draws. */
  readonly view = signal(this.scroller.view);

  constructor() {
    this.scroller.subscribe(() => this.view.set(this.scroller.view));
    this.scroller.listen({
      rangeChange: (range) => this.zone.run(() => this.rangeChange.emit(range)),
      startReached: () => this.zone.run(() => this.startReached.emit()),
      endReached: () => this.zone.run(() => this.endReached.emit()),
    });
    inject(DestroyRef).onDestroy(() => this.detach?.());
  }

  @ViewChild('viewport')
  private set viewportRef(ref: ElementRef<HTMLElement> | undefined) {
    const viewport = ref?.nativeElement ?? null;
    if (viewport === this.viewport) return;
    this.detach?.();
    this.viewport = viewport;
    this.detach = viewport
      ? this.zone.runOutsideAngular(() => this.scroller.attach(viewport))
      : null;
    this.reportLater();
  }

  ngOnChanges(): void {
    this.zone.runOutsideAngular(() => this.scroller.update(this.options));
    this.reportLater();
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

  /** Context of the template of a row. */
  context(index: number): VirtualItemContext<T> {
    const { items } = this.view();
    return { $implicit: items[index], index, count: items.length };
  }

  /** Text of an item without a template. */
  textOf(index: number): string {
    return virtualItemText(this.view().items[index]);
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
    this.zone.runOutsideAngular(() =>
      this.scroller.scrollToIndex(index, align, behavior),
    );
  }

  /**
   * Scrolls to the last row.
   *
   * @param behavior `smooth` to animate the scroll.
   */
  scrollToEnd(behavior: ScrollBehavior = 'auto'): void {
    this.zone.runOutsideAngular(() => this.scroller.scrollToEnd(behavior));
  }

  /** Items and options of the state of the list. */
  private get options(): VirtualScrollerOptions<T> {
    return {
      items: this.items ?? [],
      itemKey: this.itemKey,
      itemSize: this.itemSize,
      overscan: this.overscan,
      threshold: this.threshold,
      stickToEnd: this.stickToEnd,
      loading: this.loading,
    };
  }

  /** Emits the changes of the view once the rows are on the page. */
  private reportLater(): void {
    afterNextRender(() => this.scroller.report(), { injector: this.injector });
  }
}
