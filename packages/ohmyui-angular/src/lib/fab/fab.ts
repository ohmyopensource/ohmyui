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
 * @file fab.ts
 * @description FabComponent (`ohmyui-fab`): a floating action button, round
 * with an icon or extended with its label, inline or fixed to a corner of
 * the viewport, in eight colors and three sizes.
 */

import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  EventEmitter,
  Input,
  Output,
  ViewChild,
} from '@angular/core';
import { NgClass } from '@angular/common';
import { LucideDynamicIcon, LucideIconData, LucidePlus } from '@lucide/angular';

/** Color of a floating action button. */
export type FabVariant =
  | 'primary'
  | 'secondary'
  | 'tertiary'
  | 'success'
  | 'warning'
  | 'error'
  | 'info'
  | 'neutral';

/** Size of a floating action button: 40, 56 or 64 pixels. */
export type FabSize = 'sm' | 'md' | 'lg';

/**
 * Place of a floating action button: in the flow of the page (`inline`) or
 * fixed to a corner of the viewport, on the side where lines start or end.
 */
export type FabPlacement =
  'inline' | 'bottom-end' | 'bottom-start' | 'top-end' | 'top-start';

/** Kind of popup that a floating action button opens. */
export type FabPopup = 'menu' | 'dialog' | 'listbox';

/**
 * Floating action button: the main action of a page, as a round button with
 * an icon or, with `extended`, a pill with the icon and the label. The label
 * is always the accessible name, hidden on screen when the button is round.
 * It sits in the flow of the page or, with `placement`, in a corner of the
 * viewport above the content, away from the safe areas of the screen.
 */
@Component({
  selector: 'ohmyui-fab',
  standalone: true,
  imports: [NgClass, LucideDynamicIcon],
  templateUrl: './fab.html',
  styleUrl: './fab.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[attr.data-placement]': 'placement' },
})
export class FabComponent {
  /** Icon of the button. */
  @Input() icon: LucideIconData | null = LucidePlus.icon;
  /**
   * Name of the action. It is the accessible name of the button, and the
   * visible text with `extended`.
   */
  @Input() label = '';
  /** Whether the button shows its label beside the icon. */
  @Input() extended = false;
  /** Color of the button. */
  @Input() variant: FabVariant = 'primary';
  /** Size of the button. */
  @Input() size: FabSize = 'md';
  /** Place of the button. */
  @Input() placement: FabPlacement = 'inline';
  /** Whether the button is disabled. */
  @Input() disabled = false;
  /** Type of the native button. */
  @Input() type: 'button' | 'submit' | 'reset' = 'button';
  /**
   * Whether the popup that the button opens is open (`aria-expanded`), or
   * `null` when the button opens nothing.
   */
  @Input() ariaExpanded: boolean | null = null;
  /** Id of the element that the button opens (`aria-controls`). */
  @Input() ariaControls = '';
  /** Kind of popup that the button opens (`aria-haspopup`). */
  @Input() ariaHaspopup: FabPopup | null = null;

  /** Emitted when the button is clicked. */
  @Output() clicked = new EventEmitter<MouseEvent>();

  @ViewChild('button', { static: true })
  private button!: ElementRef<HTMLButtonElement>;

  /** CSS classes of the button. */
  get classes(): Record<string, boolean> {
    return {
      [`ohmyui-fab--${this.variant}`]: true,
      [`ohmyui-fab--${this.size}`]: true,
      'ohmyui-fab--extended': this.extended,
    };
  }

  /** Moves the focus to the button. */
  focus(options?: FocusOptions): void {
    this.button.nativeElement.focus(options);
  }

  /** Emits `clicked`. */
  onClick(event: MouseEvent): void {
    if (!this.disabled) this.clicked.emit(event);
  }
}
