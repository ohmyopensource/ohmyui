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
 * @file otp.tsx
 * @description Otp (`ohmyui-otp`): a field for a one-time code, such as the
 * code of a text message or of an authenticator app, shown as one box per
 * character. A single native input holds the code, so that screen readers,
 * pasting and the code suggested by the phone work as in a text field. Seven
 * colors, three appearances and five sizes, controlled or keeping its own
 * value. It renders the same HTML as OtpComponent of the Angular library.
 */

'use client';

import {
  Fragment,
  createElement,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type ClipboardEvent,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
  type Ref,
} from 'react';
import {
  cleanOtp,
  deleteOtpBackward,
  deleteOtpForward,
  interpolate,
  otpBoxes,
  pasteOtp,
  type OtpEdit,
  type OtpMode,
} from '@ohmyopensource/ohmyui-core-js';
import { useFieldValue, useFormReset } from '../field/field.js';
import { useOhmyuiI18n } from '../i18n/i18n.js';
import { classNames } from '../utils/class-names.js';
import { useLatest } from '../utils/latest.js';
import { mergeRefs } from '../utils/merge-refs.js';

export type { OtpMode as OhmyuiOtpMode } from '@ohmyopensource/ohmyui-core-js';

/** Color of the box with the focus. */
export type OhmyuiOtpVariant =
  | 'primary'
  | 'secondary'
  | 'tertiary'
  | 'success'
  | 'warning'
  | 'error'
  | 'info';
/** Look of the boxes: a border, a filled background, or neither until hover. */
export type OhmyuiOtpAppearance = 'outline' | 'filled' | 'ghost';
/** Size of the boxes. */
export type OhmyuiOtpSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';
/** Validation state of the code, set by its messages. */
export type OhmyuiOtpStatus = 'default' | 'success' | 'error';

/** Props of Otp. */
export interface OhmyuiOtpProps {
  /**
   * The code typed so far, set by the application together with
   * `onValueChange`. Leave it out to let the field keep its code.
   */
  value?: string;
  /**
   * Code at the start when `value` is left out. The reset of the form brings
   * the field back to it.
   */
  defaultValue?: string;
  /** Number of characters of the code. */
  length?: number;
  /**
   * Number of boxes in a group, with a dash between the groups (3 shows
   * `123-456`); 0 for no groups.
   */
  groupSize?: number;
  /** Characters that the code accepts. */
  mode?: OtpMode;
  /** Whether the characters are hidden, as in a password. */
  masked?: boolean;
  /** Label above the boxes. */
  label?: string;
  /** Accessible name of the field when it has no label. */
  ariaLabel?: string;
  /** Help text below the boxes. */
  hint?: string;
  /** Error message below the boxes; it sets the error state. */
  errorMessage?: string;
  /** Success message below the boxes; it sets the success state. */
  successMessage?: string;
  /** Color of the box with the focus. */
  variant?: OhmyuiOtpVariant;
  /** Look of the boxes. */
  appearance?: OhmyuiOtpAppearance;
  /** Size of the boxes. */
  size?: OhmyuiOtpSize;
  /** Whether the field is disabled. */
  disabled?: boolean;
  /** Whether a code is required; it adds a mark to the label. */
  required?: boolean;
  /** Id of the native input. When empty, an id unique on the page is used. */
  inputId?: string;
  /** `name` of the native input, the key of the code in the form data. */
  name?: string;
  /** Called with the code when the user changes it. */
  onValueChange?: (value: string) => void;
  /** Called with the code when its last character is typed or pasted. */
  onCompleted?: (code: string) => void;
  /** Native input. */
  ref?: Ref<HTMLInputElement>;
}

/**
 * Selects the character of the box with the caret, so that the next key
 * replaces it, while the input has the focus.
 */
function selectBox(input: HTMLInputElement, caret: number): void {
  if (input.ownerDocument.activeElement !== input) return;
  input.setSelectionRange(caret, Math.min(caret + 1, input.value.length));
}

/**
 * Field for a one-time code, one box per character. The code lives in one
 * native input over the boxes: screen readers read a text field named by the
 * label and described by the length of the code, `autocomplete` is
 * `one-time-code`, and pasting a code fills every box. The box with the focus
 * takes the next character; the arrows, Home and End move between the boxes,
 * and Backspace clears the box and goes back. An empty code is `''`.
 */
export function OhmyuiOtp({
  value,
  defaultValue = '',
  length = 6,
  groupSize = 0,
  mode = 'numeric',
  masked = false,
  label = '',
  ariaLabel = '',
  hint = '',
  errorMessage = '',
  successMessage = '',
  variant = 'primary',
  appearance = 'outline',
  size = 'md',
  disabled = false,
  required = false,
  inputId = '',
  name = '',
  onValueChange,
  onCompleted,
  ref,
}: OhmyuiOtpProps) {
  const texts = useOhmyuiI18n().messages.otp;
  const generatedId = `ohmyui-otp-${useId()}`;
  const id = inputId || generatedId;
  const descriptionId = `${id}-description`;
  const hintId = `${id}-hint`;
  const boxList = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const inputRef = useMemo(() => mergeRefs(input, ref), [ref]);

  const count = Math.max(1, Math.floor(length) || 1);
  const [current, setOwnValue] = useFieldValue(value, defaultValue);
  const code = cleanOtp(current, mode, count);
  useFormReset(input, () => setOwnValue(defaultValue));

  const [focused, setFocused] = useState(false);
  /** Position of the caret in the code, from 0 to its length. */
  const [position, setPosition] = useState(0);
  const caret = Math.min(position, code.length);
  const activeIndex = Math.min(caret, count - 1);
  // A code set by the application moves the caret of the native input.
  useLayoutEffect(() => {
    if (input.current) selectBox(input.current, caret);
  }, [caret, code]);

  /** Moves the caret to a position of the code in the native input. */
  function moveTo(next: number): void {
    const field = input.current;
    if (!field) return;
    const to = Math.max(0, Math.min(next, field.value.length));
    setPosition(to);
    // At once: the browser can move the caret when the state does not change.
    selectBox(field, to);
  }

  /** Sets the code and the caret after an edit; null changes nothing. */
  function apply(edit: OtpEdit | null): void {
    const field = input.current;
    if (!edit || !field) return;
    // The caret has its place only once the native input has the new code.
    if (field.value !== edit.code) field.value = edit.code;
    moveTo(edit.caret);
    if (edit.code === code) return;
    setOwnValue(edit.code);
    onValueChange?.(edit.code);
    if (edit.code.length === count) onCompleted?.(edit.code);
  }

  /**
   * Ignores a typed character that the code does not accept, so that it does
   * not replace the character of the box with the focus, and deletes
   * characters as boxes do.
   */
  const handleBeforeInput = useLatest((event: InputEvent) => {
    if (event.inputType === 'insertText') {
      if (!cleanOtp(event.data ?? '', mode, count)) event.preventDefault();
    } else if (event.inputType === 'deleteContentBackward') {
      event.preventDefault();
      apply(deleteOtpBackward(code, caret));
    } else if (event.inputType === 'deleteContentForward') {
      event.preventDefault();
      apply(deleteOtpForward(code, caret));
    }
  });
  // `onBeforeInput` of React is another event, without the kind of the edit.
  useEffect(() => {
    const field = input.current;
    if (!field) return undefined;
    const listener = (event: InputEvent) => handleBeforeInput.current(event);
    field.addEventListener('beforeinput', listener);
    return () => field.removeEventListener('beforeinput', listener);
  }, [handleBeforeInput]);

  /** Keeps the accepted characters of the text and moves to the next box. */
  function handleChange(event: ChangeEvent<HTMLInputElement>): void {
    const { value: typed, selectionStart } = event.target;
    const before = typed.slice(0, selectionStart ?? typed.length);
    apply({
      code: cleanOtp(typed, mode, count),
      caret: cleanOtp(before, mode, count).length,
    });
  }

  /**
   * Pastes a code: a whole code replaces the boxes, a part fills them from the
   * box with the focus. Spaces and dashes of the pasted text are left out.
   */
  function handlePaste(event: ClipboardEvent<HTMLInputElement>): void {
    event.preventDefault();
    const pasted = cleanOtp(event.clipboardData.getData('text'), mode, count);
    if (pasted) apply(pasteOtp(code, caret, pasted, count));
  }

  /** Arrows, Home and End move between the boxes. */
  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>): void {
    switch (event.key) {
      case 'ArrowLeft':
        moveTo(activeIndex - 1);
        break;
      case 'ArrowRight':
        moveTo(activeIndex + 1);
        break;
      case 'Home':
        moveTo(0);
        break;
      case 'End':
        moveTo(code.length);
        break;
      default:
        return;
    }
    event.preventDefault();
  }

  /** Moves the caret to the box under the pointer. */
  function handleClick(event: MouseEvent<HTMLInputElement>): void {
    const boxes = Array.from(
      boxList.current?.querySelectorAll('.ohmyui-otp__box') ?? [],
    );
    const index = boxes.findIndex(
      (box) => event.clientX <= box.getBoundingClientRect().right,
    );
    moveTo(index === -1 ? count - 1 : index);
  }

  /** Puts the caret on the first empty box when the field takes the focus. */
  function handleFocus(): void {
    setFocused(true);
    moveTo(code.length);
  }

  let status: OhmyuiOtpStatus = 'default';
  if (errorMessage) status = 'error';
  else if (successMessage) status = 'success';
  const classes = classNames({
    'ohmyui-otp': true,
    [`ohmyui-otp--${size}`]: true,
    [`ohmyui-otp--${variant}`]: true,
    [`ohmyui-otp--${appearance}`]: true,
    'ohmyui-otp--focused': focused,
    'ohmyui-otp--invalid': status === 'error',
    'ohmyui-otp--valid': status === 'success',
    'ohmyui-otp--disabled': disabled,
  });

  let message: ReactNode = null;
  if (errorMessage) {
    message = (
      <span
        className="ohmyui-otp__hint ohmyui-otp__hint--error"
        role="alert"
        id={hintId}
      >
        {errorMessage}
      </span>
    );
  } else if (successMessage) {
    message = (
      <span className="ohmyui-otp__hint ohmyui-otp__hint--success" id={hintId}>
        {successMessage}
      </span>
    );
  } else if (hint) {
    message = (
      <span className="ohmyui-otp__hint" id={hintId}>
        {hint}
      </span>
    );
  }

  return createElement(
    'ohmyui-otp',
    null,
    <div className={classes}>
      {label ? (
        <label
          className={classNames({
            'ohmyui-otp__label': true,
            'ohmyui-otp__label--required': required,
          })}
          htmlFor={id}
        >
          {label}
        </label>
      ) : null}
      <div className="ohmyui-otp__field">
        <div ref={boxList} className="ohmyui-otp__boxes" aria-hidden="true">
          {otpBoxes(code, count, groupSize).map((box) => (
            <Fragment key={box.index}>
              <span
                className={classNames({
                  'ohmyui-otp__box': true,
                  'ohmyui-otp__box--active':
                    focused && box.index === activeIndex,
                  'ohmyui-otp__box--filled': box.char !== '',
                })}
              >
                <span className="ohmyui-otp__char">
                  {masked ? '' : box.char}
                </span>
                <span
                  className="ohmyui-otp__dot"
                  hidden={!masked || !box.char}
                />
                <span className="ohmyui-otp__caret" />
              </span>
              <span className="ohmyui-otp__separator" hidden={!box.separator} />
            </Fragment>
          ))}
        </div>
        <input
          ref={inputRef}
          className="ohmyui-otp__input"
          type={masked ? 'password' : 'text'}
          autoComplete="one-time-code"
          autoCapitalize="off"
          spellCheck={false}
          id={id}
          name={name || undefined}
          value={code}
          disabled={disabled}
          required={required}
          inputMode={mode === 'numeric' ? 'numeric' : 'text'}
          maxLength={count}
          aria-label={label ? undefined : ariaLabel || texts.label}
          aria-invalid={status === 'error' ? 'true' : undefined}
          aria-describedby={
            message ? `${descriptionId} ${hintId}` : descriptionId
          }
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          onPaste={handlePaste}
          onClick={handleClick}
          onFocus={handleFocus}
          onBlur={() => setFocused(false)}
        />
      </div>
      <span className="ohmyui-otp__hidden" id={descriptionId}>
        {interpolate(mode === 'numeric' ? texts.digits : texts.characters, {
          length: count,
        })}
      </span>
      {message}
    </div>,
  );
}
