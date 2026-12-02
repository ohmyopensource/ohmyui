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
 * @file popover-trigger.ts
 * @description PopoverTriggerDirective (`[ohmyuiPopoverTrigger]`): turns a
 * button into the trigger of a popover, which it opens and closes on click and
 * describes to screen readers with `aria-haspopup`, `aria-expanded` and
 * `aria-controls`.
 */

import { Directive, ElementRef, Input, inject } from '@angular/core';
import { PopoverComponent } from './popover';

/**
 * Trigger of a popover: `<button [ohmyuiPopoverTrigger]="popover">`, where
 * `popover` is a template reference to an `ohmyui-popover`.
 */
@Directive({
  selector: '[ohmyuiPopoverTrigger]',
  standalone: true,
  host: {
    'aria-haspopup': 'dialog',
    '[attr.aria-expanded]': 'popover?.isOpen() ?? false',
    '[attr.aria-controls]': 'popover?.panelId ?? null',
    '(click)': 'toggle()',
    '(keydown.escape)': 'closeOnEscape($event)',
  },
})
export class PopoverTriggerDirective {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  /** Popover opened by the trigger. */
  @Input('ohmyuiPopoverTrigger') popover: PopoverComponent | null = null;

  /** Opens or closes the popover next to the trigger. */
  toggle(): void {
    this.popover?.toggle(this.host.nativeElement);
  }

  /** Closes an open popover with Escape while the trigger has the focus. */
  closeOnEscape(event: Event): void {
    if (this.popover?.isOpen()) {
      event.stopPropagation();
      this.popover.close(true);
    }
  }
}
