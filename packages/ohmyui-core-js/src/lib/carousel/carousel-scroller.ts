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
 * @file carousel-scroller.ts
 * @description CarouselScroller: the state of a carousel, whose slides are in a
 * row that scrolls and snaps. It counts the positions from the slides in view,
 * follows the scroll of the user, scrolls to a position, and changes the slides
 * by itself with `autoplay`. The component libraries draw its view and follow
 * it with `subscribe()`.
 */

import { wrapIndex } from './wrap-index.js';

/** Options of a carousel. */
export interface CarouselOptions {
  /** Number of slides. */
  count: number;
  /** Number of slides in view, used until the row is measured. */
  perView: number;
  /** Whether the first position follows the last one. */
  loop: boolean;
  /** Time between two slides when they change by themselves, in ms, or 0. */
  autoplay: number;
}

/** What a carousel shows. */
export interface CarouselView {
  /** Position shown, from 0: the first slide in view. */
  current: number;
  /** Number of positions: the slides less those in view, plus one. */
  positions: number;
  /** Whether the slides change by themselves. */
  playing: boolean;
  /** Position that the live region says, or null for none. */
  announced: number | null;
}

/** Key pressed on the row of the slides. */
type KeyPress = Pick<KeyboardEvent, 'key' | 'altKey' | 'ctrlKey' | 'metaKey'>;

/** Time without scroll events after which a scroll is over, in ms. */
const SCROLL_IDLE_MS = 150;

/** Events of a user who takes over a scroll of the buttons. */
const USER_EVENTS = ['wheel', 'touchstart', 'pointerdown'];

/** Positions of a carousel with some slides in view. */
function positionsFor(count: number, inView: number): number {
  return Math.max(count - Math.max(Math.round(inView) || 1, 1) + 1, 1);
}

/**
 * State of a carousel. `attach()` gives it the row that scrolls, whose children
 * with the class `ohmyui-carousel-slide` are the slides; `update()` changes the
 * options. A change of `view` calls the functions of `subscribe()`.
 */
export class CarouselScroller {
  private options: CarouselOptions;
  private state: CarouselView;
  private readonly listeners = new Set<() => void>();
  private onMove: ((index: number) => void) | undefined;
  private track: HTMLElement | null = null;
  private observer: ResizeObserver | null = null;
  private measured: HTMLElement | null = null;
  private timer: ReturnType<typeof setInterval> | undefined;
  private idleTimer: ReturnType<typeof setTimeout> | undefined;
  /** Position of the smooth scroll now running, asked by a button or a key. */
  private target: number | null = null;
  /** Position asked by the page and not shown yet. */
  private wanted: number | null;
  /** Position that the page knows. */
  private reported: number;
  private swiping = false;
  private started = false;
  private hovered = false;
  private hidden = false;
  private reducedMotion = false;

  /**
   * Creates the state of a carousel that is not on the page yet.
   *
   * @param options Options of the carousel.
   * @param index Position to show first, from 0.
   */
  constructor(options: CarouselOptions, index = 0) {
    this.options = options;
    this.wanted = index;
    this.reported = index;
    const positions = positionsFor(options.count, options.perView);
    const current = wrapIndex(index, positions, options.loop);
    this.state = { current, positions, playing: false, announced: null };
  }

  /** What the carousel shows. Every change makes a new object. */
  get view(): CarouselView {
    return this.state;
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
   * Sets the function called with every new position, except the ones that the
   * page asks with `show()`.
   *
   * @param onMove The function.
   */
  listen(onMove: ((index: number) => void) | undefined): void {
    this.onMove = onMove;
  }

  /**
   * Changes the options. Call it also when the slides change, once they are on
   * the page, and `report()` after it, when the function of the page can run.
   *
   * @param options Options of the carousel.
   */
  update(options: CarouselOptions): void {
    const before = this.options;
    this.options = options;
    const { count, perView, autoplay } = options;
    if (count !== before.count) this.set({ announced: null });
    if (!this.track) {
      const positions = positionsFor(count, perView);
      const index = this.wanted ?? this.state.current;
      this.set({
        positions,
        current: wrapIndex(index, positions, options.loop),
      });
      return;
    }
    this.observeSlide();
    if (count !== before.count || perView !== before.perView) this.measure();
    if (autoplay !== before.autoplay) {
      this.set({ playing: autoplay > 0 && !this.reducedMotion });
      this.schedule();
    }
  }

  /**
   * Follows the row that scrolls: measures it, shows the first position and
   * starts the rotation, unless the user asks for less motion.
   *
   * @param track The row, on the page.
   * @returns A function that stops following it.
   */
  attach(track: HTMLElement): () => void {
    const page = track.ownerDocument;
    const onScroll = () => this.onScroll();
    const onScrollEnd = () => this.onScrollEnd();
    const onUser = () => {
      this.target = null;
    };
    const onVisibility = () => {
      this.hidden = page.visibilityState === 'hidden';
      this.schedule();
    };
    track.addEventListener('scroll', onScroll, { passive: true });
    track.addEventListener('scrollend', onScrollEnd);
    for (const type of USER_EVENTS) {
      track.addEventListener(type, onUser, { passive: true });
    }
    page.addEventListener('visibilitychange', onVisibility);

    const query = '(prefers-reduced-motion: reduce)';
    this.reducedMotion = page.defaultView?.matchMedia?.(query).matches ?? false;
    this.hidden = page.visibilityState === 'hidden';
    this.track = track;
    if (typeof ResizeObserver !== 'undefined') {
      this.observer = new ResizeObserver(() => {
        this.measure();
        this.report();
      });
      this.observer.observe(track);
      this.observeSlide();
    }
    this.measure();
    const first = this.pageOf(this.wanted ?? this.state.current);
    this.wanted = null;
    this.scrollTo(first, false);
    this.set({ current: first });
    if (!this.started) {
      this.started = true;
      this.set({ playing: this.options.autoplay > 0 && !this.reducedMotion });
    }
    this.schedule();

    return () => {
      track.removeEventListener('scroll', onScroll);
      track.removeEventListener('scrollend', onScrollEnd);
      for (const type of USER_EVENTS) track.removeEventListener(type, onUser);
      page.removeEventListener('visibilitychange', onVisibility);
      clearInterval(this.timer);
      clearTimeout(this.idleTimer);
      this.observer?.disconnect();
      this.observer = null;
      this.measured = null;
      this.track = null;
      this.target = null;
      this.swiping = false;
      this.hovered = false;
    };
  }

  /**
   * Shows a position asked by the page, which is not said by the live region.
   * While the user scrolls the row, it waits for the end of the scroll: the page
   * may still be going through the positions of that scroll.
   *
   * @param index Position, from 0.
   */
  show(index: number): void {
    const page = this.pageOf(index);
    const moves = page !== this.state.current;
    this.reported = index;
    this.wanted = null;
    if (this.swiping && moves) {
      this.wanted = index;
      return;
    }
    if (moves) this.scrollTo(page, !this.reducedMotion);
    this.set({ current: page });
    if (this.track) this.report();
    else this.wanted = index;
  }

  /**
   * Shows a position. Out of range, it wraps with `loop` and stops at the ends
   * without it.
   *
   * @param index Position, from 0.
   * @param announce Whether the live region says the new position.
   */
  goTo(index: number, announce = true): void {
    const page = this.pageOf(index);
    this.wanted = null;
    this.scrollTo(page, !this.reducedMotion);
    this.move(page, announce);
  }

  /** Shows the previous position. */
  previous(): void {
    this.goTo(this.state.current - 1);
  }

  /** Shows the next position. */
  next(): void {
    this.goTo(this.state.current + 1);
  }

  /**
   * Moves with the arrow keys, Home and End, pressed on the row.
   *
   * @param event Key event.
   * @returns Whether the key moves the slides.
   */
  moveWithKey(event: KeyPress): boolean {
    // Alt and an arrow go back in the pages of the browser.
    if (event.altKey || event.ctrlKey || event.metaKey) return false;
    const { current, positions } = this.state;
    const step = this.isRtl() ? -1 : 1;
    const targets: Record<string, number | undefined> = {
      ArrowLeft: current - step,
      ArrowRight: current + step,
      Home: 0,
      End: positions - 1,
    };
    const target = targets[event.key];
    if (target === undefined) return false;
    this.goTo(target);
    return true;
  }

  /** Starts or stops the automatic rotation. */
  toggleRotation(): void {
    this.set({ playing: !this.state.playing });
    this.schedule();
  }

  /** Stops the automatic rotation, as when the focus enters the carousel. */
  stopRotation(): void {
    if (!this.state.playing) return;
    this.set({ playing: false });
    this.schedule();
  }

  /**
   * Pauses the automatic rotation while the mouse is over the carousel.
   *
   * @param hovered Whether the mouse is over it.
   */
  hover(hovered: boolean): void {
    this.hovered = hovered;
    this.schedule();
  }

  /** Calls the function of the page when it does not know the position shown. */
  report(): void {
    const { current } = this.state;
    if (current === this.reported) return;
    this.reported = current;
    this.onMove?.(current);
  }

  /** Changes the view, and says if it changed. */
  private set(changes: Partial<CarouselView>): void {
    const next = { ...this.state, ...changes };
    const keys = Object.keys(next) as (keyof CarouselView)[];
    if (keys.every((key) => next[key] === this.state[key])) return;
    this.state = next;
    for (const listener of this.listeners) listener();
  }

  /** Keeps a new position, maybe says it, and tells it to the page. */
  private move(page: number, announce: boolean): void {
    this.set(announce ? { current: page, announced: page } : { current: page });
    this.report();
  }

  /** Position kept within the ones of the carousel. */
  private pageOf(index: number): number {
    return wrapIndex(index, this.state.positions, this.options.loop);
  }

  /** The slides of the row. */
  private slides(): HTMLElement[] {
    const children = Array.from(this.track?.children ?? []) as HTMLElement[];
    return children.filter((child) =>
      child.classList.contains('ohmyui-carousel-slide'),
    );
  }

  /** Follows the size of the first slide, which all the others have. */
  private observeSlide(): void {
    const [slide = null] = this.slides();
    if (!this.observer || slide === this.measured) return;
    if (this.measured) this.observer.unobserve(this.measured);
    if (slide) this.observer.observe(slide);
    this.measured = slide;
  }

  /** Counts the slides in view and the positions. */
  private measure(): void {
    if (!this.track) return;
    const slides = this.slides();
    let inView = 1;
    if (slides.length) {
      const { width } = slides[0].getBoundingClientRect();
      const gap = parseFloat(getComputedStyle(this.track).columnGap) || 0;
      if (width > 0) inView = (this.track.clientWidth + gap) / (width + gap);
    }
    const positions = positionsFor(slides.length, inView);
    if (positions === this.state.positions) return;
    const current = Math.min(this.state.current, positions - 1);
    this.set({ positions, current });
    this.schedule();
  }

  /** Follows the scroll of the row. */
  private onScroll(): void {
    clearTimeout(this.idleTimer);
    // Browsers without the scrollend event: a pause ends the scroll.
    this.idleTimer = setTimeout(() => this.onScrollEnd(), SCROLL_IDLE_MS);
    if (this.target !== null) return;
    this.swiping = true;
    this.move(this.nearest(), false);
  }

  /** Ends a scroll, and keeps the position in view or the one asked. */
  private onScrollEnd(): void {
    clearTimeout(this.idleTimer);
    this.target = null;
    this.swiping = false;
    if (this.wanted === null) this.move(this.nearest(), false);
    else this.show(this.wanted);
  }

  /** Position whose slide starts closest to the start of the row. */
  private nearest(): number {
    const { track } = this;
    const { positions } = this.state;
    if (!track) return this.state.current;
    const end = track.scrollWidth - track.clientWidth;
    if (end > 0 && Math.abs(track.scrollLeft) >= end - 1) return positions - 1;
    let best = 0;
    let distance = Infinity;
    this.slides()
      .slice(0, positions)
      .forEach((slide, index) => {
        const away = Math.abs(this.distanceTo(slide, track));
        if (away >= distance) return;
        distance = away;
        best = index;
      });
    return best;
  }

  /** Scroll that brings a slide to the start of the row, in pixels. */
  private distanceTo(slide: HTMLElement, track: HTMLElement): number {
    const box = track.getBoundingClientRect();
    const rect = slide.getBoundingClientRect();
    return this.isRtl() ? rect.right - box.right : rect.left - box.left;
  }

  /** Scrolls the row to the slide of a position. */
  private scrollTo(page: number, smooth: boolean): void {
    const { track } = this;
    const slide = this.slides()[page];
    if (!track || !slide) return;
    const left = this.distanceTo(slide, track);
    if (Math.abs(left) < 1) return;
    this.target = smooth ? page : null;
    track.scrollBy({ left, behavior: smooth ? 'smooth' : 'auto' });
  }

  /** Starts or stops the timer of the rotation. */
  private schedule(): void {
    clearInterval(this.timer);
    const { playing, positions } = this.state;
    const { autoplay } = this.options;
    const paused = !this.track || this.hovered || this.hidden;
    if (!playing || paused || autoplay <= 0 || positions < 2) return;
    this.timer = setInterval(() => {
      const next = wrapIndex(this.state.current + 1, positions, true);
      this.scrollTo(next, !this.reducedMotion);
      this.move(next, false);
    }, autoplay);
  }

  /** Whether the row goes from right to left. */
  private isRtl(): boolean {
    return !!this.track && getComputedStyle(this.track).direction === 'rtl';
  }
}
