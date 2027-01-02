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
 * @file outside-click.ts
 * @description useOutsideClick: follows the clicks, or the presses, outside of
 * an element, and Tab that leaves the page from it, for the panels and the
 * menus that close on them.
 */

import { useEffect, type RefObject } from 'react';
import { onTabOut } from '@ohmyopensource/ohmyui-core-js';
import { useLatest } from './latest.js';

/**
 * Calls `onOutsideClick` on every click outside of an element, or as soon as a
 * pointer is pressed there, and when Tab takes the focus from the element to
 * the browser. A focus that moves to another element of the page is for the
 * component to follow.
 *
 * @param element Element whose inner clicks are ignored.
 * @param active Whether to follow the clicks, as while a panel is open.
 * @param onOutsideClick Function called when the user leaves the element.
 * @param type Event to follow: `pointerdown` also comes from the right button,
 * which opens a menu elsewhere, and from the start of a scroll on a touch
 * screen.
 */
export function useOutsideClick(
  element: RefObject<HTMLElement | null>,
  active: boolean,
  onOutsideClick: () => void,
  type: 'click' | 'pointerdown' = 'click',
): void {
  const latest = useLatest(onOutsideClick);
  useEffect(() => {
    if (!active) return undefined;
    const handleClick = (event: Event) => {
      const target = event.target;
      if (target instanceof Node && element.current?.contains(target)) return;
      latest.current();
    };
    // In the capture phase, the click that opened the panel from another
    // element has already passed the document, so it does not close it.
    document.addEventListener(type, handleClick, true);
    const stop = element.current
      ? onTabOut(element.current, () => latest.current())
      : undefined;
    return () => {
      document.removeEventListener(type, handleClick, true);
      stop?.();
    };
  }, [element, active, latest, type]);
}
