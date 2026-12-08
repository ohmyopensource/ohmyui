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
 * @file context-menu-trigger.ts
 * @description ContextMenuTriggerDirective (`[ohmyuiContextMenu]`): turns an
 * area of the page into the trigger of a context menu, a dropdown menu that
 * opens at the pointer on a right click, below the focused element with
 * Shift+F10 or the Menu key, and at the finger with a long press.
 */

import { DOCUMENT, Directive, Input, OnDestroy, inject } from '@angular/core';
import { DropdownMenuComponent } from './dropdown-menu';
import type { MenuFocus } from './dropdown-menu-panel';

/** Time in milliseconds a finger stays down to open the menu. */
const LONG_PRESS = 500;

/** Distance in pixels a finger can move and still open the menu. */
const LONG_PRESS_SLOP = 10;

/**
 * Time in milliseconds after opening during which a `contextmenu` event
 * belongs to the same gesture: Android sends one after a long press, and
 * Windows after the Menu key.
 */
const SAME_GESTURE = 1000;

/**
 * Trigger of a context menu: `<div [ohmyuiContextMenu]="menu">`, where
 * `menu` is a template reference to an `ohmyui-dropdown-menu`. A right
 * click opens the menu at the pointer with the focus on the menu itself;
 * Shift+F10 and the Menu key open it below the focused element, on its
 * first item; a long press opens it at the finger. A right click with
 * Shift keeps the menu of the browser, and so does a `null` menu.
 */
@Directive({
  selector: '[ohmyuiContextMenu]',
  standalone: true,
  host: {
    '[style.-webkit-touch-callout]': 'menu ? "none" : null',
    '(contextmenu)': 'onContextMenu($event)',
    '(keydown)': 'onKeydown($event)',
    '(pointerdown)': 'onPointerDown($event)',
    '(pointermove)': 'onPointerMove($event)',
    '(pointerup)': 'cancelPress()',
    '(pointercancel)': 'cancelPress()',
  },
})
export class ContextMenuTriggerDirective implements OnDestroy {
  private readonly document = inject(DOCUMENT);

  /** Menu opened by the area, or null for the menu of the browser. */
  @Input('ohmyuiContextMenu') menu: DropdownMenuComponent | null = null;
  /** Value returned with the chosen item, in `context`. */
  @Input('ohmyuiContextMenuData') data: unknown;

  private openedAt = -Infinity;
  private press?: {
    x: number;
    y: number;
    timer: ReturnType<typeof setTimeout>;
  };

  /**
   * Stops the `contextmenu` event that Windows sends after the Menu key,
   * when the focus is already in the menu.
   */
  private readonly onLateContextMenu = (event: Event): void => {
    this.document.removeEventListener(
      'contextmenu',
      this.onLateContextMenu,
      true,
    );
    if (this.sameGesture() && this.menu?.contains(event.target)) {
      event.preventDefault();
    }
  };

  /** Opens the menu at the pointer on a right click. */
  onContextMenu(event: MouseEvent): void {
    const menu = this.menu;
    if (!menu) return;
    // A right click in the open menu, or the event of the gesture that
    // opened it, does not show the menu of the browser over it.
    if (menu.contains(event.target) || this.sameGesture()) {
      event.preventDefault();
      return;
    }
    if (event.shiftKey && event.button === 2) return;
    event.preventDefault();
    this.cancelPress();
    this.openAt(event.clientX, event.clientY, 'menu');
  }

  /** Opens the menu below the focused element with Shift+F10 or Menu. */
  onKeydown(event: KeyboardEvent): void {
    const menu = this.menu;
    const target = event.target as HTMLElement | null;
    const menuKey =
      event.key === 'ContextMenu' || (event.shiftKey && event.key === 'F10');
    if (!menu || !target || !menuKey || menu.contains(target)) return;
    event.preventDefault();
    const box = target.getBoundingClientRect();
    const view = this.document.defaultView;
    const rtl = view?.getComputedStyle(target).direction === 'rtl';
    this.openAt(rtl ? box.right : box.left, box.bottom, 'first');
    this.document.addEventListener('contextmenu', this.onLateContextMenu, true);
  }

  /** Starts the long press of a finger. */
  onPointerDown(event: PointerEvent): void {
    this.cancelPress();
    if (!this.menu || event.pointerType !== 'touch') return;
    const { clientX: x, clientY: y } = event;
    const timer = setTimeout(() => {
      this.press = undefined;
      this.openAt(x, y, 'menu');
    }, LONG_PRESS);
    this.press = { x, y, timer };
  }

  /** Cancels the long press when the finger moves, as it scrolls. */
  onPointerMove(event: PointerEvent): void {
    if (!this.press) return;
    const moved = Math.hypot(
      event.clientX - this.press.x,
      event.clientY - this.press.y,
    );
    if (moved > LONG_PRESS_SLOP) this.cancelPress();
  }

  /** Cancels the long press. */
  cancelPress(): void {
    if (!this.press) return;
    clearTimeout(this.press.timer);
    this.press = undefined;
  }

  ngOnDestroy(): void {
    this.cancelPress();
    this.document.removeEventListener(
      'contextmenu',
      this.onLateContextMenu,
      true,
    );
  }

  private openAt(x: number, y: number, focus: MenuFocus): void {
    this.openedAt = performance.now();
    this.menu?.openAt(x, y, focus, this.data);
  }

  /** Whether the menu is open since a moment, from this area. */
  private sameGesture(): boolean {
    return (
      !!this.menu?.isOpen() && performance.now() - this.openedAt < SAME_GESTURE
    );
  }
}
