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
  ChangeDetectorRef,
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
import type { OhmyuiMessages } from '@ohmyopensource/ohmyui-core-js';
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

/** Time without scroll events after which a scroll is over, in ms. */
const SCROLL_IDLE_MS = 150;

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
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly destroyRef = inject(DestroyRef);
  private readonly injector = inject(Injector);
  private ready = false;
  private hovered = false;
  private hidden = false;
  private reducedMotion = false;
  private timer: ReturnType<typeof setInterval> | null = null;
  private idleTimer: ReturnType<typeof setTimeout> | null = null;
  private target: number | null = null;
  private observer: ResizeObserver | null = null;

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
  private slideList!: QueryList<CarouselSlideComponent>;

  @ViewChild('track', { static: true })
  private trackRef!: ElementRef<HTMLElement>;

  /** Position shown, from 0: the first slide in view. */
  current = 0;
  /** Number of positions: the slides less those in view, plus one. */
  positions = 1;
  /** Whether the slides change by themselves. */
  playing = false;
  /** Text of the live region. */
  announcement = '';

  readonly previousIcon: LucideIconData = LucideChevronLeft.icon;
  readonly nextIcon: LucideIconData = LucideChevronRight.icon;
  readonly playIcon: LucideIconData = LucidePlay.icon;
  readonly pauseIcon: LucideIconData = LucidePause.icon;

  constructor() {
    afterNextRender(() => this.start(), { injector: this.injector });
    this.destroyRef.onDestroy(() => {
      this.stopTimer();
      if (this.idleTimer !== null) clearTimeout(this.idleTimer);
      this.observer?.disconnect();
    });
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (!this.ready) return;
    if (changes['autoplay']) {
      this.playing = this.autoplay > 0 && !this.reducedMotion;
      this.schedule();
    }
    if (changes['index'] && this.index !== this.current) {
      this.goTo(this.index, false);
    }
  }

  ngAfterContentInit(): void {
    this.number();
    const subscription = this.slideList.changes.subscribe(() => {
      this.number();
      this.observeSlides();
      this.measure();
    });
    this.destroyRef.onDestroy(() => subscription.unsubscribe());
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
    this.goTo(this.current - 1);
  }

  /** Shows the next position. */
  next(): void {
    this.goTo(this.current + 1);
  }

  /**
   * Shows a position. Out of range, it wraps with `loop` and stops at the
   * ends without it.
   *
   * @param index Position, from 0.
   * @param announce Whether the live region says the new slide.
   */
  goTo(index: number, announce = true): void {
    const count = this.positions;
    const page = this.loop
      ? ((index % count) + count) % count
      : Math.min(Math.max(index, 0), count - 1);
    this.scrollTo(page, !this.reducedMotion);
    this.setCurrent(page, announce);
  }

  /** Starts or stops the automatic rotation. */
  toggleRotation(): void {
    this.playing = !this.playing;
    this.schedule();
    this.cdr.markForCheck();
  }

  /** Pauses the rotation while the mouse is over the carousel. */
  onHover(event: PointerEvent, hovered: boolean): void {
    if (event.pointerType !== 'mouse') return;
    this.hovered = hovered;
    this.schedule();
  }

  /** Stops the rotation when the focus enters the carousel. */
  onFocusIn(event: FocusEvent): void {
    const rotation = (event.target as HTMLElement).closest(
      '.ohmyui-carousel__rotation',
    );
    if (this.playing && !rotation) {
      this.playing = false;
      this.schedule();
      this.cdr.markForCheck();
    }
  }

  /** Moves with the arrow keys, Home and End on the row. */
  onKeydown(event: KeyboardEvent): void {
    const rtl = this.isRtl();
    const keys: Record<string, () => void> = {
      ArrowLeft: () => (rtl ? this.next() : this.previous()),
      ArrowRight: () => (rtl ? this.previous() : this.next()),
      Home: () => this.goTo(0),
      End: () => this.goTo(this.positions - 1),
    };
    const action = keys[event.key];
    if (event.target !== this.trackRef.nativeElement || !action) return;
    event.preventDefault();
    action();
  }

  /** Follows the scroll of the row. */
  private onScroll(): void {
    if (this.idleTimer !== null) clearTimeout(this.idleTimer);
    this.idleTimer = setTimeout(() => this.onScrollEnd(), SCROLL_IDLE_MS);
    if (this.target === null) this.setCurrent(this.nearest(), false);
  }

  /** Ends a scroll and keeps the position in view. */
  private onScrollEnd(): void {
    if (this.idleTimer !== null) clearTimeout(this.idleTimer);
    this.idleTimer = null;
    this.target = null;
    this.setCurrent(this.nearest(), false);
  }

  /** Measures the row, shows `index` and starts the rotation. */
  private start(): void {
    const view = this.trackRef.nativeElement.ownerDocument.defaultView;
    this.reducedMotion = !!view?.matchMedia?.(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    if (typeof ResizeObserver !== 'undefined') {
      this.observer = new ResizeObserver(() => this.measure());
      this.observer.observe(this.trackRef.nativeElement);
      this.observeSlides();
    }
    const track = this.trackRef.nativeElement;
    const listen = (target: EventTarget, type: string, run: () => void) => {
      target.addEventListener(type, run, { passive: true });
      this.destroyRef.onDestroy(() => target.removeEventListener(type, run));
    };
    listen(track, 'scroll', () => this.onScroll());
    listen(track, 'scrollend', () => this.onScrollEnd());
    // The user takes over a scroll of the arrows.
    for (const type of ['wheel', 'touchstart', 'pointerdown']) {
      listen(track, type, () => (this.target = null));
    }
    const document = track.ownerDocument;
    const visibility = (): void => {
      this.hidden = document.visibilityState === 'hidden';
      this.schedule();
    };
    listen(document, 'visibilitychange', visibility);
    this.ready = true;
    this.measure();
    const first = Math.min(Math.max(this.index, 0), this.positions - 1);
    this.scrollTo(first, false);
    this.current = first;
    this.playing = this.autoplay > 0 && !this.reducedMotion;
    this.schedule();
    this.cdr.markForCheck();
  }

  /** Gives each slide its position and the number of slides. */
  private number(): void {
    const slides = this.slideList.toArray();
    slides.forEach((slide, i) => {
      slide.position.set(i + 1);
      slide.count.set(slides.length);
    });
  }

  /** Watches the size of each slide. */
  private observeSlides(): void {
    if (!this.observer) return;
    this.observer.disconnect();
    this.observer.observe(this.trackRef.nativeElement);
    for (const slide of this.slideList) this.observer.observe(slide.element);
  }

  /** Counts the slides in view and the positions. */
  private measure(): void {
    if (!this.ready) return;
    const track = this.trackRef.nativeElement;
    const slides = this.slideList.toArray();
    let positions = 1;
    if (slides.length) {
      const width = slides[0].element.getBoundingClientRect().width;
      const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
      const inView =
        width > 0
          ? Math.max(1, Math.round((track.clientWidth + gap) / (width + gap)))
          : 1;
      positions = Math.max(slides.length - inView + 1, 1);
    }
    if (positions !== this.positions) {
      this.positions = positions;
      this.current = Math.min(this.current, positions - 1);
      this.schedule();
      this.cdr.markForCheck();
    }
  }

  /** Position whose slide starts closest to the start of the row. */
  private nearest(): number {
    const track = this.trackRef.nativeElement;
    const end = track.scrollWidth - track.clientWidth;
    if (end > 0 && Math.abs(track.scrollLeft) >= end - 1) {
      return this.positions - 1;
    }
    const box = track.getBoundingClientRect();
    const rtl = this.isRtl();
    let best = 0;
    let distance = Infinity;
    this.slideList.forEach((slide, i) => {
      if (i >= this.positions) return;
      const rect = slide.element.getBoundingClientRect();
      const d = Math.abs(rtl ? box.right - rect.right : rect.left - box.left);
      if (d < distance) {
        distance = d;
        best = i;
      }
    });
    return best;
  }

  /** Scrolls the row to the slide of a position. */
  private scrollTo(page: number, smooth: boolean): void {
    const slide = this.slideList.get(page);
    if (!slide) return;
    const track = this.trackRef.nativeElement;
    const box = track.getBoundingClientRect();
    const rect = slide.element.getBoundingClientRect();
    const delta = this.isRtl() ? rect.right - box.right : rect.left - box.left;
    if (Math.abs(delta) < 1) return;
    this.target = smooth ? page : null;
    track.scrollBy({ left: delta, behavior: smooth ? 'smooth' : 'auto' });
  }

  /** Keeps a new position, emits it and maybe says it. */
  private setCurrent(page: number, announce: boolean): void {
    if (announce) {
      this.announcement = interpolate(this.messages.status, {
        index: page + 1,
        count: this.slideList.length,
      });
    }
    if (page !== this.current) {
      this.current = page;
      this.indexChange.emit(page);
    }
    this.cdr.markForCheck();
  }

  /** Starts or stops the timer of the rotation. */
  private schedule(): void {
    this.stopTimer();
    const run =
      this.playing &&
      this.autoplay > 0 &&
      this.positions > 1 &&
      !this.hovered &&
      !this.hidden;
    if (!run) return;
    this.timer = setInterval(() => {
      const next = this.current >= this.positions - 1 ? 0 : this.current + 1;
      this.scrollTo(next, !this.reducedMotion);
      this.setCurrent(next, false);
    }, this.autoplay);
  }

  /** Stops the timer of the rotation. */
  private stopTimer(): void {
    if (this.timer !== null) clearInterval(this.timer);
    this.timer = null;
  }

  /** Whether the row goes from right to left. */
  private isRtl(): boolean {
    return getComputedStyle(this.trackRef.nativeElement).direction === 'rtl';
  }
}
