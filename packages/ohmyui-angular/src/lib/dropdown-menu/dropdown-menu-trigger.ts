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
 * @file dropdown-menu-trigger.ts
 * @description DropdownMenuTriggerDirective (`[ohmyuiMenuTrigger]`): turns a
 * button into the trigger of a dropdown menu, which it opens on click, Enter,
 * Space and the up and down arrows, names, and describes to screen readers
 * with `aria-haspopup`, `aria-expanded` and `aria-controls`.
 */

import { Directive, ElementRef, Input, OnInit, inject } from '@angular/core';
import { DropdownMenuComponent } from './dropdown-menu';

let nextMenuTriggerId = 0;

/**
 * Trigger of a dropdown menu: `<button [ohmyuiMenuTrigger]="menu">`, where
 * `menu` is a template reference to an `ohmyui-dropdown-menu`. The text of
 * the button names the menu. A click with the pointer opens the menu with
 * the focus on the menu itself; Enter, Space and Arrow Down open it on the
 * first item, Arrow Up on the last.
 */
@Directive({
  selector: '[ohmyuiMenuTrigger]',
  standalone: true,
  host: {
    'aria-haspopup': 'menu',
    '[attr.aria-expanded]': 'menu?.isOpen() ?? false',
    '[attr.aria-controls]': 'menu?.menuId ?? null',
    '(click)': 'onClick($event)',
    '(keydown)': 'onKeydown($event)',
  },
})
export class DropdownMenuTriggerDirective implements OnInit {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  /** Menu opened by the trigger. */
  @Input('ohmyuiMenuTrigger') menu: DropdownMenuComponent | null = null;
  /** Value returned with the chosen item, in `context`. */
  @Input('ohmyuiMenuTriggerData') data: unknown;

  ngOnInit(): void {
    const element = this.host.nativeElement;
    // The menu is named by the trigger through its id.
    if (!element.id) element.id = `ohmyui-menu-trigger-${nextMenuTriggerId++}`;
  }

  /**
   * Opens or closes the menu. A click from Enter or Space has no pointer
   * position (`detail` 0) and puts the focus on the first item.
   */
  onClick(event: MouseEvent): void {
    this.menu?.toggle(
      this.host.nativeElement,
      event.detail === 0 ? 'first' : 'menu',
      this.data,
    );
  }

  /** Opens the menu with the arrows and closes it with Escape. */
  onKeydown(event: KeyboardEvent): void {
    if (!this.menu) return;
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      if (!this.menu.isOpen()) {
        this.menu.open(
          this.host.nativeElement,
          event.key === 'ArrowUp' ? 'last' : 'first',
          this.data,
        );
      }
      return;
    }
    if (event.key === 'Escape' && this.menu.isOpen()) {
      event.stopPropagation();
      this.menu.close(true);
    }
  }
}
