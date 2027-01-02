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
 * @file carousel.spec.tsx
 * @description Unit tests of Carousel: the names of the carousel and of the
 * slides, the arrows, the dots and the keys, the position controlled by the
 * application, the slides in view, the rotation, the classes, the texts and the
 * ref. The sizes are simulated, as jsdom has no layout.
 */

import { createRef } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render } from '@testing-library/react';
import { OhmyuiI18nProvider } from '../i18n/i18n.js';
import { OhmyuiCarousel, type OhmyuiCarouselProps } from './carousel.js';

const slides = [
  { label: 'Library', content: 'Library' },
  { content: 'Lab' },
  { content: 'Canteen' },
  { content: 'Gym' },
];

/** Function that calls the last ResizeObserver, as a change of size does. */
let resize: () => void = () => undefined;

/** Renders a carousel and returns functions that read its parts. */
function renderCarousel(
  props: OhmyuiCarouselProps = {},
  locale: 'en' | 'it' = 'en',
) {
  const ui = (next: OhmyuiCarouselProps) => (
    <OhmyuiI18nProvider locale={locale}>
      <OhmyuiCarousel label="Campus" slides={slides} {...next} />
    </OhmyuiI18nProvider>
  );
  const { container, rerender } = render(ui(props));
  const query = (selector: string) =>
    container.querySelector<HTMLElement>(selector) as HTMLElement;
  const queryAll = (selector: string) =>
    Array.from(container.querySelectorAll<HTMLElement>(selector));
  const dots = () => queryAll('.ohmyui-carousel__dot');
  return {
    query,
    queryAll,
    dots,
    arrow: (side: 'previous' | 'next') =>
      query(`.ohmyui-carousel__arrow--${side}`) as HTMLButtonElement,
    current: () =>
      dots().findIndex((dot) => dot.getAttribute('aria-current') === 'true'),
    status: () => query('[role="status"]').textContent,
    update: (next: OhmyuiCarouselProps) => rerender(ui(next)),
  };
}

describe('Carousel', () => {
  beforeEach(() => {
    vi.useFakeTimers({
      toFake: ['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval'],
    });
    vi.stubGlobal(
      'ResizeObserver',
      class {
        observe = vi.fn();
        unobserve = vi.fn();
        disconnect = vi.fn();
        constructor(callback: () => void) {
          resize = callback;
        }
      },
    );
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('should name the carousel and its slides', () => {
    const { query, queryAll } = renderCarousel();
    const section = query('ohmyui-carousel > section');
    expect(section.getAttribute('aria-roledescription')).toBe('carousel');
    expect(section.getAttribute('aria-label')).toBe('Campus');
    const items = queryAll(
      '.ohmyui-carousel__track > ohmyui-carousel-slide.ohmyui-carousel-slide',
    );
    expect(items.map((slide) => slide.getAttribute('aria-label'))).toEqual([
      'Library, 1 of 4',
      '2 of 4',
      '3 of 4',
      '4 of 4',
    ]);
    expect(items[0].getAttribute('role')).toBe('group');
    expect(items[0].getAttribute('aria-roledescription')).toBe('slide');
    const track = query('.ohmyui-carousel__track');
    expect(track.tabIndex).toBe(0);
    expect(track.getAttribute('aria-label')).toBe('Slides');
    expect(query('.ohmyui-carousel__rotation')).toBeNull();
  });

  it('should move with the arrows and stop at the ends', () => {
    const onIndexChange = vi.fn();
    const { arrow, current, status } = renderCarousel({ onIndexChange });
    expect(arrow('previous').getAttribute('aria-label')).toBe('Previous slide');
    expect(arrow('previous').disabled).toBe(true);
    fireEvent.click(arrow('next'));
    expect(current()).toBe(1);
    expect(status()).toBe('Slide 2 of 4');
    fireEvent.click(arrow('next'));
    fireEvent.click(arrow('next'));
    expect(current()).toBe(3);
    expect(arrow('next').disabled).toBe(true);
    expect(onIndexChange.mock.calls).toEqual([[1], [2], [3]]);
  });

  it('should go from the first position to the last with loop', () => {
    const { arrow, current } = renderCarousel({ loop: true });
    expect(arrow('previous').disabled).toBe(false);
    fireEvent.click(arrow('previous'));
    expect(current()).toBe(3);
  });

  it('should move with the dots and the keys of the row', () => {
    const { query, dots, current } = renderCarousel({ defaultIndex: 1 });
    expect(current()).toBe(1);
    expect(dots().map((dot) => dot.getAttribute('aria-label'))).toEqual([
      'Go to slide 1',
      'Go to slide 2',
      'Go to slide 3',
      'Go to slide 4',
    ]);
    fireEvent.click(dots()[2]);
    expect(current()).toBe(2);
    const track = query('.ohmyui-carousel__track');
    fireEvent.keyDown(track, { key: 'ArrowLeft' });
    expect(current()).toBe(1);
    // The event is left to the page only for the other keys.
    expect(fireEvent.keyDown(track, { key: 'End' })).toBe(false);
    expect(current()).toBe(3);
    expect(fireEvent.keyDown(track, { key: 'a' })).toBe(true);
    fireEvent.keyDown(dots()[0], { key: 'Home' });
    expect(current()).toBe(3);
  });

  it('should follow the position of the application', () => {
    const onIndexChange = vi.fn();
    const { current, status, update } = renderCarousel({
      index: 2,
      onIndexChange,
    });
    expect(current()).toBe(2);
    update({ index: 0, onIndexChange });
    expect(current()).toBe(0);
    expect(status()).toBe('');
    expect(onIndexChange).not.toHaveBeenCalled();
    // The application learns that a position does not exist.
    update({ index: 9, onIndexChange });
    expect(current()).toBe(3);
    expect(onIndexChange).toHaveBeenCalledExactlyOnceWith(3);
  });

  it('should count the positions from the slides in view', () => {
    const rect = vi.spyOn(Element.prototype, 'getBoundingClientRect');
    rect.mockReturnValue({ width: 300, left: 0, right: 300 } as DOMRect);
    const width = vi.spyOn(Element.prototype, 'clientWidth', 'get');
    width.mockReturnValue(600);
    const { query, dots } = renderCarousel({ perView: 2 });
    expect(dots()).toHaveLength(3);
    width.mockReturnValue(1200);
    act(() => resize());
    expect(dots()).toHaveLength(0);
    expect(query('.ohmyui-carousel__arrow')).toBeNull();
    const track = query('.ohmyui-carousel__track');
    expect(track.hasAttribute('tabindex')).toBe(false);
    expect(track.hasAttribute('role')).toBe(false);
    expect(track.style.getPropertyValue('--ohmyui-carousel-per-view')).toBe(
      '2',
    );
  });

  it('should count the slides again when they change', () => {
    const { arrow, dots, status, update } = renderCarousel();
    fireEvent.click(arrow('next'));
    update({ slides: slides.slice(0, 3) });
    expect(dots()).toHaveLength(3);
    expect(status()).toBe('');
    update({ slides: [] });
    expect(dots()).toHaveLength(0);
  });

  it('should rotate, pause on hover and stop on focus', () => {
    const { query, arrow, current, status } = renderCarousel({
      autoplay: 3000,
    });
    const section = query('section');
    const rotation = query('.ohmyui-carousel__rotation');
    const wait = (milliseconds: number) =>
      act(() => {
        vi.advanceTimersByTime(milliseconds);
      });
    expect(rotation.getAttribute('aria-label')).toBe(
      'Stop automatic slide show',
    );
    wait(3000);
    expect(current()).toBe(1);
    expect(status()).toBe('');
    fireEvent.pointerEnter(section, { pointerType: 'mouse' });
    wait(6000);
    expect(current()).toBe(1);
    fireEvent.pointerLeave(section, { pointerType: 'mouse' });
    wait(9000);
    expect(current()).toBe(0);
    fireEvent.focus(rotation);
    wait(3000);
    expect(current()).toBe(1);
    fireEvent.focus(arrow('next'));
    expect(rotation.getAttribute('aria-label')).toBe(
      'Start automatic slide show',
    );
    wait(9000);
    expect(current()).toBe(1);
    fireEvent.click(rotation);
    wait(3000);
    expect(current()).toBe(2);
  });

  it('should set the classes and the ref', () => {
    const ref = createRef<HTMLElement>();
    const { query } = renderCarousel({
      ref,
      variant: 'success',
      arrowPlacement: 'below',
      indicators: false,
      arrows: false,
    });
    expect(ref.current).toBe(query('section'));
    expect(ref.current?.className).toBe(
      'ohmyui-carousel ohmyui-carousel--success ohmyui-carousel--arrows-below',
    );
    expect(query('button')).toBeNull();
  });

  it('should use the texts of the current language', () => {
    const { query, arrow, status } = renderCarousel({ label: '' }, 'it');
    const section = query('section');
    expect(section.getAttribute('aria-roledescription')).toBe('carosello');
    expect(section.getAttribute('aria-label')).toBe('Presentazione');
    fireEvent.click(arrow('next'));
    expect(status()).toBe('Diapositiva 2 di 4');
  });
});
