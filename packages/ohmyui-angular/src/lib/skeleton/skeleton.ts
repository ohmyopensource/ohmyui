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
 * @file skeleton.ts
 * @description SkeletonComponent (`ohmyui-skeleton`): placeholders in the
 * shape of the content that is loading (text lines, circles, rectangles,
 * buttons and badges), with a shimmer, pulse or wave animation, or a spinner,
 * and a loading message for screen readers only.
 */

import {
  Component,
  Input,
  ChangeDetectionStrategy,
  inject,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { OhmyuiI18n } from '../i18n/i18n';

/** Shape of the placeholders. */
export type SkeletonVariant = 'text' | 'circle' | 'rect' | 'button' | 'badge';
/** Animation of the placeholders, or a spinner in their place. */
export type SkeletonAnimation =
  'shimmer' | 'pulse' | 'wave' | 'spinner' | 'none';
/** Size of the placeholders when `width` and `height` are not set. */
export type SkeletonSize = 'sm' | 'md' | 'lg' | 'full';
/** Corner radius of the placeholders. Circles stay round. */
export type SkeletonRounded = 'none' | 'sm' | 'md' | 'lg' | 'full';

/**
 * Placeholders in the shape of the content that is loading. Screen readers
 * hear the loading message once; the shapes are hidden from them.
 */
@Component({
  selector: 'ohmyui-skeleton',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './skeleton.html',
  styleUrl: './skeleton.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SkeletonComponent {
  private readonly i18n = inject(OhmyuiI18n);

  /** Shape of the placeholders. */
  @Input() variant: SkeletonVariant = 'text';
  /** Animation of the placeholders, or a spinner in their place. */
  @Input() animation: SkeletonAnimation = 'shimmer';
  /** Size of the placeholders when `width` and `height` are not set. */
  @Input() size: SkeletonSize = 'md';
  /** Width: pixels or a CSS length. Empty for the width of the size. */
  @Input() width: number | string = '';
  /** Height: pixels or a CSS length. Empty for the height of the size. */
  @Input() height: number | string = '';
  /** Corner radius. Circles stay round. */
  @Input() rounded: SkeletonRounded = 'md';
  /** Number of placeholders, such as the lines of a paragraph. */
  @Input() count = 1;
  /** Space between the placeholders: a CSS length. Empty for the default. */
  @Input() gap = '';
  /** Width of the last line of a text with more than one line. */
  @Input() lastLineWidth = '70%';
  /** Whether the placeholders are in a row instead of a column. */
  @Input() inline = false;
  /** Loading message for screen readers, in place of the default one. */
  @Input() ariaLabel = '';

  /** Indexes of the placeholders to render. */
  get items(): number[] {
    return Array.from({ length: Math.max(1, this.count) }, (_, i) => i);
  }

  /** Whether a spinner takes the place of the placeholders. */
  get isSpinner(): boolean {
    return this.animation === 'spinner';
  }

  /** Loading message for screen readers. */
  get label(): string {
    return this.ariaLabel || this.i18n.messages().skeleton.label;
  }

  /** CSS classes of the group. */
  get classes(): Record<string, boolean> {
    return {
      [`ohmyui-skeleton--${this.variant}`]: !this.isSpinner,
      [`ohmyui-skeleton--${this.size}`]: true,
      [`ohmyui-skeleton--rounded-${this.rounded}`]:
        !this.isSpinner && this.variant !== 'circle',
      [`ohmyui-skeleton--${this.animation}`]: true,
      'ohmyui-skeleton--inline': this.inline,
    };
  }

  /**
   * Width of a placeholder: the `width` input, or `lastLineWidth` for the
   * last line of a text with more than one line.
   *
   * @param index Position of the placeholder.
   */
  itemWidth(index: number): string | null {
    const width = toCssSize(this.width);
    if (width) return width;
    const lastLine =
      this.variant === 'text' && this.count > 1 && index === this.count - 1;
    return lastLine ? this.lastLineWidth : null;
  }

  /** Height of the placeholders from the `height` input. */
  get itemHeight(): string | null {
    return toCssSize(this.height) || null;
  }
}

/** Pixels for numbers, the value itself for CSS lengths. */
function toCssSize(value: number | string): string {
  return typeof value === 'number' ? `${value}px` : value;
}
