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
 * @file context-menu.tsx
 * @description ContextMenu: an area of the page with a context menu, the menu
 * of DropdownMenu that opens at the pointer on a right click, below the
 * focused element with Shift+F10 or the Menu key, and at the finger with a
 * long press. It takes the place of `ohmyuiContextMenu` of the Angular
 * library, and its menu renders the same HTML.
 */

'use client';

import {
  createElement,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type FocusEvent,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
  type ReactNode,
  type Ref,
} from 'react';
import type { MenuPoint } from '@ohmyopensource/ohmyui-core-js';
import { isRtl } from '../utils/direction.js';
import { useLatest } from '../utils/latest.js';
import { mergeRefs } from '../utils/merge-refs.js';
import { useOutsideClick } from '../utils/outside-click.js';
import type {
  OhmyuiDropdownMenuItem,
  OhmyuiDropdownMenuSelectEvent,
  OhmyuiDropdownMenuSize,
  OhmyuiDropdownMenuVariant,
} from './dropdown-menu.js';
import {
  DropdownMenuPanel,
  type MenuEntry,
  type MenuFocusRequest,
} from './dropdown-menu-panel.js';
import { useMenuChoices } from './menu-choices.js';

/** Props of ContextMenu. */
export interface OhmyuiContextMenuProps {
  /**
   * Area that opens the menu. It should hold an element that takes the focus,
   * for the keyboard.
   */
  children?: ReactNode;
  /** Entries of the menu. */
  items?: readonly OhmyuiDropdownMenuItem[];
  /** Accessible name of the menu, which has no button to name it. */
  ariaLabel: string;
  /** Color of the highlighted item, the check marks and the focus ring. */
  variant?: OhmyuiDropdownMenuVariant;
  /** Size of the text of the items. */
  size?: OhmyuiDropdownMenuSize;
  /** Whether the area keeps the menu of the browser. */
  disabled?: boolean;
  /** Called when an item is chosen. */
  onSelected?: (event: OhmyuiDropdownMenuSelectEvent) => void;
  /**
   * Called when the menu opens, with the element under the pointer, or the one
   * that has the focus: around a table, it tells the row of the menu.
   */
  onOpened?: (target: Element) => void;
  /** Called when the menu closes. */
  onClosed?: () => void;
  /** Element of the menu. */
  ref?: Ref<HTMLDivElement>;
}

/** Open menu. */
interface MenuOpening extends MenuFocusRequest {
  /** Point where the menu opened. */
  point: MenuPoint;
  /** Time when the menu opened, in milliseconds. */
  time: number;
}

/** Finger that stays down on the area. */
interface LongPress extends MenuPoint {
  /** Timer that opens the menu. */
  timer: ReturnType<typeof setTimeout>;
}

/** Time in milliseconds a finger stays down to open the menu. */
const LONG_PRESS = 500;
/** Distance in pixels a finger can move and still open the menu. */
const LONG_PRESS_SLOP = 10;
/**
 * Time in milliseconds after opening during which a `contextmenu` event
 * belongs to the same gesture: Android sends one after a long press.
 */
const SAME_GESTURE = 1000;

/** Whether an event happened in an open menu. */
function isInMenu(target: EventTarget): boolean {
  return target instanceof Element && !!target.closest('.ohmyui-menu');
}

/**
 * Area of the page with a context menu. A right click opens the menu at the
 * pointer with the focus on the menu itself; Shift+F10 and the Menu key open
 * it below the focused element, on its first item; a long press opens it at
 * the finger. A right click with Shift keeps the menu of the browser. An area
 * inside another one opens its own menu.
 */
export function OhmyuiContextMenu({
  children,
  items = [],
  ariaLabel,
  variant = 'primary',
  size = 'md',
  disabled = false,
  onSelected,
  onOpened,
  onClosed,
  ref,
}: OhmyuiContextMenuProps) {
  const id = `ohmyui-context-menu-${useId()}`;
  const root = useRef<HTMLElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const menuRef = useMemo(() => mergeRefs(menu, ref), [ref]);
  const [opening, setOpening] = useState<MenuOpening | null>(null);
  const [checked, choose] = useMenuChoices(items, onSelected);
  const returnFocus = useRef<HTMLElement | null>(null);
  const press = useRef<LongPress>(undefined);
  const callbacks = useLatest({ onOpened, onClosed });
  const open = opening !== null;

  const wasOpen = useRef(false);
  useLayoutEffect(() => {
    if (wasOpen.current && !open) callbacks.current.onClosed?.();
    wasOpen.current = open;
  }, [open, callbacks]);

  /** Closes the menu. */
  function close(): void {
    setOpening(null);
  }

  /**
   * Closes the menu and gives the focus back to the element that had it. After
   * Tab the browser moves the focus on from there.
   */
  function dismiss(): void {
    returnFocus.current?.focus();
    close();
  }

  // A press on the area closes the menu too, before it opens again.
  useOutsideClick(menu, open, close, 'pointerdown');

  /** Opens the menu at a point, for an element of the area. */
  function openAt(
    point: MenuPoint,
    target: MenuFocusRequest['target'],
    element: Element,
  ): void {
    const active = document.activeElement;
    if (!menu.current?.contains(active)) {
      returnFocus.current =
        active instanceof HTMLElement && active !== document.body
          ? active
          : null;
    }
    setOpening({ point, target, time: performance.now() });
    callbacks.current.onOpened?.(element);
  }

  /**
   * Whether an event happened on this area, and not in an open menu or in an
   * area inside this one, which has its own menu.
   */
  function isOnArea(target: EventTarget): target is Element {
    return (
      target instanceof Element &&
      !isInMenu(target) &&
      target.closest('ohmyui-context-menu') === root.current
    );
  }

  /** Stops the long press. */
  function cancelPress(): void {
    clearTimeout(press.current?.timer);
    press.current = undefined;
  }
  useEffect(() => () => clearTimeout(press.current?.timer), []);

  /** Opens the menu at the pointer on a right click. */
  function handleContextMenu(event: MouseEvent<HTMLElement>): void {
    if (disabled) return;
    const sameGesture =
      opening !== null && performance.now() - opening.time < SAME_GESTURE;
    // A right click in the open menu, the event that Windows sends after the
    // Menu key, or the one of the gesture that opened the menu, does not show
    // the menu of the browser over it.
    if (isInMenu(event.target) || sameGesture) {
      event.preventDefault();
      return;
    }
    if (!isOnArea(event.target)) return;
    if (event.shiftKey && event.button === 2) return;
    event.preventDefault();
    cancelPress();
    const point = { x: event.clientX, y: event.clientY };
    openAt(point, 'menu', event.target);
  }

  /** Opens the menu below the focused element with Shift+F10 or Menu. */
  function handleKeyDown(event: KeyboardEvent<HTMLElement>): void {
    const menuKey =
      event.key === 'ContextMenu' || (event.shiftKey && event.key === 'F10');
    if (disabled || !menuKey || !isOnArea(event.target)) return;
    event.preventDefault();
    const box = event.target.getBoundingClientRect();
    const x = isRtl(event.target) ? box.right : box.left;
    openAt({ x, y: box.bottom }, 'first', event.target);
  }

  /** Starts the long press of a finger. */
  function handlePointerDown(event: PointerEvent<HTMLElement>): void {
    cancelPress();
    const { target, pointerType, clientX: x, clientY: y } = event;
    if (disabled || pointerType !== 'touch' || !isOnArea(target)) return;
    const timer = setTimeout(() => {
      press.current = undefined;
      openAt({ x, y }, 'menu', target);
    }, LONG_PRESS);
    press.current = { x, y, timer };
  }

  /** Stops the long press when the finger moves, as it scrolls. */
  function handlePointerMove(event: PointerEvent<HTMLElement>): void {
    if (!press.current) return;
    const { x, y } = press.current;
    const moved = Math.hypot(event.clientX - x, event.clientY - y);
    if (moved > LONG_PRESS_SLOP) cancelPress();
  }

  /** Closes the menu when the focus moves outside it. */
  function handleBlur(event: FocusEvent<HTMLElement>): void {
    const next = event.relatedTarget;
    if (open && next && !menu.current?.contains(next)) close();
  }

  /** Chooses an item, and closes the menu unless it stays open. */
  function handleChose(entry: MenuEntry, closes: boolean): void {
    choose(entry);
    if (closes) dismiss();
  }

  return createElement(
    'ohmyui-context-menu',
    {
      ref: root,
      // The long press opens this menu and not the one of iOS.
      style: {
        display: 'contents',
        WebkitTouchCallout: disabled ? undefined : 'none',
      },
      onContextMenu: handleContextMenu,
      onKeyDown: handleKeyDown,
      onPointerDown: handlePointerDown,
      onPointerMove: handlePointerMove,
      onPointerUp: cancelPress,
      onPointerCancel: cancelPress,
      onBlur: handleBlur,
    },
    children,
    <DropdownMenuPanel
      ref={menuRef}
      items={items}
      open={open}
      focus={opening}
      point={opening?.point}
      id={id}
      ariaLabel={ariaLabel}
      checked={checked}
      variant={variant}
      size={size}
      side="bottom"
      align="start"
      onChose={handleChose}
      onDismissed={dismiss}
    />,
  );
}
