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
 * @file carousel.tsx
 * @description Carousel (`ohmyui-carousel`): slides in a row that scrolls and
 * snaps, swiped on touch screens, with arrows, dots, one or more slides in view,
 * looping and automatic rotation that stops on focus, as in the WAI-ARIA
 * carousel pattern. It renders the same HTML as CarouselComponent and
 * CarouselSlideComponent of the Angular library.
 */

'use client';

import {
  createElement,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type Attributes,
  type CSSProperties,
  type FocusEvent,
  type HTMLAttributes,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
  type Ref,
} from 'react';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import {
  CarouselScroller,
  interpolate,
  type CarouselOptions,
} from '@ohmyopensource/ohmyui-core-js';
import { useOhmyuiI18n } from '../i18n/i18n.js';
import { classNames } from '../utils/class-names.js';

/** Color of the current dot and of the focus. */
export type OhmyuiCarouselVariant =
  | 'primary'
  | 'secondary'
  | 'tertiary'
  | 'success'
  | 'warning'
  | 'error'
  | 'info'
  | 'neutral';
/** Where the arrows are: over the sides of the slides, or under them. */
export type OhmyuiCarouselArrowPlacement = 'sides' | 'below';

/** Slide of a carousel. */
export interface OhmyuiCarouselSlide {
  /**
   * Key of the slide, so that its content keeps its state when slides are added
   * or removed before it; its position without it.
   */
  id?: string | number;
  /** Name of the slide, said before its position. */
  label?: string;
  /** Content of the slide. */
  content: ReactNode;
}

/** Props of Carousel. */
export interface OhmyuiCarouselProps {
  /** Slides, in order. */
  slides?: readonly OhmyuiCarouselSlide[];
  /** Name of the carousel for screen readers, as "Featured courses". */
  label?: string;
  /** Number of slides in view. */
  perView?: number;
  /**
   * Position shown, from 0, set by the application together with
   * `onIndexChange`: the carousel moves when it changes. Leave it out to let the
   * carousel keep it.
   */
  index?: number;
  /** Position shown first when `index` is left out. */
  defaultIndex?: number;
  /** Whether the arrows go from the last position to the first. */
  loop?: boolean;
  /** Time between two slides when they change by themselves, in ms. */
  autoplay?: number;
  /** Whether the arrows show. */
  arrows?: boolean;
  /**
   * Where the arrows are: over the sides of the slides, or under them, at the
   * end of the dots, so they cover no content.
   */
  arrowPlacement?: OhmyuiCarouselArrowPlacement;
  /** Whether the dots show. */
  indicators?: boolean;
  /** Color of the current dot and of the focus. */
  variant?: OhmyuiCarouselVariant;
  /**
   * Called with the new position when the user, the rotation or the size of the
   * carousel changes it.
   */
  onIndexChange?: (index: number) => void;
  /** Section around the slides and the buttons, inside the host element. */
  ref?: Ref<HTMLElement>;
}

/** Slides of a carousel without `slides`, the same at every render. */
const NO_SLIDES: readonly OhmyuiCarouselSlide[] = [];

/**
 * Slides in a row. Each slide takes the width of the row, or a part of it with
 * `perView`; the row scrolls and snaps to the slides, so it can be swiped. The
 * arrows and the dots move by one position, Left and Right do it on the focused
 * row, and a live region says which slide is shown. `loop` goes from the last
 * position to the first. With `autoplay` the slides change by themselves,
 * wrapping at the end: the rotation pauses while the pointer is over the
 * carousel and stops when the focus enters it or when the user asks for less
 * motion; a button before the slides starts and stops it.
 */
export function OhmyuiCarousel({
  slides = NO_SLIDES,
  label = '',
  perView = 1,
  index,
  defaultIndex = 0,
  loop = false,
  autoplay = 0,
  arrows = true,
  arrowPlacement = 'sides',
  indicators = true,
  variant = 'primary',
  onIndexChange,
  ref,
}: OhmyuiCarouselProps) {
  const texts = useOhmyuiI18n().messages.carousel;
  const track = useRef<HTMLDivElement>(null);
  const count = slides.length;

  const options = useMemo<CarouselOptions>(
    () => ({ count, perView, loop, autoplay }),
    [count, perView, loop, autoplay],
  );
  const [scroller] = useState(
    () => new CarouselScroller(options, index ?? defaultIndex),
  );
  const { current, positions, playing, announced } = useSyncExternalStore(
    scroller.subscribe,
    () => scroller.view,
    () => scroller.view,
  );
  const [, setAttached] = useState(false);

  useLayoutEffect(() => {
    scroller.listen(onIndexChange);
  }, [scroller, onIndexChange]);

  useLayoutEffect(() => {
    scroller.update(options);
    scroller.report();
  }, [scroller, options, slides]);

  useLayoutEffect(() => {
    if (index !== undefined) scroller.show(index);
  }, [scroller, index]);

  useLayoutEffect(() => {
    if (!track.current) return undefined;
    const detach = scroller.attach(track.current);
    scroller.report();
    // React follows the scroller only after the first paint: this change of
    // state draws the measured positions before it.
    setAttached(true);
    return detach;
  }, [scroller]);

  /** Pauses the rotation while the mouse is over the carousel. */
  function handleHover(event: PointerEvent, hovered: boolean): void {
    if (event.pointerType === 'mouse') scroller.hover(hovered);
  }

  /** Stops the rotation when the focus enters the carousel. */
  function handleFocus(event: FocusEvent): void {
    const rotation = event.target.closest('.ohmyui-carousel__rotation');
    if (!rotation) scroller.stopRotation();
  }

  /** Moves with the arrow keys, Home and End on the row. */
  function handleKeyDown(event: KeyboardEvent): void {
    if (event.target !== track.current) return;
    if (scroller.moveWithKey(event)) event.preventDefault();
  }

  /** A slide, named after its label and its position. */
  function renderSlide(
    slide: OhmyuiCarouselSlide,
    position: number,
  ): ReactNode {
    const attributes: HTMLAttributes<HTMLElement> & Attributes = {
      key: slide.id ?? position,
      className: 'ohmyui-carousel-slide',
      role: 'group',
      'aria-roledescription': texts.slide,
      'aria-label': interpolate(
        slide.label ? texts.slideNamed : texts.slideLabel,
        { name: slide.label ?? '', index: position + 1, count },
      ),
    };
    return createElement('ohmyui-carousel-slide', attributes, slide.content);
  }

  /** The button that starts and stops the rotation. */
  function renderRotation(): ReactNode {
    return (
      <button
        type="button"
        className="ohmyui-carousel__button ohmyui-carousel__rotation"
        aria-label={playing ? texts.stop : texts.start}
        onClick={() => scroller.toggleRotation()}
      >
        {playing ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
      </button>
    );
  }

  /** The buttons that show the previous and the next position. */
  function renderArrows(): ReactNode {
    return (
      <>
        <button
          type="button"
          className="ohmyui-carousel__button ohmyui-carousel__arrow ohmyui-carousel__arrow--previous"
          aria-label={texts.previous}
          disabled={!loop && current === 0}
          onClick={() => scroller.previous()}
        >
          <ChevronLeft aria-hidden="true" />
        </button>
        <button
          type="button"
          className="ohmyui-carousel__button ohmyui-carousel__arrow ohmyui-carousel__arrow--next"
          aria-label={texts.next}
          disabled={!loop && current === positions - 1}
          onClick={() => scroller.next()}
        >
          <ChevronRight aria-hidden="true" />
        </button>
      </>
    );
  }

  /** One button for each position. */
  function renderDots(): ReactNode {
    return (
      <div className="ohmyui-carousel__dots">
        {Array.from({ length: positions }, (_, page) => (
          <button
            key={page}
            type="button"
            className={classNames({
              'ohmyui-carousel__dot': true,
              'ohmyui-carousel__dot--current': page === current,
            })}
            aria-label={interpolate(texts.goTo, { index: page + 1 })}
            aria-current={page === current ? 'true' : undefined}
            onClick={() => scroller.goTo(page)}
          />
        ))}
      </div>
    );
  }

  const moves = positions > 1;
  const trackStop = moves ? 0 : undefined;
  const trackStyle = { '--ohmyui-carousel-per-view': perView };
  const classes = classNames({
    'ohmyui-carousel': true,
    [`ohmyui-carousel--${variant}`]: true,
    'ohmyui-carousel--arrows-below': arrowPlacement === 'below',
  });
  // The host listens to the keys in place of the row, which is not a control
  // for the accessibility rules of JSX.
  return createElement(
    'ohmyui-carousel',
    {
      onKeyDown: handleKeyDown,
      onFocus: handleFocus,
      onPointerEnter: (event: PointerEvent) => handleHover(event, true),
      onPointerLeave: (event: PointerEvent) => handleHover(event, false),
    },
    <section
      ref={ref}
      className={classes}
      aria-roledescription={texts.roleDescription}
      aria-label={label || texts.label}
    >
      {autoplay > 0 && moves ? renderRotation() : null}
      {arrows && moves ? renderArrows() : null}
      <div
        ref={track}
        className="ohmyui-carousel__track"
        style={trackStyle as CSSProperties}
        tabIndex={trackStop}
        role={moves ? 'group' : undefined}
        aria-label={moves ? texts.slides : undefined}
      >
        {slides.map(renderSlide)}
      </div>
      {indicators && moves ? renderDots() : null}
      <span className="ohmyui-carousel__status" role="status">
        {announced === null
          ? ''
          : interpolate(texts.status, { index: announced + 1, count })}
      </span>
    </section>,
  );
}
