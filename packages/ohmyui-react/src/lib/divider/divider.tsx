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
 * @file divider.tsx
 * @description Divider (`ohmyui-divider`): a horizontal or vertical line that
 * separates content, in eight colors, three line styles and four thicknesses,
 * with an optional label at the start, in the middle or at the end of the
 * line. It renders the same HTML as DividerComponent of the Angular library.
 */

import { createElement } from 'react';
import { classNames } from '../utils/class-names.js';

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

/** Props of Divider. */
export interface DividerProps {
  /** Direction of the line. */
  orientation?: DividerOrientation;
  /** Color of the line. */
  variant?: DividerVariant;
  /** Style of the line. */
  appearance?: DividerAppearance;
  /** Thickness of the line. */
  size?: DividerSize;
  /** Space before and after the line. */
  spacing?: DividerSpacing;
  /** Text on the line. Empty for a plain line. */
  label?: string;
  /** Position of the label along the line. */
  labelPosition?: DividerLabelPosition;
  /** Whether the line is only visual and hidden from screen readers. */
  decorative?: boolean;
}

/**
 * Line that separates content. Screen readers announce it as a separator,
 * with the label as its name; set `decorative` when the separation is only
 * visual.
 */
export function Divider({
  orientation = 'horizontal',
  variant = 'neutral',
  appearance = 'solid',
  size = 'xs',
  spacing = 'md',
  label = '',
  labelPosition = 'center',
  decorative = false,
}: DividerProps) {
  const classes = classNames({
    'ohmyui-divider': true,
    [`ohmyui-divider--${orientation}`]: true,
    [`ohmyui-divider--${variant}`]: true,
    [`ohmyui-divider--${appearance}`]: true,
    [`ohmyui-divider--${size}`]: true,
    [`ohmyui-divider--spacing-${spacing}`]: true,
    [`ohmyui-divider--label-${labelPosition}`]: !!label,
  });
  const content = (
    <>
      <span className="ohmyui-divider__line" />
      {label ? (
        <>
          <span className="ohmyui-divider__label" aria-hidden="true">
            {label}
          </span>
          <span className="ohmyui-divider__line" />
        </>
      ) : null}
    </>
  );
  return createElement(
    'ohmyui-divider',
    null,
    decorative ? (
      <div className={classes} aria-hidden="true">
        {content}
      </div>
    ) : (
      <div
        className={classes}
        role="separator"
        aria-orientation={orientation === 'vertical' ? 'vertical' : undefined}
        aria-label={label || undefined}
      >
        {content}
      </div>
    ),
  );
}
