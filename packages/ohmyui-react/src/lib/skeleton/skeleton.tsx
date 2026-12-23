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
 * @file skeleton.tsx
 * @description Skeleton (`ohmyui-skeleton`): placeholders in the shape of the
 * content that is loading (text lines, circles, rectangles, buttons and
 * badges), with a shimmer, pulse or wave animation, or a spinner, and a
 * loading message for screen readers only. It renders the same HTML as
 * SkeletonComponent of the Angular library.
 */

'use client';

import { createElement, type CSSProperties, type Ref } from 'react';
import { useOhmyuiI18n } from '../i18n/i18n.js';
import { classNames } from '../utils/class-names.js';

/** Shape of the placeholders. */
export type SkeletonVariant = 'text' | 'circle' | 'rect' | 'button' | 'badge';
/** Animation of the placeholders, or a spinner in their place. */
export type SkeletonAnimation =
  'shimmer' | 'pulse' | 'wave' | 'spinner' | 'none';
/** Size of the placeholders when `width` and `height` are not set. */
export type SkeletonSize = 'sm' | 'md' | 'lg' | 'full';
/** Corner radius of the placeholders. Circles stay round. */
export type SkeletonRounded = 'none' | 'sm' | 'md' | 'lg' | 'full';

/** Props of Skeleton. */
export interface SkeletonProps {
  /** Shape of the placeholders. */
  variant?: SkeletonVariant;
  /** Animation of the placeholders, or a spinner in their place. */
  animation?: SkeletonAnimation;
  /** Size of the placeholders when `width` and `height` are not set. */
  size?: SkeletonSize;
  /** Width: pixels or a CSS length. Empty for the width of the size. */
  width?: number | string;
  /** Height: pixels or a CSS length. Empty for the height of the size. */
  height?: number | string;
  /** Corner radius. Circles stay round. */
  rounded?: SkeletonRounded;
  /** Number of placeholders, such as the lines of a paragraph. */
  count?: number;
  /** Space between the placeholders: a CSS length. Empty for the default. */
  gap?: string;
  /** Width of the last line of a text with more than one line. */
  lastLineWidth?: string;
  /** Whether the placeholders are in a row instead of a column. */
  inline?: boolean;
  /** Loading message for screen readers, in place of the default one. */
  ariaLabel?: string;
  /**
   * Whether screen readers skip the skeleton, because it is a part of a
   * bigger placeholder that has the loading message.
   */
  ariaHidden?: boolean;
  /** Group of the placeholders inside the host element. */
  ref?: Ref<HTMLDivElement>;
}

/**
 * Placeholders in the shape of the content that is loading. Screen readers
 * hear the loading message once; the shapes are hidden from them.
 */
export function Skeleton({
  variant = 'text',
  animation = 'shimmer',
  size = 'md',
  width = '',
  height = '',
  rounded = 'md',
  count = 1,
  gap = '',
  lastLineWidth = '70%',
  inline = false,
  ariaLabel = '',
  ariaHidden = false,
  ref,
}: SkeletonProps) {
  const texts = useOhmyuiI18n().messages.skeleton;
  const isSpinner = animation === 'spinner';

  /**
   * Size of a placeholder from the props. The last line of a text with more
   * than one line has its own width.
   */
  function itemStyle(index: number): CSSProperties {
    const isLastLine = variant === 'text' && count > 1 && index === count - 1;
    const ownWidth = isLastLine ? lastLineWidth : undefined;
    return {
      width: width === '' ? ownWidth : width,
      height: height === '' ? undefined : height,
    };
  }

  const classes = classNames({
    'ohmyui-skeleton': true,
    [`ohmyui-skeleton--${variant}`]: !isSpinner,
    [`ohmyui-skeleton--${size}`]: true,
    [`ohmyui-skeleton--rounded-${rounded}`]: !isSpinner && variant !== 'circle',
    [`ohmyui-skeleton--${animation}`]: true,
    'ohmyui-skeleton--inline': inline,
  });

  return createElement(
    'ohmyui-skeleton',
    ariaHidden ? { 'aria-hidden': 'true' } : null,
    <div
      ref={ref}
      className={classes}
      style={gap ? { gap } : undefined}
      role="status"
    >
      <span className="ohmyui-skeleton__label">{ariaLabel || texts.label}</span>
      {isSpinner ? (
        <span
          className="ohmyui-skeleton__spinner"
          style={itemStyle(0)}
          aria-hidden="true"
        />
      ) : (
        Array.from({ length: Math.max(1, count) }, (_, index) => (
          <span
            key={index}
            className="ohmyui-skeleton__item"
            style={itemStyle(index)}
            aria-hidden="true"
          />
        ))
      )}
    </div>,
  );
}
