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
 * @file input.tsx
 * @description Input (`ohmyui-input`): a text field, textarea or select with
 * a label, icons, a prefix, a suffix, a clear button, a password toggle, a
 * hint and validation messages, in six accent variants and three sizes,
 * controlled or keeping its own value. It renders the same HTML as
 * InputComponent of the Angular library.
 */

'use client';

import {
  createElement,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type FocusEvent,
  type KeyboardEvent,
  type ReactNode,
  type Ref,
} from 'react';
import {
  CircleCheck,
  CircleExclamationPoint,
  Eye,
  EyeOff,
  X,
} from 'lucide-react';
import {
  keepSelected,
  useFieldValue,
  useFormReset,
  type FieldElement,
} from '../field/field.js';
import { useOhmyuiI18n } from '../i18n/i18n.js';
import { classNames } from '../utils/class-names.js';
import { mergeRefs } from '../utils/merge-refs.js';

/**
 * Kind of field: a native input of that type, a textarea (`textarea`) or a
 * select (`select`).
 */
export type OhmyuiInputType =
  | 'text'
  | 'email'
  | 'password'
  | 'tel'
  | 'number'
  | 'url'
  | 'search'
  | 'textarea'
  | 'select';
/** Size of an input. */
export type OhmyuiInputSize = 'sm' | 'md' | 'lg';
/** Color of the border and the focus ring of a focused input. */
export type OhmyuiInputVariant =
  'primary' | 'secondary' | 'success' | 'warning' | 'error' | 'info';
/** Validation state of an input, set by its messages. */
export type OhmyuiInputStatus = 'default' | 'success' | 'error';

/** Option of an input of type `select`. */
export interface OhmyuiInputSelectOption {
  /** Text of the option. */
  label: string;
  /** Value of the option. */
  value: string | number;
  /** Whether the option is disabled. */
  disabled?: boolean;
}

/** Props of Input. */
export interface OhmyuiInputProps {
  /** Kind of field. */
  type?: OhmyuiInputType;
  /** Text of the label above the field. */
  label?: string;
  /** Text shown in the empty field. */
  placeholder?: string;
  /** Help text below the field. An error or success message replaces it. */
  hint?: string;
  /**
   * Error message below the field. When set, the field is in the error state.
   */
  errorMessage?: string;
  /**
   * Success message below the field. When set without an error message, the
   * field is in the success state.
   */
  successMessage?: string;
  /** Options of a select. */
  options?: OhmyuiInputSelectOption[];
  /**
   * Text of the empty first option of a select. When empty, the text of the
   * current language is used.
   */
  selectPlaceholder?: string;
  /** Color of the border and the focus ring when focused. */
  variant?: OhmyuiInputVariant;
  /** Size of the field. */
  size?: OhmyuiInputSize;
  /** Whether the field fills the width of its container. */
  fullWidth?: boolean;
  /** Icon shown before the value, such as `<Search />` from lucide-react. */
  iconLeft?: ReactNode;
  /**
   * Icon shown after the value, in place of the status icon. The password
   * toggle and the clear button hide it.
   */
  iconRight?: ReactNode;
  /** Text shown before the value, such as `https://`. */
  prefix?: string;
  /** Text shown after the value, such as `kg`. */
  suffix?: string;
  /** Whether a clear button is shown when the field has a value. */
  clearable?: boolean;
  /** Whether the field is disabled. */
  disabled?: boolean;
  /** Whether the field is read-only. */
  readonly?: boolean;
  /** Whether the field is required in its form. */
  required?: boolean;
  /** Number of visible lines of a textarea. */
  rows?: number;
  /** `autocomplete` of the native field. */
  autocomplete?: string;
  /** Id of the native field. When empty, an id unique on the page is used. */
  inputId?: string;
  /** `min` of the native input. When empty, the attribute is left out. */
  min?: string | number;
  /** `max` of the native input. When empty, the attribute is left out. */
  max?: string | number;
  /** Minimum number of characters. 0 sets no minimum. */
  minLength?: number;
  /** Maximum number of characters. 0 sets no maximum. */
  maxLength?: number;
  /** `pattern` of the native input. When empty, the attribute is left out. */
  pattern?: string;
  /**
   * Value of the field, set by the application together with
   * `onInputChange`. Leave it out to let the field keep its value.
   */
  value?: string | number;
  /**
   * Starting value of the field when `value` is left out. The reset of the
   * form brings the field back to this value.
   */
  defaultValue?: string | number;
  /** `name` of the native field, the key of the value in the form data. */
  name?: string;
  /**
   * Called with the new value when the user changes it, also with an empty
   * value when the clear button is clicked.
   */
  onInputChange?: (value: string) => void;
  /** Called when the field receives focus. */
  onInputFocus?: (event: FocusEvent<FieldElement>) => void;
  /** Called when the field loses focus. */
  onInputBlur?: (event: FocusEvent<FieldElement>) => void;
  /** Called when Enter is pressed in a native input. */
  onInputEnter?: (event: KeyboardEvent<HTMLInputElement>) => void;
  /** Called when the clear button is clicked. */
  onCleared?: () => void;
  /** Native input, textarea or select. */
  ref?: Ref<FieldElement>;
}

/**
 * Form field built on a native `<input>`, `<textarea>` or `<select>`, so
 * keyboard, screen readers and form submission work as with any field.
 */
export function OhmyuiInput({
  type = 'text',
  label = '',
  placeholder = '',
  hint = '',
  errorMessage = '',
  successMessage = '',
  options = [],
  selectPlaceholder = '',
  variant = 'primary',
  size = 'md',
  fullWidth = true,
  iconLeft = null,
  iconRight = null,
  prefix = '',
  suffix = '',
  clearable = false,
  disabled = false,
  readonly = false,
  required = false,
  rows = 4,
  autocomplete = 'off',
  inputId = '',
  min = '',
  max = '',
  minLength = 0,
  maxLength = 0,
  pattern = '',
  value,
  defaultValue = '',
  name = '',
  onInputChange,
  onInputFocus,
  onInputBlur,
  onInputEnter,
  onCleared,
  ref,
}: OhmyuiInputProps) {
  const generatedId = `ohmyui-input-${useId()}`;
  const id = inputId || generatedId;
  const texts = useOhmyuiI18n().messages.input;
  const field = useRef<FieldElement>(null);
  const fieldRef = useMemo(() => mergeRefs(field, ref), [ref]);
  const [current, setOwnValue] = useFieldValue(value, defaultValue);
  useFormReset(field, () => setOwnValue(defaultValue));
  useLayoutEffect(() => {
    if (value !== undefined && field.current instanceof HTMLSelectElement) {
      keepSelected(field.current, String(value));
    }
  });
  const [focused, setFocused] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  /** `type` of the native input: `text` while the password is visible. */
  const effectiveType = type === 'password' && showPassword ? 'text' : type;
  /**
   * Validation state: `error` with an error message, otherwise `success` with
   * a success message.
   */
  let status: OhmyuiInputStatus = 'default';
  if (errorMessage) status = 'error';
  else if (successMessage) status = 'success';
  const showClearBtn = clearable && !!current && !disabled && !readonly;
  const showPasswordToggle = type === 'password';
  const describedById =
    hint || errorMessage || successMessage ? `${id}-hint` : undefined;

  /** Updates the value and calls `onInputChange` when the user changes it. */
  function handleChange(event: ChangeEvent<FieldElement>): void {
    const next = event.target.value;
    setOwnValue(next);
    onInputChange?.(next);
  }

  /** Marks the field as focused and calls `onInputFocus`. */
  function handleFocus(event: FocusEvent<FieldElement>): void {
    setFocused(true);
    onInputFocus?.(event);
  }

  /** Marks the field as not focused and calls `onInputBlur`. */
  function handleBlur(event: FocusEvent<FieldElement>): void {
    setFocused(false);
    onInputBlur?.(event);
  }

  /** Calls `onInputEnter` on Enter. */
  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>): void {
    if (event.key === 'Enter') onInputEnter?.(event);
  }

  /**
   * Clears the value, calls `onInputChange` and `onCleared`, and moves the
   * focus back to the field.
   */
  function handleClear(): void {
    // A field that keeps its own value is not controlled by React: empty it.
    if (value === undefined && field.current) field.current.value = '';
    setOwnValue('');
    onInputChange?.('');
    onCleared?.();
    // The clear button disappears with the value: keep the focus in the field.
    field.current?.focus();
  }

  const wrapperClasses = classNames({
    'ohmyui-input-wrapper': true,
    'ohmyui-input-wrapper--full': fullWidth,
  });
  const fieldClasses = classNames({
    'ohmyui-input-wrapper__field': true,
    [`ohmyui-input-wrapper__field--${size}`]: true,
    [`ohmyui-input-wrapper__field--${variant}`]: true,
    'ohmyui-input-wrapper__field--invalid': status === 'error',
    'ohmyui-input-wrapper__field--valid': status === 'success',
    'ohmyui-input-wrapper__field--focused': focused,
    'ohmyui-input-wrapper__field--disabled': disabled,
    'ohmyui-input-wrapper__field--readonly': readonly,
    'ohmyui-input-wrapper__field--icon-left': !!iconLeft,
    'ohmyui-input-wrapper__field--icon-right':
      !!iconRight || showClearBtn || showPasswordToggle || !!suffix,
    'ohmyui-input-wrapper__field--has-prefix': !!prefix,
  });
  const valueProps = {
    value,
    defaultValue: value === undefined ? defaultValue : undefined,
  };
  const ariaInvalid = status === 'error' ? 'true' : undefined;

  let control: ReactNode;
  if (type === 'textarea') {
    control = (
      <textarea
        ref={fieldRef}
        className="ohmyui-input-wrapper__input ohmyui-input-wrapper__input--textarea"
        id={id}
        name={name || undefined}
        placeholder={placeholder}
        disabled={disabled}
        readOnly={readonly}
        required={required}
        rows={rows}
        minLength={minLength || undefined}
        maxLength={maxLength || undefined}
        aria-label={label || placeholder || undefined}
        aria-invalid={ariaInvalid}
        aria-describedby={describedById}
        {...valueProps}
        onChange={handleChange}
        onFocus={handleFocus}
        onBlur={handleBlur}
      />
    );
  } else if (type === 'select') {
    control = (
      <select
        ref={fieldRef}
        className="ohmyui-input-wrapper__input ohmyui-input-wrapper__input--select"
        id={id}
        name={name || undefined}
        disabled={disabled}
        required={required}
        aria-label={label || undefined}
        aria-invalid={ariaInvalid}
        aria-describedby={describedById}
        {...valueProps}
        onChange={handleChange}
        onFocus={handleFocus}
        onBlur={handleBlur}
      >
        <option value="" disabled>
          {selectPlaceholder || texts.selectPlaceholder}
        </option>
        {options.map((option) => (
          <option
            key={option.value}
            value={option.value}
            disabled={option.disabled ?? false}
          >
            {option.label}
          </option>
        ))}
      </select>
    );
  } else {
    control = (
      <input
        ref={fieldRef}
        className="ohmyui-input-wrapper__input"
        id={id}
        name={name || undefined}
        type={effectiveType}
        placeholder={placeholder}
        disabled={disabled}
        readOnly={readonly}
        required={required}
        autoComplete={autocomplete}
        min={min !== '' ? min : undefined}
        max={max !== '' ? max : undefined}
        minLength={minLength || undefined}
        maxLength={maxLength || undefined}
        pattern={pattern || undefined}
        aria-label={label || placeholder || undefined}
        aria-invalid={ariaInvalid}
        aria-describedby={describedById}
        {...valueProps}
        onChange={handleChange}
        onFocus={handleFocus}
        onBlur={handleBlur}
        onKeyDown={handleKeyDown}
      />
    );
  }

  let message: ReactNode = null;
  if (errorMessage) {
    message = (
      <span
        id={`${id}-hint`}
        className="ohmyui-input-wrapper__hint ohmyui-input-wrapper__hint--error"
        role="alert"
      >
        {errorMessage}
      </span>
    );
  } else if (successMessage) {
    message = (
      <span
        id={`${id}-hint`}
        className="ohmyui-input-wrapper__hint ohmyui-input-wrapper__hint--success"
      >
        {successMessage}
      </span>
    );
  } else if (hint) {
    message = (
      <span id={`${id}-hint`} className="ohmyui-input-wrapper__hint">
        {hint}
      </span>
    );
  }

  return createElement(
    'ohmyui-input',
    null,
    <div className={wrapperClasses}>
      {label ? (
        <label
          htmlFor={id}
          className={classNames({
            'ohmyui-input-wrapper__label': true,
            'ohmyui-input-wrapper__label--required': required,
          })}
        >
          {label}
        </label>
      ) : null}
      <div className={fieldClasses}>
        {prefix ? (
          <span className="ohmyui-input-wrapper__prefix">{prefix}</span>
        ) : null}
        {iconLeft ? (
          <span
            className="ohmyui-input-wrapper__icon ohmyui-input-wrapper__icon--left"
            aria-hidden="true"
          >
            {iconLeft}
          </span>
        ) : null}
        {control}
        {showPasswordToggle ? (
          <button
            className="ohmyui-input-wrapper__icon ohmyui-input-wrapper__icon--right ohmyui-input-wrapper__icon--btn"
            type="button"
            aria-label={showPassword ? texts.hidePassword : texts.showPassword}
            onClick={() => setShowPassword((shown) => !shown)}
          >
            {showPassword ? <EyeOff /> : <Eye />}
          </button>
        ) : null}
        {showClearBtn && !showPasswordToggle ? (
          <button
            className="ohmyui-input-wrapper__icon ohmyui-input-wrapper__icon--right ohmyui-input-wrapper__icon--btn"
            type="button"
            aria-label={texts.clear}
            onClick={handleClear}
          >
            <X />
          </button>
        ) : null}
        {iconRight && !showPasswordToggle && !showClearBtn ? (
          <span
            className="ohmyui-input-wrapper__icon ohmyui-input-wrapper__icon--right"
            aria-hidden="true"
          >
            {iconRight}
          </span>
        ) : null}
        {status !== 'default' &&
        !iconRight &&
        !showPasswordToggle &&
        !showClearBtn ? (
          <span
            className="ohmyui-input-wrapper__icon ohmyui-input-wrapper__icon--right ohmyui-input-wrapper__icon--status"
            aria-hidden="true"
          >
            {status === 'error' ? <CircleExclamationPoint /> : <CircleCheck />}
          </span>
        ) : null}
        {suffix ? (
          <span className="ohmyui-input-wrapper__suffix">{suffix}</span>
        ) : null}
      </div>
      {message}
    </div>,
  );
}
