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
 * @file toggle-group.tsx
 * @description ToggleGroup (`ohmyui-toggle-group`): a row of toggle buttons
 * joined together, as a segmented control, where one option or several are
 * chosen, with text, icons or both, a label and messages, in eight colors,
 * three appearances and four sizes, controlled or keeping its own value. It
 * renders the same HTML as ToggleGroupComponent of the Angular library.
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

/** Value of an option of a toggle group. */
export type OhmyuiToggleGroupValue = string | number;

/** Option of a toggle group. */
export interface OhmyuiToggleGroupOption {
  /** Text of the option; with `iconOnly`, read only by screen readers. */
  label: string;
  /** Value of the option, passed to `onValueChange` with its type. */
  value: OhmyuiToggleGroupValue;
  /** Icon before the text, such as `<List />`. */
  icon?: ReactNode;
  /** Whether the option cannot be chosen. */
  disabled?: boolean;
}

/** Color of the chosen options. */
export type OhmyuiToggleGroupVariant =
  | 'primary'
  | 'secondary'
  | 'tertiary'
  | 'success'
  | 'warning'
  | 'error'
  | 'info'
  | 'neutral';
/**
 * Look of the group: the options on a track, joined inside a border, or apart
 * without a border.
 */
export type OhmyuiToggleGroupAppearance = 'filled' | 'outline' | 'ghost';
/** Size of the options. */
export type OhmyuiToggleGroupSize = 'xs' | 'sm' | 'md' | 'lg';
/** Validation state of a toggle group, set by its messages. */
export type OhmyuiToggleGroupStatus = 'default' | 'success' | 'error';

/** Props of every toggle group. */
interface ToggleGroupBaseProps {
  /** Options, in order. */
  options?: OhmyuiToggleGroupOption[];
  /**
   * Whether the options show only their icons; screen readers still read their
   * text.
   */
  iconOnly?: boolean;
  /** Whether the options share the whole width of the container. */
  fullWidth?: boolean;
  /** Name of the group, shown above the options. */
  label?: string;
  /** Accessible name of the group when it has no label. */
  ariaLabel?: string;
  /** Help text below the options. */
  hint?: string;
  /** Error message below the options; it sets the error state. */
  errorMessage?: string;
  /** Success message below the options; it sets the success state. */
  successMessage?: string;
  /** Color of the chosen options. */
  variant?: OhmyuiToggleGroupVariant;
  /** Look of the group. */
  appearance?: OhmyuiToggleGroupAppearance;
  /** Size of the options. */
  size?: OhmyuiToggleGroupSize;
  /** Whether a choice is required; it adds a mark to the label. */
  required?: boolean;
  /** Whether every option is disabled. */
  disabled?: boolean;
  /**
   * `name` of the native inputs, the key of the chosen values in the form
   * data. A unique name when empty.
   */
  name?: string;
  /** Native fieldset. */
  ref?: Ref<HTMLFieldSetElement>;
}

/** Value and callback of a toggle group with one choice. */
interface ToggleGroupSingleProps {
  /** Whether several options can be chosen, each on or off. */
  multiple?: false;
  /**
   * Chosen value, or `null` when none is chosen, set by the application
   * together with `onValueChange`. Leave it out to let the group keep its
   * value.
   */
  value?: OhmyuiToggleGroupValue | null;
  /**
   * Value chosen at the start when `value` is left out. The reset of the form
   * brings the group back to it.
   */
  defaultValue?: OhmyuiToggleGroupValue | null;
  /** Called with the value when the user chooses an option. */
  onValueChange?: (value: OhmyuiToggleGroupValue) => void;
}

/** Value and callback of a toggle group with `multiple`. */
interface ToggleGroupMultipleProps {
  /** Whether several options can be chosen, each on or off. */
  multiple: true;
  /**
   * Chosen values, set by the application together with `onValueChange`. Leave
   * them out to let the group keep its values.
   */
  value?: OhmyuiToggleGroupValue[];
  /**
   * Values chosen at the start when `value` is left out. The reset of the form
   * brings the group back to them.
   */
  defaultValue?: OhmyuiToggleGroupValue[];
  /**
   * Called with the chosen values, in the order of the options, when the user
   * turns an option on or off.
   */
  onValueChange?: (values: OhmyuiToggleGroupValue[]) => void;
}

/** Props of ToggleGroup. With `multiple` the value is an array. */
export type OhmyuiToggleGroupProps = ToggleGroupBaseProps &
  (ToggleGroupSingleProps | ToggleGroupMultipleProps);

/**
 * Row of toggle buttons joined together, as a segmented control. Without
 * `multiple` one option is chosen, as in a radio group (a view, a period, an
 * alignment); with `multiple` each option is on or off, as a checkbox (the
 * styles of a text). Each option is a native radio button or checkbox behind
 * its button, so Tab, the arrow keys, Space, screen readers and form
 * submission work natively.
 */
export function OhmyuiToggleGroup(props: OhmyuiToggleGroupProps) {
  const {
    options = [],
    multiple = false,
    iconOnly = false,
    fullWidth = false,
    label = '',
    ariaLabel = '',
    hint = '',
    errorMessage = '',
    successMessage = '',
    variant = 'primary',
    appearance = 'filled',
    size = 'md',
    required = false,
    disabled = false,
    name = '',
    value,
    defaultValue = null,
    ref,
  } = props;
  const groupId = `ohmyui-toggle-group-${useId()}`;
  const labelId = `${groupId}-label`;
  const hintId = `${groupId}-hint`;
  const group = useRef<HTMLFieldSetElement>(null);
  const groupRef = useMemo(() => mergeRefs(group, ref), [ref]);

  const [current, setOwnValue] = useFieldValue<
    OhmyuiToggleGroupValue | OhmyuiToggleGroupValue[] | null
  >(value, defaultValue);
  useFormReset(group, () => setOwnValue(defaultValue));

  /** Whether an option is chosen. */
  const isChosen = (option: OhmyuiToggleGroupOption) =>
    Array.isArray(current)
      ? current.includes(option.value)
      : current === option.value;
  useLayoutEffect(() => {
    group.current
      ?.querySelectorAll('input')
      .forEach((input, index) => keepChecked(input, isChosen(options[index])));
  });

  /** Chooses an option, or turns it on or off with `multiple`. */
  function toggle(option: OhmyuiToggleGroupOption): void {
    if (!props.multiple) {
      setOwnValue(option.value);
      props.onValueChange?.(option.value);
      return;
    }
    const next = options
      .filter((item) => isChosen(item) !== (item === option))
      .map((item) => item.value);
    setOwnValue(next);
    props.onValueChange?.(next);
  }

  let status: OhmyuiToggleGroupStatus = 'default';
  if (errorMessage) status = 'error';
  else if (successMessage) status = 'success';
  const classes = classNames({
    'ohmyui-toggle-group': true,
    [`ohmyui-toggle-group--${variant}`]: true,
    [`ohmyui-toggle-group--${appearance}`]: true,
    [`ohmyui-toggle-group--${size}`]: true,
    'ohmyui-toggle-group--full-width': fullWidth,
    'ohmyui-toggle-group--icon-only': iconOnly,
    'ohmyui-toggle-group--invalid': status === 'error',
    'ohmyui-toggle-group--valid': status === 'success',
    'ohmyui-toggle-group--disabled': disabled,
  });

  let message: ReactNode = null;
  if (errorMessage) {
    message = (
      <span
        className="ohmyui-toggle-group__hint ohmyui-toggle-group__hint--error"
        role="alert"
        id={hintId}
      >
        {errorMessage}
      </span>
    );
  } else if (successMessage) {
    message = (
      <span
        className="ohmyui-toggle-group__hint ohmyui-toggle-group__hint--success"
        id={hintId}
      >
        {successMessage}
      </span>
    );
  } else if (hint) {
    message = (
      <span className="ohmyui-toggle-group__hint" id={hintId}>
        {hint}
      </span>
    );
  }

  return createElement(
    'ohmyui-toggle-group',
    null,
    <fieldset
      ref={groupRef}
      className={classes}
      role={multiple ? undefined : 'radiogroup'}
      disabled={disabled}
      aria-labelledby={label ? labelId : undefined}
      aria-label={label ? undefined : ariaLabel || undefined}
      // A group of checkboxes does not support `aria-required`.
      aria-required={(required && !multiple) || undefined}
      aria-invalid={status === 'error' ? 'true' : undefined}
      aria-describedby={message ? hintId : undefined}
    >
      {label ? (
        <legend
          className={classNames({
            'ohmyui-toggle-group__label': true,
            'ohmyui-toggle-group__label--required': required,
          })}
          id={labelId}
        >
          {label}
        </legend>
      ) : null}
      <div className="ohmyui-toggle-group__options">
        {options.map((option, index) => {
          const optionId = `${groupId}-option-${index}`;
          const square = iconOnly && !!option.icon;
          return (
            <span key={option.value} className="ohmyui-toggle-group__segment">
              <input
                className="ohmyui-toggle-group__input"
                type={multiple ? 'checkbox' : 'radio'}
                id={optionId}
                name={name || groupId}
                value={option.value}
                checked={isChosen(option)}
                disabled={option.disabled}
                required={required && !multiple}
                onChange={() => toggle(option)}
              />
              <label
                className={classNames({
                  'ohmyui-toggle-group__option': true,
                  'ohmyui-toggle-group__option--square': square,
                })}
                htmlFor={optionId}
              >
                {option.icon ? (
                  <span
                    className="ohmyui-toggle-group__icon"
                    aria-hidden="true"
                  >
                    {option.icon}
                  </span>
                ) : null}
                <span
                  className={classNames({
                    'ohmyui-toggle-group__text': true,
                    'ohmyui-toggle-group__text--hidden': square,
                  })}
                >
                  {option.label}
                </span>
              </label>
            </span>
          );
        })}
      </div>
      {message}
    </fieldset>,
  );
}
