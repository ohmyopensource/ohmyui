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
 * @file carousel.ts
 * @description CarouselComponent (`ohmyui-carousel`): slides in a row that
 * scrolls and snaps, swiped on touch screens, with arrows, dots, one or
 * more slides in view, looping and automatic rotation that stops on focus,
 * as in the WAI-ARIA carousel pattern.
 */

import {
  AfterContentInit,
  ChangeDetectionStrategy,
  Component,
  ContentChildren,
  DestroyRef,
  ElementRef,
  EventEmitter,
  Injector,
  Input,
  OnChanges,
  Output,
  QueryList,
  SimpleChanges,
  ViewChild,
  afterNextRender,
  inject,
  signal,
} from '@angular/core';
import { NgClass } from '@angular/common';
import {
  LucideChevronLeft,
  LucideChevronRight,
  LucideDynamicIcon,
  LucideIconData,
  LucidePause,
  LucidePlay,
} from '@lucide/angular';
import { OhmyuiI18n, interpolate } from '../i18n/i18n';
import type {
  CarouselOptions,
  OhmyuiMessages,
} from '@ohmyopensource/ohmyui-core-js';
import { CarouselScroller } from '@ohmyopensource/ohmyui-core-js';
import { CarouselSlideComponent } from './carousel-slide';

/** Color of the current dot and of the focus. */
export type CarouselVariant =
  | 'primary'
  | 'secondary'
  | 'tertiary'
  | 'success'
  | 'warning'
  | 'error'
  | 'info'
  | 'neutral';

/** Where the arrows are: over the sides of the slides, or under them. */
export type CarouselArrowPlacement = 'sides' | 'below';

/**
 * Slides in a row. Each `ohmyui-carousel-slide` takes the width of the
 * row, or a part of it with `perView`; the row scrolls and snaps to the
 * slides, so it can be swiped. The arrows and the dots move by one
 * position, Left and Right do it on the focused row, and a live region
 * says which slide is shown. `loop` goes from the last position to the
 * first. With `autoplay` the slides change by themselves, wrapping at the
 * end: the rotation pauses while the pointer is over the carousel and
 * stops when the focus enters it or when the user asks for less motion; a
 * button before the slides starts and stops it.
 */
@Component({
  selector: 'ohmyui-carousel',
  standalone: true,
  imports: [NgClass, LucideDynamicIcon],
  templateUrl: './carousel.html',
  styleUrl: './carousel.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CarouselComponent implements AfterContentInit, OnChanges {
  private readonly i18n = inject(OhmyuiI18n);
  private readonly destroyRef = inject(DestroyRef);
  private readonly injector = inject(Injector);
  private ready = false;

  /** Name of the carousel for screen readers, as "Featured courses". */
  @Input() label = '';
  /** Number of slides in view. */
  @Input() perView = 1;
  /** Position shown first, from 0. */
  @Input() index = 0;
  /** Whether the arrows go from the last position to the first. */
  @Input() loop = false;
  /** Time between two slides when they change by themselves, in ms. */
  @Input() autoplay = 0;
  /** Whether the arrows show. */
  @Input() arrows = true;
  /**
   * Where the arrows are: over the sides of the slides, or under them, at
   * the end of the dots, so they cover no content.
   */
  @Input() arrowPlacement: CarouselArrowPlacement = 'sides';
  /** Whether the dots show. */
  @Input() indicators = true;
  /** Color of the current dot and of the focus. */
  @Input() variant: CarouselVariant = 'primary';

  /** Emitted with the new position. */
  @Output() indexChange = new EventEmitter<number>();

  @ContentChildren(CarouselSlideComponent)
  private slideList = new QueryList<CarouselSlideComponent>();

  @ViewChild('track', { static: true })
  private trackRef!: ElementRef<HTMLElement>;

  private readonly scroller = new CarouselScroller(this.options);
  private readonly view = signal(this.scroller.view);

  readonly previousIcon: LucideIconData = LucideChevronLeft.icon;
  readonly nextIcon: LucideIconData = LucideChevronRight.icon;
  readonly playIcon: LucideIconData = LucidePlay.icon;
  readonly pauseIcon: LucideIconData = LucidePause.icon;

  constructor() {
    this.scroller.subscribe(() => this.view.set(this.scroller.view));
    this.scroller.listen((index) => this.indexChange.emit(index));
    afterNextRender(
      () => {
        const detach = this.scroller.attach(this.trackRef.nativeElement);
        this.ready = true;
        this.destroyRef.onDestroy(detach);
      },
      { injector: this.injector },
    );
  }

  ngOnChanges(changes: SimpleChanges): void {
    this.scroller.update(this.options);
    if (!changes['index']) return;
    if (!this.ready) this.scroller.show(this.index);
    else if (this.index !== this.current) this.goTo(this.index, false);
  }

  ngAfterContentInit(): void {
    this.followSlides();
    const subscription = this.slideList.changes.subscribe(() =>
      this.followSlides(),
    );
    this.destroyRef.onDestroy(() => subscription.unsubscribe());
  }

  /** Position shown, from 0: the first slide in view. */
  get current(): number {
    return this.view().current;
  }

  /** Number of positions: the slides less those in view, plus one. */
  get positions(): number {
    return this.view().positions;
  }

  /** Whether the slides change by themselves. */
  get playing(): boolean {
    return this.view().playing;
  }

  /** Text of the live region. */
  get announcement(): string {
    const { announced } = this.view();
    if (announced === null) return '';
    return interpolate(this.messages.status, {
      index: announced + 1,
      count: this.slideList.length,
    });
  }

  /** Texts of the component in the current language. */
  get messages(): OhmyuiMessages['carousel'] {
    return this.i18n.messages().carousel;
  }

  /** The positions, from 0. */
  get pages(): number[] {
    return Array.from({ length: this.positions }, (_, i) => i);
  }

  /** Whether the previous arrow can be used. */
  get canPrevious(): boolean {
    return this.loop || this.current > 0;
  }

  /** Whether the next arrow can be used. */
  get canNext(): boolean {
    return this.loop || this.current < this.positions - 1;
  }

  /** CSS classes of the carousel. */
  get classes(): Record<string, boolean> {
    return {
      [`ohmyui-carousel--${this.variant}`]: true,
      'ohmyui-carousel--arrows-below': this.arrowPlacement === 'below',
    };
  }

  /** Name of a dot. */
  dotLabel(page: number): string {
    return interpolate(this.messages.goTo, { index: page + 1 });
  }

  /** Shows the previous position. */
  previous(): void {
    this.scroller.previous();
  }

  /** Shows the next position. */
  next(): void {
    this.scroller.next();
  }

  /**
   * Shows a position. Out of range, it wraps with `loop` and stops at the
   * ends without it.
   *
   * @param index Position, from 0.
   * @param announce Whether the live region says the new slide.
   */
  goTo(index: number, announce = true): void {
    this.scroller.goTo(index, announce);
  }

  /** Starts or stops the automatic rotation. */
  toggleRotation(): void {
    this.scroller.toggleRotation();
  }

  /** Pauses the rotation while the mouse is over the carousel. */
  onHover(event: PointerEvent, hovered: boolean): void {
    if (event.pointerType === 'mouse') this.scroller.hover(hovered);
  }

  /** Stops the rotation when the focus enters the carousel. */
  onFocusIn(event: FocusEvent): void {
    const rotation = (event.target as HTMLElement).closest(
      '.ohmyui-carousel__rotation',
    );
    if (!rotation) this.scroller.stopRotation();
  }

  /** Moves with the arrow keys, Home and End on the row. */
  onKeydown(event: KeyboardEvent): void {
    if (event.target !== this.trackRef.nativeElement) return;
    if (this.scroller.moveWithKey(event)) event.preventDefault();
  }

  /** Options of the row that scrolls. */
  private get options(): CarouselOptions {
    return {
      count: this.slideList.length,
      perView: this.perView,
      loop: this.loop,
      autoplay: this.autoplay,
    };
  }

  /** Gives each slide its position and the number of slides. */
  private followSlides(): void {
    const slides = this.slideList.toArray();
    slides.forEach((slide, i) => {
      slide.position.set(i + 1);
      slide.count.set(slides.length);
    });
    this.scroller.update(this.options);
  }
}
