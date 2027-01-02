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
 * @file switch.tsx
 * @description Switch (`ohmyui-switch`): an on/off switch with a label, an
 * optional text for each state, a hint and error or success messages, in eight
 * colors and four sizes, with the label on either side, controlled or keeping
 * its own state. It renders the same HTML as SwitchComponent of the Angular
 * library.
 */

'use client';

import {
  createElement,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  type ChangeEvent,
  type ReactNode,
  type Ref,
} from 'react';
import { keepChecked, useFieldValue, useFormReset } from '../field/field.js';
import { classNames } from '../utils/class-names.js';
import { mergeRefs } from '../utils/merge-refs.js';

/** Color of the switch when it is on. */
export type OhmyuiSwitchVariant =
  | 'primary'
  | 'secondary'
  | 'tertiary'
  | 'success'
  | 'warning'
  | 'error'
  | 'info'
  | 'neutral';
/** Size of the switch and of its label. */
export type OhmyuiSwitchSize = 'xs' | 'sm' | 'md' | 'lg';
/** Side of the switch where the label sits. */
export type OhmyuiSwitchLabelPosition = 'left' | 'right';

/** Props of Switch. */
export interface OhmyuiSwitchProps {
  /** Name of the setting, next to the switch. */
  label?: string;
  /** Text next to the label while the switch is on, such as "On". */
  labelOn?: string;
  /** Text next to the label while the switch is off, such as "Off". */
  labelOff?: string;
  /** Accessible name of the switch when it has no label. */
  ariaLabel?: string;
  /** Help text below the switch. */
  hint?: string;
  /** Error message below the switch; it sets the error state. */
  errorMessage?: string;
  /** Success message below the switch; it sets the success state. */
  successMessage?: string;
  /** Color of the switch when it is on. */
  variant?: OhmyuiSwitchVariant;
  /** Size of the switch and of its label. */
  size?: OhmyuiSwitchSize;
  /** Side of the switch where the label sits. */
  labelPosition?: OhmyuiSwitchLabelPosition;
  /** Whether the switch is disabled. */
  disabled?: boolean;
  /** `name` of the native input, the key of the value in the form data. */
  name?: string;
  /**
   * Whether the switch is on, set by the application together with
   * `onCheckedChange`. Leave it out to let the switch keep its state.
   */
  checked?: boolean;
  /**
   * Whether the switch starts on when `checked` is left out. The reset of the
   * form brings it back to this state.
   */
  defaultChecked?: boolean;
  /** Called with the new state when the user turns the switch on or off. */
  onCheckedChange?: (checked: boolean) => void;
  /** Native input. */
  ref?: Ref<HTMLInputElement>;
}

/**
 * On/off switch built on a native `<input type="checkbox" role="switch">`, so
 * Space, screen readers and form submission work natively.
 */
export function OhmyuiSwitch({
  label = '',
  labelOn = '',
  labelOff = '',
  ariaLabel = '',
  hint = '',
  errorMessage = '',
  successMessage = '',
  variant = 'primary',
  size = 'md',
  labelPosition = 'right',
  disabled = false,
  name = '',
  checked,
  defaultChecked = false,
  onCheckedChange,
  ref,
}: OhmyuiSwitchProps) {
  const inputId = `ohmyui-switch-${useId()}`;
  const hintId = `${inputId}-hint`;
  const input = useRef<HTMLInputElement>(null);
  const inputRef = useMemo(() => mergeRefs(input, ref), [ref]);
  const [isChecked, setOwnChecked] = useFieldValue(checked, defaultChecked);
  useFormReset(input, () => setOwnChecked(defaultChecked));
  useLayoutEffect(() => {
    if (checked !== undefined && input.current) {
      keepChecked(input.current, checked);
    }
  });

  /** Updates the state and calls `onCheckedChange` when the input changes. */
  function handleChange(event: ChangeEvent<HTMLInputElement>): void {
    setOwnChecked(event.target.checked);
    onCheckedChange?.(event.target.checked);
  }

  const stateText = isChecked ? labelOn : labelOff;
  const classes = classNames({
    'ohmyui-switch': true,
    [`ohmyui-switch--${variant}`]: true,
    [`ohmyui-switch--${size}`]: true,
    'ohmyui-switch--label-left': labelPosition === 'left',
    'ohmyui-switch--checked': isChecked,
    'ohmyui-switch--invalid': !!errorMessage,
    'ohmyui-switch--valid': !errorMessage && !!successMessage,
    'ohmyui-switch--disabled': disabled,
  });

  let message: ReactNode = null;
  if (errorMessage) {
    message = (
      <span
        className="ohmyui-switch__hint ohmyui-switch__hint--error"
        role="alert"
        id={hintId}
      >
        {errorMessage}
      </span>
    );
  } else if (successMessage) {
    message = (
      <span
        className="ohmyui-switch__hint ohmyui-switch__hint--success"
        id={hintId}
      >
        {successMessage}
      </span>
    );
  } else if (hint) {
    message = (
      <span className="ohmyui-switch__hint" id={hintId}>
        {hint}
      </span>
    );
  }

  return createElement(
    'ohmyui-switch',
    null,
    <div className={classes}>
      <label className="ohmyui-switch__control" htmlFor={inputId}>
        <span className="ohmyui-switch__toggle">
          <input
            ref={inputRef}
            className="ohmyui-switch__input"
            type="checkbox"
            role="switch"
            id={inputId}
            checked={checked}
            defaultChecked={checked === undefined ? defaultChecked : undefined}
            disabled={disabled}
            name={name || undefined}
            aria-label={label ? undefined : ariaLabel || undefined}
            aria-invalid={errorMessage ? 'true' : undefined}
            aria-describedby={message ? hintId : undefined}
            onChange={handleChange}
          />
          <span className="ohmyui-switch__track" aria-hidden="true">
            <span className="ohmyui-switch__thumb" />
          </span>
        </span>
        {label || stateText ? (
          <span className="ohmyui-switch__text">
            {label ? (
              <span className="ohmyui-switch__label">{label}</span>
            ) : null}
            {stateText ? (
              <span
                className="ohmyui-switch__state"
                // The switch already says whether it is on, so screen readers
                // read this text only when it is the only name.
                aria-hidden={label || ariaLabel ? 'true' : undefined}
              >
                {stateText}
              </span>
            ) : null}
          </span>
        ) : null}
      </label>
      {message}
    </div>,
  );
}
