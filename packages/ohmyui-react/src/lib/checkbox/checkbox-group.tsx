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
 * @file checkbox-group.tsx
 * @description CheckboxGroup (`ohmyui-checkbox-group`): a native `<fieldset>`
 * with a `<legend>` that groups the checkboxes inside it, with description,
 * error message and vertical or horizontal layout. It renders the same HTML
 * as CheckboxGroupComponent of the Angular library.
 */

import { createElement, useId, type ReactNode, type Ref } from 'react';
import { classNames } from '../utils/class-names.js';

/** Direction of the checkboxes in a group. */
export type OhmyuiCheckboxGroupOrientation = 'vertical' | 'horizontal';

/** Props of CheckboxGroup. */
export interface OhmyuiCheckboxGroupProps {
  /** Name of the group, shown in the `<legend>`. */
  label?: string;
  /** Help text below the name of the group. */
  description?: string;
  /** Direction of the checkboxes. */
  orientation?: OhmyuiCheckboxGroupOrientation;
  /** Whether the group is required in its form. */
  required?: boolean;
  /** Whether every checkbox in the group is disabled. */
  disabled?: boolean;
  /** Whether the group shows the error state. */
  error?: boolean;
  /** Message shown below the group when `error` is true. */
  errorMessage?: string;
  /** Checkboxes of the group. */
  children?: ReactNode;
  /** Native fieldset. */
  ref?: Ref<HTMLFieldSetElement>;
}

/**
 * Group of related checkboxes. `disabled` disables every checkbox inside it
 * through the native `<fieldset>`.
 */
export function OhmyuiCheckboxGroup({
  label = '',
  description = '',
  orientation = 'vertical',
  required = false,
  disabled = false,
  error = false,
  errorMessage = '',
  children,
  ref,
}: OhmyuiCheckboxGroupProps) {
  const groupId = `ohmyui-checkbox-group-${useId()}`;

  const classes = classNames({
    'ohmyui-checkbox-group': true,
    'ohmyui-checkbox-group--horizontal': orientation === 'horizontal',
    'ohmyui-checkbox-group--error': error,
  });
  const describedBy =
    [
      description ? `${groupId}-description` : '',
      error && errorMessage ? `${groupId}-error` : '',
    ]
      .filter(Boolean)
      .join(' ') || undefined;

  return createElement(
    'ohmyui-checkbox-group',
    null,
    <fieldset
      ref={ref}
      className={classes}
      disabled={disabled}
      aria-describedby={describedBy}
    >
      {label ? (
        <legend className="ohmyui-checkbox-group__legend">
          {label}
          {required ? (
            <>
              {' '}
              <span
                className="ohmyui-checkbox-group__required"
                aria-hidden="true"
              >
                *
              </span>
            </>
          ) : null}
        </legend>
      ) : null}
      {description ? (
        <p
          className="ohmyui-checkbox-group__description"
          id={`${groupId}-description`}
        >
          {description}
        </p>
      ) : null}
      <div className="ohmyui-checkbox-group__items">{children}</div>
      {error && errorMessage ? (
        <p
          className="ohmyui-checkbox-group__error"
          id={`${groupId}-error`}
          role="alert"
        >
          {errorMessage}
        </p>
      ) : null}
    </fieldset>,
  );
}
