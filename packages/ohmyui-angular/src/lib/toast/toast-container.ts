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
 * @file toast-container.ts
 * @description ToastContainerComponent (`ohmyui-toast-container`): the stacks
 * of the toasts of ToastService, one for each screen position in use, inside
 * one region named "Notifications", and the live regions that read each new
 * toast to screen readers, politely or, for errors and warnings, at once.
 */

import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { OhmyuiI18n } from '../i18n/i18n';
import { TOAST_POSITIONS, ToastService } from './toast';
import type { Toast, ToastPosition } from './toast';
import { ToastItemComponent } from './toast-item';

/** Variants that screen readers hear at once, interrupting other speech. */
const URGENT_VARIANTS: ReadonlySet<string> = new Set(['error', 'warning']);

/**
 * Shows the toasts of ToastService. Place it once, in the root template of the
 * application. Each position in use has its own fixed stack; at the bottom
 * positions the stack grows upwards. Below 480px the stacks take the whole
 * width of the screen.
 */
@Component({
  selector: 'ohmyui-toast-container',
  standalone: true,
  imports: [CommonModule, ToastItemComponent],
  templateUrl: './toast-container.html',
  styleUrl: './toast-container.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ToastContainerComponent {
  private readonly toastService = inject(ToastService);
  private readonly i18n = inject(OhmyuiI18n);

  /** Toasts of each position, from the oldest to the newest. */
  readonly stacks = computed(() => {
    const stacks = Object.fromEntries(
      TOAST_POSITIONS.map((position) => [position, [] as Toast[]]),
    ) as Record<ToastPosition, Toast[]>;
    for (const toast of this.toastService.toasts()) {
      stacks[toast.position].push(toast);
    }
    return stacks;
  });

  /** Positions with at least one toast. */
  readonly activePositions = computed(() =>
    TOAST_POSITIONS.filter((position) => this.stacks()[position].length > 0),
  );

  /** Toasts that screen readers hear when they are free. */
  readonly politeToasts = computed(() =>
    this.toastService.toasts().filter((t) => !URGENT_VARIANTS.has(t.variant)),
  );

  /** Toasts that screen readers hear at once. */
  readonly urgentToasts = computed(() =>
    this.toastService.toasts().filter((t) => URGENT_VARIANTS.has(t.variant)),
  );

  /** Accessible name of the region of the stacks. */
  get label(): string {
    return this.i18n.messages().toast.label;
  }

  /**
   * Text that screen readers hear for a toast: the name of the variant, the
   * title and the message.
   *
   * @param toast The toast.
   * @returns The text.
   */
  announcement(toast: Toast): string {
    const variant = this.i18n.messages().toast[toast.variant];
    const title = toast.title ? `${asSentence(toast.title)} ` : '';
    return `${variant}: ${title}${toast.message}`;
  }
}

/** Ends a text with a period unless it already ends with punctuation. */
function asSentence(text: string): string {
  const trimmed = text.trim();
  return /[.!?:;…]$/.test(trimmed) ? trimmed : `${trimmed}.`;
}
