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
 * @file radio-group.tsx
 * @description RadioGroup (`ohmyui-radio-group`): a group of radio buttons
 * with a legend, a description for each option, a hint and error or success
 * messages, in eight colors and four sizes, vertical or horizontal, as plain
 * options or as cards, controlled or keeping its own value. It renders the
 * same HTML as RadioGroupComponent of the Angular library.
 */

'use client';

import {
  createElement,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  type ReactNode,
  type Ref,
} from 'react';
import { keepChecked, useFieldValue, useFormReset } from '../field/field.js';
import { classNames } from '../utils/class-names.js';
import { mergeRefs } from '../utils/merge-refs.js';

/** Value of a radio option. */
export type OhmyuiRadioValue = string | number;

/** Option of a radio group. */
export interface OhmyuiRadioOption {
  /** Text of the option. */
  label: string;
  /** Value of the option, passed to `onValueChange` with its type. */
  value: OhmyuiRadioValue;
  /** Help text below the label of the option. */
  description?: string;
  /** Whether the option cannot be chosen. */
  disabled?: boolean;
}

/** Color of the chosen option. */
export type OhmyuiRadioVariant =
  | 'primary'
  | 'secondary'
  | 'tertiary'
  | 'success'
  | 'warning'
  | 'error'
  | 'info'
  | 'neutral';
/** Size of the radio buttons and of their labels. */
export type OhmyuiRadioSize = 'xs' | 'sm' | 'md' | 'lg';
/** Direction of the options. */
export type OhmyuiRadioOrientation = 'vertical' | 'horizontal';
/** Look of the options: plain, or cards with a border. */
export type OhmyuiRadioAppearance = 'default' | 'card';
/** Side of the radio button where the label sits. */
export type OhmyuiRadioLabelPosition = 'left' | 'right';

/** Props of RadioGroup. */
export interface OhmyuiRadioGroupProps {
  /** Options, in order. */
  options?: OhmyuiRadioOption[];
  /**
   * Chosen value, or `null` when nothing is chosen, set by the application
   * together with `onValueChange`. Leave it out to let the group keep its
   * value.
   */
  value?: OhmyuiRadioValue | null;
  /**
   * Value chosen at the start when `value` is left out. The reset of the form
   * brings the group back to it.
   */
  defaultValue?: OhmyuiRadioValue | null;
  /** Name of the group, shown in the legend. */
  label?: string;
  /** Accessible name of the group when it has no label. */
  ariaLabel?: string;
  /** Help text below the options. */
  hint?: string;
  /** Error message below the options; it sets the error state. */
  errorMessage?: string;
  /** Success message below the options; it sets the success state. */
  successMessage?: string;
  /** Color of the chosen option. */
  variant?: OhmyuiRadioVariant;
  /** Size of the radio buttons and of their labels. */
  size?: OhmyuiRadioSize;
  /** Direction of the options. */
  orientation?: OhmyuiRadioOrientation;
  /** Look of the options. */
  appearance?: OhmyuiRadioAppearance;
  /** Side of the radio button where the label sits. */
  labelPosition?: OhmyuiRadioLabelPosition;
  /** Whether a choice is required; it adds a mark to the legend. */
  required?: boolean;
  /** Whether every option is disabled. */
  disabled?: boolean;
  /**
   * `name` of the native inputs, the key of the value in the form data. A
   * unique name when empty.
   */
  name?: string;
  /** Called with the value when the user chooses an option. */
  onValueChange?: (value: OhmyuiRadioValue) => void;
  /** Native fieldset. */
  ref?: Ref<HTMLFieldSetElement>;
}

/**
 * Group of radio buttons built on native `<input type="radio">` inside a
 * `<fieldset>`, so the arrow keys, screen readers and form submission work
 * natively. Values keep their type and nothing chosen is `null`.
 */
export function OhmyuiRadioGroup({
  options = [],
  value,
  defaultValue = null,
  label = '',
  ariaLabel = '',
  hint = '',
  errorMessage = '',
  successMessage = '',
  variant = 'primary',
  size = 'md',
  orientation = 'vertical',
  appearance = 'default',
  labelPosition = 'right',
  required = false,
  disabled = false,
  name = '',
  onValueChange,
  ref,
}: OhmyuiRadioGroupProps) {
  const groupId = `ohmyui-radio-group-${useId()}`;
  const labelId = `${groupId}-label`;
  const hintId = `${groupId}-hint`;
  const group = useRef<HTMLFieldSetElement>(null);
  const groupRef = useMemo(() => mergeRefs(group, ref), [ref]);
  const [chosen, setOwnValue] = useFieldValue(value, defaultValue);
  useFormReset(group, () => setOwnValue(defaultValue));
  useLayoutEffect(() => {
    if (value === undefined) return;
    group.current
      ?.querySelectorAll('input')
      .forEach((input, index) =>
        keepChecked(input, options[index].value === value),
      );
  });

  /** Chooses an option when the user checks its input. */
  function choose(option: OhmyuiRadioOption): void {
    setOwnValue(option.value);
    onValueChange?.(option.value);
  }

  const classes = classNames({
    'ohmyui-radio-group': true,
    [`ohmyui-radio-group--${variant}`]: true,
    [`ohmyui-radio-group--${size}`]: true,
    [`ohmyui-radio-group--${orientation}`]: true,
    'ohmyui-radio-group--card': appearance === 'card',
    'ohmyui-radio-group--label-left': labelPosition === 'left',
    'ohmyui-radio-group--invalid': !!errorMessage,
    'ohmyui-radio-group--valid': !errorMessage && !!successMessage,
    'ohmyui-radio-group--disabled': disabled,
  });

  let message: ReactNode = null;
  if (errorMessage) {
    message = (
      <span
        className="ohmyui-radio-group__hint ohmyui-radio-group__hint--error"
        role="alert"
        id={hintId}
      >
        {errorMessage}
      </span>
    );
  } else if (successMessage) {
    message = (
      <span
        className="ohmyui-radio-group__hint ohmyui-radio-group__hint--success"
        id={hintId}
      >
        {successMessage}
      </span>
    );
  } else if (hint) {
    message = (
      <span className="ohmyui-radio-group__hint" id={hintId}>
        {hint}
      </span>
    );
  }

  return createElement(
    'ohmyui-radio-group',
    null,
    <fieldset
      ref={groupRef}
      className={classes}
      role="radiogroup"
      disabled={disabled}
      aria-labelledby={label ? labelId : undefined}
      aria-label={label ? undefined : ariaLabel || undefined}
      aria-required={required ? 'true' : undefined}
      aria-invalid={errorMessage ? 'true' : undefined}
      aria-describedby={message ? hintId : undefined}
    >
      {label ? (
        <legend className="ohmyui-radio-group__legend" id={labelId}>
          {label}
          {required ? (
            <>
              {' '}
              <span className="ohmyui-radio-group__required" aria-hidden="true">
                *
              </span>
            </>
          ) : null}
        </legend>
      ) : null}
      <div className="ohmyui-radio-group__options">
        {options.map((option, index) => {
          const optionId = `${groupId}-option-${index}`;
          const descriptionId = `${optionId}-description`;
          const isChosen = chosen === option.value;
          return (
            <label
              key={option.value}
              className={classNames({
                'ohmyui-radio-group__option': true,
                'ohmyui-radio-group__option--checked': isChosen,
                'ohmyui-radio-group__option--disabled':
                  disabled || !!option.disabled,
              })}
              htmlFor={optionId}
            >
              <span className="ohmyui-radio-group__control">
                <input
                  className="ohmyui-radio-group__input"
                  type="radio"
                  id={optionId}
                  name={name || groupId}
                  value={option.value}
                  checked={value === undefined ? undefined : isChosen}
                  defaultChecked={
                    value === undefined
                      ? option.value === defaultValue
                      : undefined
                  }
                  disabled={option.disabled}
                  required={required}
                  aria-describedby={
                    option.description ? descriptionId : undefined
                  }
                  onChange={() => choose(option)}
                />
                <span className="ohmyui-radio-group__dot" aria-hidden="true" />
              </span>
              <span className="ohmyui-radio-group__content">
                <span className="ohmyui-radio-group__label">
                  {option.label}
                </span>
                {option.description ? (
                  <span
                    className="ohmyui-radio-group__description"
                    id={descriptionId}
                  >
                    {option.description}
                  </span>
                ) : null}
              </span>
            </label>
          );
        })}
      </div>
      {message}
    </fieldset>,
  );
}
