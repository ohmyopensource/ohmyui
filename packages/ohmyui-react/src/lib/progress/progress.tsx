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
 * @file progress.tsx
 * @description Progress (`ohmyui-progress`): a bar or a circle that shows how
 * much of a task is done, or that a task is running when the amount is
 * unknown, in eight colors and four sizes, with an optional label and
 * percentage. It renders the same HTML as ProgressComponent of the Angular
 * library.
 */

'use client';

import { createElement, useId } from 'react';
import { useOhmyuiI18n } from '../i18n/i18n.js';
import { classNames } from '../utils/class-names.js';

/** Shape of the indicator. */
export type OhmyuiProgressShape = 'bar' | 'circle';
/** Color of the completed part. */
export type OhmyuiProgressVariant =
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
export type OhmyuiProgressSize = 'xs' | 'sm' | 'md' | 'lg';

/** Props of Progress. */
export interface OhmyuiProgressProps {
  /**
   * Amount of work done, from 0 to `max`. Null when the amount is unknown:
   * the indicator moves without showing a value.
   */
  value?: number | null;
  /** Amount of work of the whole task. */
  max?: number;
  /** Shape of the indicator. */
  shape?: OhmyuiProgressShape;
  /** Color of the completed part. */
  variant?: OhmyuiProgressVariant;
  /** Size of the indicator and of its texts. */
  size?: OhmyuiProgressSize;
  /** Visible label, which names the progress bar. */
  label?: string;
  /**
   * Whether the percentage is shown: next to the label of a bar, inside a
   * circle.
   */
  showValue?: boolean;
  /**
   * Value read by screen readers in place of the percentage, such as
   * "3 of 10 files".
   */
  valueText?: string;
  /**
   * Name for screen readers when there is no label, in place of the default
   * one.
   */
  ariaLabel?: string;
}

/**
 * Progress indicator. Screen readers read it as a progress bar with the label
 * as its name and the current value, or as a running task when the value is
 * null.
 */
export function OhmyuiProgress({
  value = 0,
  max = 100,
  shape = 'bar',
  variant = 'primary',
  size = 'md',
  label = '',
  showValue = false,
  valueText = '',
  ariaLabel = '',
}: OhmyuiProgressProps) {
  const texts = useOhmyuiI18n().messages.progress;
  const labelId = `ohmyui-progress-${useId()}-label`;
  const indeterminate = value === null;
  /** Work done, kept between 0 and `max`. */
  const done = Math.min(max, Math.max(0, value ?? 0));
  /** Share of the work done, from 0 to 100. */
  const percent = max > 0 ? (done / max) * 100 : 0;
  const percentText = `${Math.round(percent)}%`;
  const showsValue = showValue && !indeterminate;
  const showsHeaderValue = showsValue && shape === 'bar';

  const classes = classNames({
    'ohmyui-progress': true,
    [`ohmyui-progress--${shape}`]: true,
    [`ohmyui-progress--${variant}`]: true,
    [`ohmyui-progress--${size}`]: true,
    'ohmyui-progress--indeterminate': indeterminate,
  });
  const indicator =
    shape === 'bar' ? (
      <span className="ohmyui-progress__track">
        <span
          className="ohmyui-progress__fill"
          style={{ width: indeterminate ? undefined : `${percent}%` }}
        />
      </span>
    ) : (
      <span className="ohmyui-progress__circle">
        <svg
          className="ohmyui-progress__ring"
          viewBox="0 0 48 48"
          aria-hidden="true"
        >
          <circle
            className="ohmyui-progress__ring-track"
            cx="24"
            cy="24"
            r="21"
          />
          <circle
            className="ohmyui-progress__ring-fill"
            cx="24"
            cy="24"
            r="21"
            pathLength="100"
            style={{
              strokeDashoffset: indeterminate ? undefined : 100 - percent,
            }}
          />
        </svg>
        {showsValue ? (
          <span className="ohmyui-progress__ring-value" aria-hidden="true">
            {percentText}
          </span>
        ) : null}
      </span>
    );

  return createElement(
    'ohmyui-progress',
    null,
    <div className={classes}>
      {label || showsHeaderValue ? (
        <div className="ohmyui-progress__header">
          <span className="ohmyui-progress__label" id={labelId}>
            {label}
          </span>
          {showsHeaderValue ? (
            <span className="ohmyui-progress__value" aria-hidden="true">
              {percentText}
            </span>
          ) : null}
        </div>
      ) : null}
      <div
        className="ohmyui-progress__indicator"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={indeterminate ? undefined : done}
        aria-valuetext={indeterminate ? undefined : valueText || undefined}
        aria-labelledby={label ? labelId : undefined}
        aria-label={label ? undefined : ariaLabel || texts.label}
      >
        {indicator}
      </div>
    </div>,
  );
}
