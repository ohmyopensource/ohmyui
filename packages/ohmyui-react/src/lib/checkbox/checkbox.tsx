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
 * @file checkbox.tsx
 * @description Checkbox (`ohmyui-checkbox`): a native checkbox with a custom
 * look, in eight variants and four sizes, with description, error and
 * indeterminate state, controlled or keeping its own state. It renders the
 * same HTML as CheckboxComponent of the Angular library.
 */

'use client';

import {
  createElement,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type ReactNode,
  type Ref,
} from 'react';
import { Check, Minus } from 'lucide-react';
import { keepChecked, useFieldValue, useFormReset } from '../field/field.js';
import { classNames } from '../utils/class-names.js';
import { mergeRefs } from '../utils/merge-refs.js';

/** Color of a checkbox when checked or indeterminate. */
export type OhmyuiCheckboxVariant =
  | 'primary'
  | 'secondary'
  | 'tertiary'
  | 'success'
  | 'warning'
  | 'error'
  | 'info'
  | 'neutral';
/** Size of a checkbox. */
export type OhmyuiCheckboxSize = 'xs' | 'sm' | 'md' | 'lg';
/** Side of the box where the label sits. */
export type OhmyuiCheckboxLabelPosition = 'left' | 'right';

/** Props of Checkbox. */
export interface OhmyuiCheckboxProps {
  /** Text next to the box. */
  label?: string;
  /** Help text below the label. */
  description?: string;
  /** Color when checked or indeterminate. */
  variant?: OhmyuiCheckboxVariant;
  /** Size of the checkbox. */
  size?: OhmyuiCheckboxSize;
  /** Side of the box where the label sits. */
  labelPosition?: OhmyuiCheckboxLabelPosition;
  /** Whether the checkbox is required in its form. */
  required?: boolean;
  /** Whether the checkbox is disabled. */
  disabled?: boolean;
  /** Whether the checkbox shows the error state. */
  error?: boolean;
  /** Message shown below the checkbox when `error` is true. */
  errorMessage?: string;
  /** `name` of the native input, the key of the value in the form data. */
  name?: string;
  /** `value` of the native input, sent with the form when checked. */
  value?: string;
  /** Accessible label. When empty, the label is used. */
  ariaLabel?: string;
  /**
   * Whether the checkbox is checked, set by the application together with
   * `onCheckedChange`. Leave it out to let the checkbox keep its state.
   */
  checked?: boolean;
  /**
   * Whether the checkbox starts checked when `checked` is left out. The reset
   * of the form brings it back to this state.
   */
  defaultChecked?: boolean;
  /**
   * Whether the checkbox is indeterminate, as a "select all" checkbox when
   * only some options are checked. It changes only the look, not `checked`.
   */
  indeterminate?: boolean;
  /** Called with the new state when the user checks or unchecks the checkbox. */
  onCheckedChange?: (checked: boolean) => void;
  /** Native input. */
  ref?: Ref<HTMLInputElement>;
}

/**
 * Checkbox built on a native `<input type="checkbox">`, so keyboard, screen
 * readers and form submission work as with any input.
 */
export function OhmyuiCheckbox({
  label = '',
  description = '',
  variant = 'primary',
  size = 'md',
  labelPosition = 'right',
  required = false,
  disabled = false,
  error = false,
  errorMessage = '',
  name = '',
  value = '',
  ariaLabel = '',
  checked,
  defaultChecked = false,
  indeterminate = false,
  onCheckedChange,
  ref,
}: OhmyuiCheckboxProps) {
  const inputId = `ohmyui-checkbox-${useId()}`;
  const input = useRef<HTMLInputElement>(null);
  const inputRef = useMemo(() => mergeRefs(input, ref), [ref]);
  const [isChecked, setOwnChecked] = useFieldValue(checked, defaultChecked);
  useFormReset(input, () => setOwnChecked(defaultChecked));
  useLayoutEffect(() => {
    if (checked !== undefined && input.current) {
      keepChecked(input.current, checked);
    }
  });

  // Show the indeterminate state again when the application sets it again.
  const [shownIndeterminate, setShownIndeterminate] = useState(indeterminate);
  const [lastIndeterminate, setLastIndeterminate] = useState(indeterminate);
  if (indeterminate !== lastIndeterminate) {
    setLastIndeterminate(indeterminate);
    setShownIndeterminate(indeterminate);
  }

  // `indeterminate` is a property of the native input, without an attribute.
  useEffect(() => {
    if (input.current) input.current.indeterminate = shownIndeterminate;
  }, [shownIndeterminate]);

  /** Updates the state and calls `onCheckedChange` when the input changes. */
  function handleChange(event: ChangeEvent<HTMLInputElement>): void {
    const next = event.target.checked;
    setOwnChecked(next);
    // Clear the indeterminate state on user interaction, as browsers do.
    setShownIndeterminate(false);
    onCheckedChange?.(next);
  }

  const classes = classNames({
    'ohmyui-checkbox': true,
    [`ohmyui-checkbox--${variant}`]: true,
    [`ohmyui-checkbox--${size}`]: true,
    'ohmyui-checkbox--label-left': labelPosition === 'left',
    'ohmyui-checkbox--disabled': disabled,
    'ohmyui-checkbox--invalid': error,
    'ohmyui-checkbox--checked': isChecked && !shownIndeterminate,
    'ohmyui-checkbox--indeterminate': shownIndeterminate,
  });
  const describedBy =
    [
      description ? `${inputId}-description` : '',
      error && errorMessage ? `${inputId}-error` : '',
    ]
      .filter(Boolean)
      .join(' ') || undefined;

  let mark: ReactNode = null;
  if (shownIndeterminate) mark = <Minus />;
  else if (isChecked) mark = <Check />;

  return createElement(
    'ohmyui-checkbox',
    null,
    <div className={classes}>
      <label htmlFor={inputId} className="ohmyui-checkbox__control">
        <input
          ref={inputRef}
          id={inputId}
          type="checkbox"
          className="ohmyui-checkbox__input"
          checked={checked}
          defaultChecked={checked === undefined ? defaultChecked : undefined}
          disabled={disabled}
          required={required}
          name={name}
          value={value}
          aria-label={ariaLabel || undefined}
          aria-describedby={describedBy}
          aria-invalid={error ? 'true' : undefined}
          onChange={handleChange}
        />
        <span className="ohmyui-checkbox__box" aria-hidden="true">
          {mark}
        </span>
        {label ? (
          <span className="ohmyui-checkbox__label">
            {label}
            {required ? (
              <>
                {' '}
                <span className="ohmyui-checkbox__required" aria-hidden="true">
                  *
                </span>
              </>
            ) : null}
          </span>
        ) : null}
      </label>
      {description ? (
        <p
          className="ohmyui-checkbox__description"
          id={`${inputId}-description`}
        >
          {description}
        </p>
      ) : null}
      {error && errorMessage ? (
        <p
          className="ohmyui-checkbox__error"
          id={`${inputId}-error`}
          role="alert"
        >
          {errorMessage}
        </p>
      ) : null}
    </div>,
  );
}
