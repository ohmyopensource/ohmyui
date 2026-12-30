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
 * @file carousel-scroller.spec.ts
 * @description Unit tests of CarouselScroller: the positions, the moves, the
 * keys, the scroll of the user, the positions asked by the page, the rotation
 * and the end of the calls. The sizes and the scroll of the row are simulated,
 * as jsdom has no layout.
 */

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CarouselScroller, type CarouselOptions } from './carousel-scroller.js';

/** ResizeObserver whose calls the test makes. */
class FakeResizeObserver {
  static last: FakeResizeObserver | undefined;
  readonly targets = new Set<Element>();

  constructor(readonly fire: () => void) {
    FakeResizeObserver.last = this;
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

const base: CarouselOptions = {
  count: 5,
  perView: 1,
  loop: false,
  autoplay: 0,
};

/** Key pressed without modifiers. */
const key = (name: string, altKey = false) => ({
  key: name,
  altKey,
  ctrlKey: false,
  metaKey: false,
});

/** Creates a carousel whose slides are 300 pixels wide, in a row of 300. */
function createCarousel(changes: Partial<CarouselOptions> = {}, index = 0) {
  let options = { ...base, ...changes };
  const track = document.createElement('div');
  let left = 0;
  let width = 300;
  const addSlide = () => {
    const slide = document.createElement('div');
    slide.className = 'ohmyui-carousel-slide';
    slide.getBoundingClientRect = () => {
      const start = Array.from(track.children).indexOf(slide) * 300 - left;
      return { left: start, right: start + 300, width: 300 } as DOMRect;
    };
    track.append(slide);
  };
  for (let i = 0; i < options.count; i++) addSlide();
  Object.defineProperties(track, {
    clientWidth: { get: () => width },
    scrollWidth: { get: () => track.children.length * 300 },
    scrollLeft: { get: () => left },
  });
  track.getBoundingClientRect = () =>
    ({ left: 0, right: width, width }) as DOMRect;
  document.body.append(track);
  const scrollBy = vi.fn((move: ScrollToOptions) => {
    left += move.left ?? 0;
  });
  track.scrollBy = scrollBy as unknown as typeof track.scrollBy;

  const scroller = new CarouselScroller(options, index);
  const moves: number[] = [];
  scroller.listen((position) => moves.push(position));
  const detach = scroller.attach(track);
  scroller.report();
  return {
    scroller,
    track,
    moves,
    scrollBy,
    detach,
    addSlide,
    left: () => left,
    /** Scrolls as the user does. */
    swipe: (to: number) => {
      track.dispatchEvent(new Event('touchstart'));
      left = to;
      track.dispatchEvent(new Event('scroll'));
    },
    /** Ends the scroll. */
    settle: () => track.dispatchEvent(new Event('scrollend')),
    resize: (to: number) => {
      width = to;
      FakeResizeObserver.last?.fire();
    },
    update: (next: Partial<CarouselOptions>) => {
      options = { ...options, ...next };
      scroller.update(options);
      scroller.report();
    },
  };
}

describe('CarouselScroller', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.stubGlobal('ResizeObserver', FakeResizeObserver);
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    document.body.replaceChildren();
  });

  it('should count the positions before it is on the page', () => {
    const scroller = new CarouselScroller({ ...base, perView: 3 }, 9);
    expect(scroller.view).toEqual({
      current: 2,
      positions: 3,
      playing: false,
      announced: null,
    });
    scroller.update({ ...base, count: 12, perView: 3 });
    expect(scroller.view).toMatchObject({ current: 9, positions: 10 });
  });

  it('should show the first position at once', () => {
    const { scroller, scrollBy, moves } = createCarousel({}, 2);
    expect(scrollBy).toHaveBeenCalledExactlyOnceWith({
      left: 600,
      behavior: 'auto',
    });
    expect(scroller.view.current).toBe(2);
    expect(moves).toEqual([]);
  });

  it('should tell the page a first position out of range', () => {
    expect(createCarousel({}, 9).moves).toEqual([4]);
  });

  it('should move and stop at the ends without loop', () => {
    const { scroller, scrollBy, moves } = createCarousel();
    scroller.next();
    expect(scrollBy).toHaveBeenLastCalledWith({
      left: 300,
      behavior: 'smooth',
    });
    expect(scroller.view).toMatchObject({ current: 1, announced: 1 });
    scroller.goTo(12);
    scroller.next();
    scroller.previous();
    expect(moves).toEqual([1, 4, 3]);
  });

  it('should go on from the other side with loop', () => {
    const { scroller, moves } = createCarousel({ loop: true });
    scroller.previous();
    scroller.next();
    expect(moves).toEqual([4, 0]);
  });

  it('should move with the keys, in both directions of the text', () => {
    const { scroller, track, moves } = createCarousel();
    expect(scroller.moveWithKey(key('End'))).toBe(true);
    scroller.moveWithKey(key('ArrowLeft'));
    track.style.direction = 'rtl';
    scroller.moveWithKey(key('ArrowLeft'));
    scroller.moveWithKey(key('Home'));
    expect(moves).toEqual([4, 3, 4, 0]);
    expect(scroller.moveWithKey(key('ArrowRight', true))).toBe(false);
    expect(scroller.moveWithKey(key('a'))).toBe(false);
    expect(moves).toHaveLength(4);
  });

  it('should follow the scroll of the user', () => {
    const { scroller, moves, swipe, settle } = createCarousel();
    swipe(280);
    swipe(610);
    expect(moves).toEqual([1, 2]);
    expect(scroller.view.announced).toBeNull();
    swipe(1200);
    settle();
    expect(moves).toEqual([1, 2, 4]);
  });

  it('should wait for the end of its own scroll', () => {
    const { scroller, track, moves } = createCarousel();
    track.scrollBy = vi.fn();
    scroller.goTo(3);
    track.dispatchEvent(new Event('scroll'));
    expect(scroller.view.current).toBe(3);
    // Without scrollend, a pause ends the scroll: the row did not move.
    vi.advanceTimersByTime(150);
    expect(scroller.view.current).toBe(0);
    expect(moves).toEqual([3, 0]);
  });

  it('should show a position of the page without telling it back', () => {
    const { scroller, moves, left } = createCarousel();
    scroller.show(2);
    expect(left()).toBe(600);
    expect(scroller.view).toMatchObject({ current: 2, announced: null });
    expect(moves).toEqual([]);
    scroller.show(8);
    expect(moves).toEqual([4]);
  });

  it('should show a position of the page after the scroll of the user', () => {
    const { scroller, moves, left, swipe, settle } = createCarousel();
    swipe(300);
    swipe(600);
    // The page still goes through the positions of the scroll.
    scroller.show(1);
    expect(left()).toBe(600);
    scroller.show(2);
    settle();
    expect(left()).toBe(600);
    swipe(900);
    scroller.show(0);
    expect(left()).toBe(900);
    settle();
    expect(left()).toBe(0);
    expect(moves).toEqual([1, 2, 3]);
  });

  it('should count the positions again when the size changes', () => {
    const { scroller, moves, resize } = createCarousel({}, 4);
    expect(FakeResizeObserver.last?.targets.size).toBe(2);
    resize(900);
    expect(scroller.view).toMatchObject({ current: 2, positions: 3 });
    expect(moves).toEqual([2]);
    resize(1500);
    expect(scroller.view).toMatchObject({ current: 0, positions: 1 });
  });

  it('should count the positions again when the slides change', () => {
    const { scroller, track, addSlide, update } = createCarousel();
    scroller.next();
    addSlide();
    update({ count: 6 });
    expect(scroller.view).toMatchObject({ positions: 6, announced: null });
    const first = track.children[0];
    first.remove();
    update({ count: 5 });
    expect(scroller.view.positions).toBe(5);
    expect(FakeResizeObserver.last?.targets.has(first)).toBe(false);
  });

  it('should rotate, pause and stop', () => {
    const { scroller, moves } = createCarousel({ count: 3, autoplay: 1000 });
    expect(scroller.view.playing).toBe(true);
    vi.advanceTimersByTime(3000);
    expect(moves).toEqual([1, 2, 0]);
    expect(scroller.view.announced).toBeNull();
    scroller.hover(true);
    vi.advanceTimersByTime(3000);
    scroller.hover(false);
    vi.advanceTimersByTime(1000);
    expect(moves).toEqual([1, 2, 0, 1]);
    scroller.stopRotation();
    vi.advanceTimersByTime(3000);
    expect(scroller.view).toMatchObject({ current: 1, playing: false });
    scroller.toggleRotation();
    vi.advanceTimersByTime(1000);
    expect(scroller.view.current).toBe(2);
  });

  it('should start and stop the rotation with the option', () => {
    const { scroller, update } = createCarousel();
    update({ autoplay: 500 });
    vi.advanceTimersByTime(500);
    expect(scroller.view).toMatchObject({ current: 1, playing: true });
    update({ autoplay: 0 });
    expect(scroller.view.playing).toBe(false);
  });

  it('should not rotate in a hidden page', () => {
    const { scroller } = createCarousel({ autoplay: 1000 });
    const state = vi.spyOn(document, 'visibilityState', 'get');
    state.mockReturnValue('hidden');
    document.dispatchEvent(new Event('visibilitychange'));
    vi.advanceTimersByTime(3000);
    expect(scroller.view.current).toBe(0);
    state.mockReturnValue('visible');
    document.dispatchEvent(new Event('visibilitychange'));
    vi.advanceTimersByTime(1000);
    expect(scroller.view.current).toBe(1);
  });

  it('should not rotate nor animate when the user asks for less motion', () => {
    vi.stubGlobal('matchMedia', () => ({ matches: true }));
    const { scroller, scrollBy } = createCarousel({ autoplay: 1000 });
    expect(scroller.view.playing).toBe(false);
    scroller.next();
    expect(scrollBy).toHaveBeenLastCalledWith({ left: 300, behavior: 'auto' });
  });

  it('should stop following the row', () => {
    const { scroller, track, detach } = createCarousel({ autoplay: 1000 });
    const listener = vi.fn();
    const stop = scroller.subscribe(listener);
    detach();
    vi.advanceTimersByTime(5000);
    track.dispatchEvent(new Event('scroll'));
    expect(listener).not.toHaveBeenCalled();
    scroller.goTo(2);
    expect(listener).toHaveBeenCalledOnce();
    stop();
    scroller.goTo(3);
    expect(listener).toHaveBeenCalledOnce();
  });
});
