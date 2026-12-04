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
 * @file spinner.ts
 * @description SpinnerComponent (`ohmyui-spinner`): a spinning ring that shows
 * that something is loading, in eight colors or the color of the text around
 * it, in five sizes, with an optional visible label and a loading message for
 * screen readers.
 */

import {
  ChangeDetectionStrategy,
  Component,
  Input,
  inject,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { OhmyuiI18n } from '../i18n/i18n';

/**
 * Color of the ring: a color of the palette, or `current` for the color of
 * the text around the spinner.
 */
export type SpinnerVariant =
  | 'primary'
  | 'secondary'
  | 'tertiary'
  | 'success'
  | 'warning'
  | 'error'
  | 'info'
  | 'neutral'
  | 'current';

/** Size of the ring: 12, 16, 24, 36 or 48 pixels. */
export type SpinnerSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

/** Side of the ring where the label sits. */
export type SpinnerLabelPosition = 'end' | 'bottom';

/**
 * Loading indicator. It is a status for screen readers, which read the
 * visible label or, without one, a loading message in the current language.
 */
@Component({
  selector: 'ohmyui-spinner',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './spinner.html',
  styleUrl: './spinner.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SpinnerComponent {
  private readonly i18n = inject(OhmyuiI18n);

  /** Color of the ring. */
  @Input() variant: SpinnerVariant = 'primary';
  /** Size of the ring and of the label. */
  @Input() size: SpinnerSize = 'md';
  /** Visible text next to the ring. Empty for the ring alone. */
  @Input() label = '';
  /** Side of the ring where the label sits. */
  @Input() labelPosition: SpinnerLabelPosition = 'end';
  /**
   * Loading message for screen readers, in place of the default one. Read
   * only when there is no label.
   */
  @Input() ariaLabel = '';
  /**
   * Whether the spinner is hidden from screen readers. Set it when an element
   * around the spinner already announces the loading state.
   */
  @Input() decorative = false;

  /** Loading message for screen readers, read when there is no label. */
  get hiddenLabel(): string {
    return this.ariaLabel || this.i18n.messages().spinner.label;
  }

  /** CSS classes of the spinner. */
  get classes(): Record<string, boolean> {
    return {
      [`ohmyui-spinner--${this.variant}`]: true,
      [`ohmyui-spinner--${this.size}`]: true,
      [`ohmyui-spinner--label-${this.labelPosition}`]: !!this.label,
    };
  }
}
