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
 * @file tooltip.tsx
 * @description Tooltip (`ohmyui-tooltip`): a short text that describes the
 * element inside it, shown in the top layer next to it while the mouse is over
 * the element or the tooltip, or while the element has the keyboard focus, and
 * hidden with Escape. The element points to the text with `aria-describedby`.
 * It takes the place of TooltipDirective of the Angular library.
 */

'use client';

import {
  createElement,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type FocusEvent,
  type PointerEvent,
  type ReactElement,
} from 'react';
import { placeOverlay, type OverlaySide } from '@ohmyopensource/ohmyui-core-js';
import { anchorBox, anchorControl } from '../utils/anchor.js';
import { moveOverlay, useTopLayer, viewportSize } from '../utils/top-layer.js';

/** Side of the element where the tooltip opens. */
export type OhmyuiTooltipSide = OverlaySide;
/** Color of the tooltip. */
export type OhmyuiTooltipVariant =
  | 'primary'
  | 'secondary'
  | 'tertiary'
  | 'success'
  | 'warning'
  | 'error'
  | 'info'
  | 'neutral';

/** Props of Tooltip. */
export interface OhmyuiTooltipProps {
  /** Text of the tooltip. Empty for no tooltip. */
  text?: string;
  /** Side of the element where the tooltip opens. */
  side?: OhmyuiTooltipSide;
  /** Color of the tooltip. */
  variant?: OhmyuiTooltipVariant;
  /** Whether the tooltip is turned off. */
  disabled?: boolean;
  /** Delay in milliseconds before the tooltip shows on mouse over. */
  showDelay?: number;
  /** Delay in milliseconds before the tooltip hides when the mouse leaves. */
  hideDelay?: number;
  /** Element that the tooltip describes, such as a Button. */
  children: ReactElement;
}

/** Distance in pixels between the element and the tooltip. */
const OFFSET = 8;
/** Minimum distance in pixels between the tooltip and the viewport edges. */
const MARGIN = 8;

/** Whether an element has the focus from the keyboard. */
function hasKeyboardFocus(element: Element | null): boolean {
  if (!element) return false;
  try {
    return element.matches(':focus-visible');
  } catch {
    return element === document.activeElement;
  }
}

/** Ids of `aria-describedby` of an element, without one of them. */
function otherDescriptions(element: Element, id: string): string[] {
  return (element.getAttribute('aria-describedby') ?? '')
    .split(/\s+/)
    .filter((other) => other && other !== id);
}

/**
 * Tooltip of an element:
 * `<OhmyuiTooltip text="Copy the link">…</OhmyuiTooltip>` around it. The text
 * describes the element and does not name it: an icon button still needs its
 * own label. The tooltip does not open on touch, because a tap activates the
 * element.
 */
export function OhmyuiTooltip({
  text = '',
  side = 'top',
  variant = 'neutral',
  disabled = false,
  showDelay = 300,
  hideDelay = 100,
  children,
}: OhmyuiTooltipProps) {
  const id = `ohmyui-tooltip-${useId()}`;
  const root = useRef<HTMLElement>(null);
  const panel = useRef<HTMLSpanElement>(null);
  const active = !!text && !disabled;
  const [visible, setVisible] = useState(false);
  if (visible && !active) setVisible(false);

  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  useTopLayer(panel, visible, () => {
    const anchor = anchorBox(root.current);
    const element = panel.current;
    if (!anchor || !element) return;
    moveOverlay(
      element,
      placeOverlay(
        anchor,
        element.getBoundingClientRect(),
        viewportSize(),
        side,
        'center',
        OFFSET,
        MARGIN,
      ),
    );
  });

  // Add the text to the descriptions of the element, after each render, since
  // the element is not part of this component.
  useLayoutEffect(() => {
    const element = active ? anchorControl(root.current) : null;
    if (!element) return undefined;
    element.setAttribute(
      'aria-describedby',
      [...otherDescriptions(element, id), id].join(' '),
    );
    return () => {
      const others = otherDescriptions(element, id);
      if (others.length > 0) {
        element.setAttribute('aria-describedby', others.join(' '));
      } else {
        element.removeAttribute('aria-describedby');
      }
    };
  });

  // Hide with Escape, before a dialog around the element closes with it.
  useEffect(() => {
    if (!visible) return undefined;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      event.stopPropagation();
      clearTimeout(timer.current);
      setVisible(false);
    };
    document.addEventListener('keydown', handleKeyDown, true);
    return () => document.removeEventListener('keydown', handleKeyDown, true);
  }, [visible]);

  /** Shows or hides the tooltip after a delay, in place of the one waiting. */
  function schedule(show: boolean, delay: number): void {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setVisible(show), delay);
  }

  /** Shows the tooltip after the delay when a mouse enters the element. */
  function handlePointerEnter(event: PointerEvent<HTMLElement>): void {
    if (event.pointerType === 'mouse' && active) schedule(true, showDelay);
  }

  /**
   * Hides the tooltip after the delay when a mouse leaves the element and the
   * tooltip, unless the element keeps the keyboard focus.
   */
  function handlePointerLeave(event: PointerEvent<HTMLElement>): void {
    if (event.pointerType !== 'mouse') return;
    if (hasKeyboardFocus(anchorControl(root.current))) {
      clearTimeout(timer.current);
    } else {
      schedule(false, hideDelay);
    }
  }

  /** Shows the tooltip when the element gets the keyboard focus. */
  function handleFocus(event: FocusEvent<HTMLElement>): void {
    if (!active || !hasKeyboardFocus(event.target)) return;
    clearTimeout(timer.current);
    setVisible(true);
  }

  /** Hides the tooltip when the element loses the focus. */
  function handleBlur(): void {
    clearTimeout(timer.current);
    setVisible(false);
  }

  // The tooltip is a span, so that it can sit inside a paragraph.
  return createElement(
    'ohmyui-tooltip',
    {
      ref: root,
      style: { display: 'contents' },
      onPointerEnter: handlePointerEnter,
      onPointerLeave: handlePointerLeave,
      onFocus: handleFocus,
      onBlur: handleBlur,
    },
    children,
    active
      ? createElement(
          'ohmyui-tooltip-panel',
          null,
          <span
            ref={panel}
            className={`ohmyui-tooltip ohmyui-tooltip--${variant}`}
            popover="manual"
            role="tooltip"
            id={id}
          >
            {text}
          </span>,
        )
      : null,
  );
}
