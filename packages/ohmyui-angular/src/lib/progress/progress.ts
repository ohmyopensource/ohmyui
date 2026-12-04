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
 * @file progress.ts
 * @description ProgressComponent (`ohmyui-progress`): a bar or a circle that
 * shows how much of a task is done, or that a task is running when the amount
 * is unknown, in eight colors and four sizes, with an optional label and
 * percentage.
 */

import {
  ChangeDetectionStrategy,
  Component,
  Input,
  inject,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { OhmyuiI18n } from '../i18n/i18n';

/** Shape of the indicator. */
export type ProgressShape = 'bar' | 'circle';

/** Color of the completed part. */
export type ProgressVariant =
  | 'primary'
  | 'secondary'
  | 'tertiary'
  | 'success'
  | 'warning'
  | 'error'
  | 'info'
  | 'neutral';

/**
 * Size: the height of a bar, from 4 to 12 pixels, or the diameter of a
 * circle, from 32 to 64 pixels.
 */
export type ProgressSize = 'xs' | 'sm' | 'md' | 'lg';

let nextProgressId = 0;

/**
 * Progress indicator. Screen readers read it as a progress bar with the label
 * as its name and the current value, or as a running task when the value is
 * null.
 */
@Component({
  selector: 'ohmyui-progress',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './progress.html',
  styleUrl: './progress.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProgressComponent {
  private readonly i18n = inject(OhmyuiI18n);

  /** Id of the label, which names the progress bar. */
  readonly labelId = `ohmyui-progress-label-${nextProgressId++}`;

  /**
   * Amount of work done, from 0 to `max`. Null when the amount is unknown:
   * the indicator moves without showing a value.
   */
  @Input() value: number | null = 0;
  /** Amount of work of the whole task. */
  @Input() max = 100;
  /** Shape of the indicator. */
  @Input() shape: ProgressShape = 'bar';
  /** Color of the completed part. */
  @Input() variant: ProgressVariant = 'primary';
  /** Size of the indicator and of its texts. */
  @Input() size: ProgressSize = 'md';
  /** Visible label, which names the progress bar. */
  @Input() label = '';
  /**
   * Whether the percentage is shown: next to the label of a bar, inside a
   * circle.
   */
  @Input() showValue = false;
  /**
   * Value read by screen readers in place of the percentage, such as
   * "3 of 10 files".
   */
  @Input() valueText = '';
  /**
   * Name for screen readers when there is no label, in place of the default
   * one.
   */
  @Input() ariaLabel = '';

  /** Whether the amount of work is unknown. */
  get indeterminate(): boolean {
    return this.value === null;
  }

  /** Share of the work done, from 0 to 100. */
  get percent(): number {
    if (this.value === null || this.max <= 0) {
      return 0;
    }
    return Math.min(100, Math.max(0, (this.value / this.max) * 100));
  }

  /** Percentage shown to sighted users. */
  get percentText(): string {
    return `${Math.round(this.percent)}%`;
  }

  /** Whether the percentage is visible. */
  get valueVisible(): boolean {
    return this.showValue && !this.indeterminate;
  }

  /** Name for screen readers when there is no visible label. */
  get accessibleName(): string | null {
    return this.label
      ? null
      : this.ariaLabel || this.i18n.messages().progress.label;
  }

  /** Current value for screen readers, kept between 0 and `max`. */
  get ariaValueNow(): number | null {
    return this.value === null
      ? null
      : Math.min(this.max, Math.max(0, this.value));
  }

  /** CSS classes of the progress indicator. */
  get classes(): Record<string, boolean> {
    return {
      [`ohmyui-progress--${this.shape}`]: true,
      [`ohmyui-progress--${this.variant}`]: true,
      [`ohmyui-progress--${this.size}`]: true,
      'ohmyui-progress--indeterminate': this.indeterminate,
    };
  }
}
