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
 * @file spinner.tsx
 * @description Spinner (`ohmyui-spinner`): a spinning ring that shows that
 * something is loading, in eight colors or the color of the text around it,
 * in five sizes, with an optional visible label and a loading message for
 * screen readers. It renders the same HTML as SpinnerComponent of the Angular
 * library.
 */

'use client';

import { createElement } from 'react';
import { useOhmyuiI18n } from '../i18n/i18n.js';
import { classNames } from '../utils/class-names.js';

/**
 * Color of the ring: a color of the palette, or `current` for the color of
 * the text around the spinner.
 */
export type OhmyuiSpinnerVariant =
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
export type OhmyuiSpinnerSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';
/** Side of the ring where the label sits. */
export type OhmyuiSpinnerLabelPosition = 'end' | 'bottom';

/** Props of Spinner. */
export interface OhmyuiSpinnerProps {
  /** Color of the ring. */
  variant?: OhmyuiSpinnerVariant;
  /** Size of the ring and of the label. */
  size?: OhmyuiSpinnerSize;
  /** Visible text next to the ring. Empty for the ring alone. */
  label?: string;
  /** Side of the ring where the label sits. */
  labelPosition?: OhmyuiSpinnerLabelPosition;
  /**
   * Loading message for screen readers, in place of the default one. Read
   * only when there is no label.
   */
  ariaLabel?: string;
  /**
   * Whether the spinner is hidden from screen readers. Set it when an element
   * around the spinner already announces the loading state.
   */
  decorative?: boolean;
  /** CSS class of the host element, for the layout around the spinner. */
  className?: string;
}

/**
 * Loading indicator. It is a status for screen readers, which read the
 * visible label or, without one, a loading message in the current language.
 */
export function OhmyuiSpinner({
  variant = 'primary',
  size = 'md',
  label = '',
  labelPosition = 'end',
  ariaLabel = '',
  decorative = false,
  className,
}: OhmyuiSpinnerProps) {
  const texts = useOhmyuiI18n().messages.spinner;
  const classes = classNames({
    'ohmyui-spinner': true,
    [`ohmyui-spinner--${variant}`]: true,
    [`ohmyui-spinner--${size}`]: true,
    [`ohmyui-spinner--label-${labelPosition}`]: !!label,
  });
  return createElement(
    'ohmyui-spinner',
    className ? { className } : null,
    <span
      className={classes}
      role={decorative ? undefined : 'status'}
      aria-hidden={decorative ? 'true' : undefined}
    >
      <span className="ohmyui-spinner__ring" aria-hidden="true" />
      {label ? <span className="ohmyui-spinner__label">{label}</span> : null}
      {!label && !decorative ? (
        <span className="ohmyui-spinner__message">
          {ariaLabel || texts.label}
        </span>
      ) : null}
    </span>,
  );
}
