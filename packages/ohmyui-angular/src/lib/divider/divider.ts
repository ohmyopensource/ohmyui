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
 * @file divider.ts
 * @description DividerComponent (`ohmyui-divider`): a horizontal or vertical
 * line that separates content, in eight colors, three line styles and four
 * thicknesses, with an optional label at the start, in the middle or at the
 * end of the line.
 */

import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

/** Direction of the line. */
export type DividerOrientation = 'horizontal' | 'vertical';

/** Color of the line. */
export type DividerVariant =
  | 'primary'
  | 'secondary'
  | 'tertiary'
  | 'success'
  | 'warning'
  | 'error'
  | 'info'
  | 'neutral';

/** Style of the line. */
export type DividerAppearance = 'solid' | 'dashed' | 'dotted';

/** Thickness of the line: 1, 2, 4 or 8 pixels. */
export type DividerSize = 'xs' | 'sm' | 'md' | 'lg';

/** Space before and after the line: 0, 8, 16 or 24 pixels. */
export type DividerSpacing = 'none' | 'sm' | 'md' | 'lg';

/** Position of the label along the line. */
export type DividerLabelPosition = 'start' | 'center' | 'end';

/**
 * Line that separates content. Screen readers announce it as a separator,
 * with the label as its name; set `decorative` when the separation is only
 * visual.
 */
@Component({
  selector: 'ohmyui-divider',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './divider.html',
  styleUrl: './divider.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DividerComponent {
  /** Direction of the line. */
  @Input() orientation: DividerOrientation = 'horizontal';
  /** Color of the line. */
  @Input() variant: DividerVariant = 'neutral';
  /** Style of the line. */
  @Input() appearance: DividerAppearance = 'solid';
  /** Thickness of the line. */
  @Input() size: DividerSize = 'xs';
  /** Space before and after the line. */
  @Input() spacing: DividerSpacing = 'md';
  /** Text on the line. Empty for a plain line. */
  @Input() label = '';
  /** Position of the label along the line. */
  @Input() labelPosition: DividerLabelPosition = 'center';
  /** Whether the line is only visual and hidden from screen readers. */
  @Input() decorative = false;

  /** Role of the line: a separator, or none when it is decorative. */
  get role(): string | null {
    return this.decorative ? null : 'separator';
  }

  /** Orientation for screen readers, set only on vertical separators. */
  get ariaOrientation(): string | null {
    return !this.decorative && this.orientation === 'vertical'
      ? 'vertical'
      : null;
  }

  /** Name of the separator for screen readers: its label. */
  get accessibleName(): string | null {
    return !this.decorative && this.label ? this.label : null;
  }

  /** CSS classes of the divider. */
  get classes(): Record<string, boolean> {
    return {
      [`ohmyui-divider--${this.orientation}`]: true,
      [`ohmyui-divider--${this.variant}`]: true,
      [`ohmyui-divider--${this.appearance}`]: true,
      [`ohmyui-divider--${this.size}`]: true,
      [`ohmyui-divider--spacing-${this.spacing}`]: true,
      [`ohmyui-divider--label-${this.labelPosition}`]: !!this.label,
    };
  }
}
