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
 * @file top-layer.ts
 * @description useTopLayer: opens an element in the top layer of the page and
 * keeps it next to its anchor while the page scrolls or changes size; with
 * the size of the viewport and the move of the element to its place.
 */

import { useLayoutEffect, type RefObject } from 'react';
import type {
  OverlayPlacement,
  OverlaySize,
} from '@ohmyopensource/ohmyui-core-js';
import { useLatest } from './latest.js';

/** Size of the viewport, without the scrollbar. */
export function viewportSize(): OverlaySize {
  return {
    width: document.documentElement.clientWidth || window.innerWidth,
    height: window.innerHeight,
  };
}

/**
 * Moves an overlay to its place, and tells the stylesheet its side with
 * `data-side`.
 *
 * @param element Element of the overlay.
 * @param placement Place given by `placeOverlay`.
 */
export function moveOverlay(
  element: HTMLElement,
  placement: OverlayPlacement,
): void {
  element.style.top = `${placement.top}px`;
  element.style.left = `${placement.left}px`;
  element.setAttribute('data-side', placement.side);
}

/**
 * Shows an element with `popover="manual"` in the top layer while it is open,
 * and places it at every render, scroll and change of the size of the page.
 *
 * @param overlay The element.
 * @param open Whether it is open.
 * @param place Function that places the element next to its anchor.
 */
export function useTopLayer(
  overlay: RefObject<HTMLElement | null>,
  open: boolean,
  place: () => void,
): void {
  const latest = useLatest(place);
  useLayoutEffect(() => {
    const element = overlay.current;
    if (!open || !element) return undefined;
    let frame = 0;
    const follow = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => latest.current());
    };
    element.showPopover?.();
    window.addEventListener('scroll', follow, true);
    window.addEventListener('resize', follow);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', follow, true);
      window.removeEventListener('resize', follow);
      element.hidePopover?.();
    };
  }, [overlay, open, latest]);
  // Every render can change the size of the element.
  useLayoutEffect(() => {
    if (open) latest.current();
  });
}
