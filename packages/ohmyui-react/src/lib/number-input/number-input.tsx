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
 * @file number-input.tsx
 * @description NumberInput (`ohmyui-number-input`): a number field with the
 * spin button pattern, buttons that decrease and increase the value, limits,
 * decimals, a prefix, a suffix, a hint and validation messages, controlled or
 * keeping its own value. It renders the same HTML as NumberInputComponent of
 * the Angular library, with a hidden input for the form data.
 */

'use client';

import {
  createElement,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
  type ReactNode,
  type Ref,
} from 'react';
import { Minus, Plus } from 'lucide-react';
import {
  addNumberSteps,
  formatNumberText,
  limitNumber,
  numberInputMode,
  parseNumberText,
} from '@ohmyopensource/ohmyui-core-js';
import { useFieldValue, useFormReset } from '../field/field.js';
import { useOhmyuiI18n } from '../i18n/i18n.js';
import { classNames } from '../utils/class-names.js';
import { useLatest } from '../utils/latest.js';
import { mergeRefs } from '../utils/merge-refs.js';

/** Color of the focused field. */
export type OhmyuiNumberInputVariant =
  | 'primary'
  | 'secondary'
  | 'tertiary'
  | 'success'
  | 'warning'
  | 'error'
  | 'info';
/** Look of the field: a border, a filled background, or neither until hover. */
export type OhmyuiNumberInputAppearance = 'outline' | 'filled' | 'ghost';
/** Size of the field. */
export type OhmyuiNumberInputSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';
/**
 * Place of the buttons: one on each side of the number, both at the end, or
 * none.
 */
export type OhmyuiNumberInputControls = 'sides' | 'end' | 'none';
/** Validation state of a number field, set by its messages. */
export type OhmyuiNumberInputStatus = 'default' | 'success' | 'error';

/** Props of NumberInput. */
export interface OhmyuiNumberInputProps {
  /** Text above the field. */
  label?: string;
  /** Accessible name of the field when it has no label. */
  ariaLabel?: string;
  /** Text shown while the field is empty. */
  placeholder?: string;
  /** Help text below the field. */
  hint?: string;
  /** Error message below the field; it sets the error state. */
  errorMessage?: string;
  /** Success message below the field; it sets the success state. */
  successMessage?: string;
  /** Color of the focused field. */
  variant?: OhmyuiNumberInputVariant;
  /** Look of the field. */
  appearance?: OhmyuiNumberInputAppearance;
  /** Size of the field. */
  size?: OhmyuiNumberInputSize;
  /** Place of the buttons that decrease and increase the value. */
  controls?: OhmyuiNumberInputControls;
  /** Lowest value, or null for none. */
  min?: number | null;
  /** Highest value, or null for none. */
  max?: number | null;
  /** Amount added or removed by the buttons and the arrow keys. */
  step?: number;
  /**
   * Number of decimals: the value is rounded to it and always shown with it.
   * Null keeps the typed decimals and shows at least those of `step`.
   */
  precision?: number | null;
  /** Text before the number, such as a currency. */
  prefix?: string;
  /** Text after the number, such as a unit. */
  suffix?: string;
  /** Whether the field is disabled. */
  disabled?: boolean;
  /** Whether the value can be read but not changed. */
  readonly?: boolean;
  /** Whether the field must have a value. */
  required?: boolean;
  /**
   * Key of the value in the form data, where the number always has a point as
   * the decimal separator.
   */
  name?: string;
  /** Id of the native input. When empty, an id unique on the page is used. */
  inputId?: string;
  /**
   * Current value, or null for an empty field, set by the application together
   * with `onValueChange`. Leave it out to let the field keep its value.
   */
  value?: number | null;
  /**
   * Starting value when `value` is left out. The reset of the form brings the
   * field back to it.
   */
  defaultValue?: number | null;
  /** Called with the value, or null for an empty field, when it changes. */
  onValueChange?: (value: number | null) => void;
  /** Native input. */
  ref?: Ref<HTMLInputElement>;
}

/** Delay in milliseconds before a held button starts repeating. */
const REPEAT_DELAY = 400;
/** Interval in milliseconds between the steps of a held button. */
const REPEAT_INTERVAL = 60;

/**
 * Number field with the spin button pattern: Arrow Up and Arrow Down change
 * the value by one step, Page Up and Page Down by ten steps, Home and End go
 * to the limits. The value is read when the field loses focus or on Enter, so
 * the user can type freely; a value outside the limits moves to the nearest
 * limit.
 */
export function OhmyuiNumberInput({
  label = '',
  ariaLabel = '',
  placeholder = '',
  hint = '',
  errorMessage = '',
  successMessage = '',
  variant = 'primary',
  appearance = 'outline',
  size = 'md',
  controls = 'sides',
  min = null,
  max = null,
  step = 1,
  precision = null,
  prefix = '',
  suffix = '',
  disabled = false,
  readonly = false,
  required = false,
  name = '',
  inputId = '',
  value,
  defaultValue = null,
  onValueChange,
  ref,
}: OhmyuiNumberInputProps) {
  const { locale, messages } = useOhmyuiI18n();
  const generatedId = `ohmyui-number-input-${useId()}`;
  const id = inputId || generatedId;
  const field = useRef<HTMLInputElement>(null);
  const fieldRef = useMemo(() => mergeRefs(field, ref), [ref]);
  const [current, setOwnValue] = useFieldValue(value, defaultValue);
  /** Text typed by the user and not read yet, or null. */
  const [draft, setDraft] = useState<string | null>(null);
  useFormReset(field, () => {
    setOwnValue(defaultValue);
    setDraft(null);
  });

  const text = formatNumberText(current, step, precision, locale);
  const shownText = draft ?? text;

  /** Sets the value and passes it to the application when it changes. */
  function change(next: number | null): void {
    setDraft(null);
    if (next === current) return;
    setOwnValue(next);
    onValueChange?.(next);
  }

  /** Number rounded to `precision` and inside the limits. */
  function limit(number: number): number {
    return limitNumber(number, { min, max, precision });
  }

  /** Value of the typed text; text that is not a number keeps the value. */
  function readDraft(): number | null {
    const parsed = draft === null ? undefined : parseNumberText(draft);
    if (parsed === undefined) return current;
    return parsed === null ? null : limit(parsed);
  }

  /** Reads the typed text. */
  function commit(): void {
    if (draft !== null) change(readDraft());
  }

  /** Adds a number of steps to the value. */
  function stepBy(steps: number): void {
    change(limit(addNumberSteps(readDraft(), steps, step)));
  }

  /** Whether a button can change the value in a direction. */
  function canStep(direction: 1 | -1): boolean {
    if (disabled || readonly) return false;
    if (current === null) return true;
    if (direction < 0) return min === null || current > min;
    return max === null || current < max;
  }

  /** Handles the keys of the spin button pattern and Enter. */
  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>): void {
    if (readonly) return;
    switch (event.key) {
      case 'ArrowUp':
        stepBy(1);
        break;
      case 'ArrowDown':
        stepBy(-1);
        break;
      case 'PageUp':
        stepBy(10);
        break;
      case 'PageDown':
        stepBy(-10);
        break;
      case 'Home':
        if (min === null) return;
        change(limit(min));
        break;
      case 'End':
        if (max === null) return;
        change(limit(max));
        break;
      case 'Enter':
        commit();
        return;
      default:
        return;
    }
    event.preventDefault();
  }

  /** Moves the focus to the input when the user presses around the number. */
  function handleMouseDown(event: MouseEvent<HTMLElement>): void {
    const target = event.target;
    if (disabled || !(target instanceof Element) || target === field.current) {
      return;
    }
    if (!target.closest('.ohmyui-number-input__value')) return;
    event.preventDefault();
    field.current?.focus();
  }

  const latest = useLatest({ canStep, stepBy });
  const repeatTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(repeatTimer.current), []);

  /** Stops the repeat of a held button. */
  function stopRepeat(): void {
    clearTimeout(repeatTimer.current);
  }

  /**
   * Changes the value by one step when a button is pressed, then repeats
   * while it stays pressed. The focus stays where it is.
   */
  function handleStepPointerDown(
    event: PointerEvent<HTMLButtonElement>,
    direction: 1 | -1,
  ): void {
    if (event.button !== 0 || !canStep(direction)) return;
    event.preventDefault();
    stopRepeat();
    stepBy(direction);
    const repeat = (delay: number) => {
      repeatTimer.current = setTimeout(() => {
        if (!latest.current.canStep(direction)) return;
        latest.current.stepBy(direction);
        repeat(REPEAT_INTERVAL);
      }, delay);
    };
    repeat(REPEAT_DELAY);
  }

  /** Changes the value when a button is activated without a pointer. */
  function handleStepClick(
    event: MouseEvent<HTMLButtonElement>,
    direction: 1 | -1,
  ): void {
    // Pointers already changed the value on pointerdown.
    if (event.detail === 0 && canStep(direction)) stepBy(direction);
  }

  /** Button that changes the value in a direction. */
  function stepButton(direction: 1 | -1): ReactNode {
    if (controls === 'none') return null;
    const kind = direction < 0 ? 'decrease' : 'increase';
    return (
      <button
        className={`ohmyui-number-input__step ohmyui-number-input__step--${kind}`}
        type="button"
        tabIndex={-1}
        disabled={!canStep(direction)}
        aria-label={messages.numberInput[kind]}
        aria-controls={id}
        onPointerDown={(event) => handleStepPointerDown(event, direction)}
        onPointerUp={stopRepeat}
        onPointerLeave={stopRepeat}
        onPointerCancel={stopRepeat}
        onMouseDown={(event) => event.preventDefault()}
        onClick={(event) => handleStepClick(event, direction)}
      >
        {direction < 0 ? (
          <Minus aria-hidden="true" />
        ) : (
          <Plus aria-hidden="true" />
        )}
      </button>
    );
  }

  /**
   * Validation state: `error` with an error message, otherwise `success` with
   * a success message.
   */
  let status: OhmyuiNumberInputStatus = 'default';
  if (errorMessage) status = 'error';
  else if (successMessage) status = 'success';
  const describedById =
    hint || errorMessage || successMessage ? `${id}-hint` : undefined;
  // Screen readers read the value with its prefix and suffix.
  const valueText =
    current !== null && (prefix || suffix)
      ? [prefix, text, suffix].filter(Boolean).join(' ')
      : undefined;
  const inputStyle = {
    '--ohmyui-number-input-chars': Math.max(
      shownText.length || placeholder.length,
      1,
    ),
  } as CSSProperties;

  const classes = classNames({
    'ohmyui-number-input': true,
    [`ohmyui-number-input--${variant}`]: true,
    [`ohmyui-number-input--${appearance}`]: true,
    [`ohmyui-number-input--${size}`]: true,
    [`ohmyui-number-input--controls-${controls}`]: true,
    'ohmyui-number-input--invalid': status === 'error',
    'ohmyui-number-input--valid': status === 'success',
    'ohmyui-number-input--readonly': readonly,
    'ohmyui-number-input--disabled': disabled,
  });

  let message: ReactNode = null;
  if (errorMessage) {
    message = (
      <span
        id={`${id}-hint`}
        className="ohmyui-number-input__hint ohmyui-number-input__hint--error"
        role="alert"
      >
        {errorMessage}
      </span>
    );
  } else if (successMessage) {
    message = (
      <span
        id={`${id}-hint`}
        className="ohmyui-number-input__hint ohmyui-number-input__hint--success"
      >
        {successMessage}
      </span>
    );
  } else if (hint) {
    message = (
      <span id={`${id}-hint`} className="ohmyui-number-input__hint">
        {hint}
      </span>
    );
  }

  return createElement(
    'ohmyui-number-input',
    { onMouseDown: handleMouseDown },
    <div className={classes}>
      {label ? (
        <label
          className={classNames({
            'ohmyui-number-input__label': true,
            'ohmyui-number-input__label--required': required,
          })}
          htmlFor={id}
        >
          {label}
        </label>
      ) : null}
      <div className="ohmyui-number-input__field">
        {stepButton(-1)}
        <div className="ohmyui-number-input__value">
          {prefix ? (
            <span className="ohmyui-number-input__affix" aria-hidden="true">
              {prefix}
            </span>
          ) : null}
          <input
            ref={fieldRef}
            className="ohmyui-number-input__input"
            type="text"
            role="spinbutton"
            autoComplete="off"
            id={id}
            value={shownText}
            style={inputStyle}
            placeholder={placeholder}
            disabled={disabled}
            readOnly={readonly}
            required={required}
            inputMode={numberInputMode(min, step, precision)}
            aria-label={label ? undefined : ariaLabel || undefined}
            aria-valuenow={current ?? undefined}
            aria-valuemin={min ?? undefined}
            aria-valuemax={max ?? undefined}
            aria-valuetext={valueText}
            aria-invalid={status === 'error' ? 'true' : undefined}
            aria-describedby={describedById}
            onChange={(event) => setDraft(event.target.value)}
            onBlur={commit}
            onKeyDown={handleKeyDown}
          />
          {suffix ? (
            <span className="ohmyui-number-input__affix" aria-hidden="true">
              {suffix}
            </span>
          ) : null}
        </div>
        {stepButton(1)}
      </div>
      {name ? (
        <input
          type="hidden"
          name={name}
          value={current ?? ''}
          disabled={disabled}
        />
      ) : null}
      {message}
    </div>,
  );
}
