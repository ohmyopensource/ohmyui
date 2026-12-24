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
 * @file picker-field.tsx
 * @description Field and dialog of DatePicker, TimePicker, DateTimePicker and
 * ColorPicker: the text field with its label, buttons and messages, the typed
 * text, and the dialog that opens below the field, with the focus and the
 * keys. The component that uses them keeps the value. They are not part of
 * the public API.
 */

'use client';

import {
  createElement,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type FocusEvent,
  type KeyboardEvent,
  type ReactNode,
  type Ref,
} from 'react';
import { CircleCheck, CircleExclamationPoint, X } from 'lucide-react';
import { placeOverlay } from '@ohmyopensource/ohmyui-core-js';
import { useFormReset } from '../field/field.js';
import { classNames } from '../utils/class-names.js';
import { useLatest } from '../utils/latest.js';
import { mergeRefs } from '../utils/merge-refs.js';
import { useOutsideClick } from '../utils/outside-click.js';
import { moveOverlay, useTopLayer, viewportSize } from '../utils/top-layer.js';

/** Color of the focused field and of what is chosen in the dialog. */
export type PickerVariant =
  | 'primary'
  | 'secondary'
  | 'tertiary'
  | 'success'
  | 'warning'
  | 'error'
  | 'info';
/** Look of the field: a border, a filled background, or neither until hover. */
export type PickerAppearance = 'outline' | 'filled' | 'ghost';
/** Size of the field, which the dialog follows. */
export type PickerSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';
/** Validation state of a picker, set by its messages. */
export type PickerStatus = 'default' | 'success' | 'error';

/** Props that every picker takes. */
export interface PickerProps {
  /** Label above the field. */
  label?: string;
  /** Accessible name of the field when it has no label. */
  ariaLabel?: string;
  /** Text of the empty field; what can be typed by default. */
  placeholder?: string;
  /** Help text below the field. */
  hint?: string;
  /** Error message below the field; it sets the error state. */
  errorMessage?: string;
  /** Success message below the field; it sets the success state. */
  successMessage?: string;
  /** Color of the focused field and of what is chosen in the dialog. */
  variant?: PickerVariant;
  /** Look of the field. */
  appearance?: PickerAppearance;
  /** Size of the field, which the dialog follows. */
  size?: PickerSize;
  /** Whether a button clears the value and the text. */
  clearable?: boolean;
  /** Whether the picker is disabled. */
  disabled?: boolean;
  /** Whether a value is required; it adds a mark to the label. */
  required?: boolean;
  /** Id of the native input. When empty, an id unique on the page is used. */
  inputId?: string;
  /** Called when the clear button clears the value. */
  onCleared?: () => void;
  /** Called when the dialog opens. */
  onOpened?: () => void;
  /** Called when the dialog closes. */
  onClosed?: () => void;
  /** Native input. */
  ref?: Ref<HTMLInputElement>;
}

/** Texts of a picker in the current language. */
interface PickerNames {
  /** Name of the dialog, and of a field without a label. */
  choose: string;
  /** Name of the button that opens the dialog, with the chosen value. */
  toggle: string;
  /** Name of the clear button. */
  clear: string;
  /** What can be typed, for screen readers. */
  format: string;
}

/** What the content of the dialog can do. */
export interface PickerDialog {
  /** Text typed by the user, or null while the field shows the value. */
  draft: string | null;
  /** Drops the typed text, when a choice takes its place. */
  dropDraft: () => void;
  /**
   * Closes the dialog.
   *
   * @param restoreFocus Whether the focus goes back to the element that opened
   * it.
   */
  close: (restoreFocus?: boolean) => void;
}

/** Props of PickerField. */
interface PickerFieldProps extends PickerProps {
  /** Tag of the component, which its classes start with. */
  block: string;
  /** Icon of the button that opens the dialog. */
  icon: ReactNode;
  /** Texts in the current language. */
  names: PickerNames;
  /** Chosen value as text; empty without a value. */
  formatted: string;
  /** Element before the input, such as the swatch of a color. */
  leading?: ReactNode;
  /** Hidden fields that send the value with a form. */
  fields?: ReactNode;
  /** Takes a typed text; an empty one clears the value. */
  onRead: (text: string) => void;
  /** Called with the dialog when it is on the page, to give it the focus. */
  onShow: (panel: HTMLElement) => void;
  /**
   * Called when Escape closes the dialog, to give back the value that it had
   * when it opened; the typed text is dropped too. Without it, Escape keeps
   * both.
   */
  onCancel?: () => void;
  /** Called on the reset of the form, to give back the starting value. */
  onReset: () => void;
  /** Content of the dialog, on the page only while it is open. */
  children: (dialog: PickerDialog) => ReactNode;
}

/** Space in pixels between the field and the dialog. */
const OFFSET = 4;
/** Minimum distance in pixels between the dialog and the viewport edges. */
const MARGIN = 8;

/**
 * Text field with a button that opens a dialog below it. Enter or leaving the
 * field reads the typed text; Alt + Arrow Down in the field opens the dialog,
 * and Escape closes it, or drops the typed text when it is closed. The dialog
 * also closes when the user leaves the picker, and the focus goes back to the
 * element that opened it.
 */
export function PickerField({
  block,
  icon,
  names,
  formatted,
  leading,
  fields,
  label = '',
  ariaLabel = '',
  placeholder = '',
  hint = '',
  errorMessage = '',
  successMessage = '',
  variant = 'primary',
  appearance = 'outline',
  size = 'md',
  clearable = false,
  disabled = false,
  required = false,
  inputId = '',
  onRead,
  onShow,
  onCancel,
  onReset,
  onCleared,
  onOpened,
  onClosed,
  ref,
  children,
}: PickerFieldProps) {
  const generatedId = `${block}-${useId()}`;
  const id = inputId || generatedId;
  const panelId = `${id}-dialog`;
  const formatId = `${id}-format`;
  const hintId = `${id}-hint`;
  const root = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const inputRef = useMemo(() => mergeRefs(input, ref), [ref]);

  /** Text typed by the user, or null while the field shows the value. */
  const [draft, setDraft] = useState<string | null>(null);
  const [lastText, setLastText] = useState(formatted);
  if (formatted !== lastText) {
    // A new value takes the place of the typed text.
    setLastText(formatted);
    setDraft(null);
  }
  const text = draft ?? formatted;
  useFormReset(input, () => {
    setDraft(null);
    onReset();
  });

  const [focused, setFocused] = useState(false);
  const [isOpen, setOpen] = useState(false);
  if (isOpen && disabled) setOpen(false);
  /** Button or field that opened the dialog, which gets the focus back. */
  const opener = useRef<HTMLElement>(null);

  useTopLayer(panel, isOpen, () => {
    const element = panel.current;
    const anchor = field.current?.getBoundingClientRect();
    if (!element || !anchor) return;
    moveOverlay(
      element,
      placeOverlay(
        anchor,
        // The layout size: the enter animation moves the dialog.
        { width: element.offsetWidth, height: element.offsetHeight },
        viewportSize(),
        'bottom',
        'start',
        OFFSET,
        MARGIN,
        getComputedStyle(element).direction === 'rtl',
      ),
    );
  });

  const wasOpen = useRef(false);
  const callbacks = useLatest({ onShow, onOpened, onClosed });
  useLayoutEffect(() => {
    if (isOpen === wasOpen.current) return;
    wasOpen.current = isOpen;
    if (!isOpen) {
      callbacks.current.onClosed?.();
      return;
    }
    if (panel.current) callbacks.current.onShow(panel.current);
    callbacks.current.onOpened?.();
  }, [isOpen, callbacks]);

  /** Drops the typed text. */
  function dropDraft(): void {
    setDraft(null);
  }

  /**
   * Turns the typed text into the value; a text that is not a value that can
   * be chosen gives way to the chosen one.
   */
  function commitText(): void {
    if (draft === null) return;
    dropDraft();
    onRead(draft.trim());
  }

  /** Opens the dialog. A typed text is read first. */
  function open(): void {
    if (isOpen || disabled) return;
    commitText();
    const active = document.activeElement;
    opener.current =
      active instanceof HTMLElement && root.current?.contains(active)
        ? active
        : toggle.current;
    setOpen(true);
  }

  /** Closes the dialog; the focus moves before its content leaves the page. */
  function close(restoreFocus = false): void {
    if (!isOpen) return;
    if (restoreFocus) opener.current?.focus({ preventScroll: true });
    opener.current = null;
    setOpen(false);
  }

  /** Closes the dialog with Escape. */
  function cancel(restoreFocus: boolean): void {
    if (onCancel) {
      dropDraft();
      onCancel();
    }
    close(restoreFocus);
  }

  /** Reads the typed text and closes the dialog when the user leaves. */
  function leave(): void {
    commitText();
    close();
  }

  useOutsideClick(root, isOpen || draft !== null, leave);

  /** Clears the value and the text and focuses the field. */
  function clear(): void {
    close();
    dropDraft();
    onRead('');
    onCleared?.();
    input.current?.focus({ preventScroll: true });
  }

  /** Keys of the field: read the typed text, open the dialog, undo. */
  function handleFieldKeyDown(event: KeyboardEvent<HTMLInputElement>): void {
    switch (event.key) {
      case 'Enter':
        if (draft === null) return;
        event.preventDefault();
        commitText();
        return;
      case 'ArrowDown':
        if (!event.altKey) return;
        event.preventDefault();
        open();
        return;
      case 'Escape':
        if (isOpen) cancel(false);
        else if (draft !== null) dropDraft();
        else return;
        event.preventDefault();
        event.stopPropagation();
        return;
    }
  }

  /** Closes the dialog with Escape from its content. */
  function handleKeyDown(event: KeyboardEvent<HTMLElement>): void {
    const target = event.target;
    if (event.key !== 'Escape' || !(target instanceof Node)) return;
    if (!panel.current?.contains(target)) return;
    event.preventDefault();
    event.stopPropagation();
    cancel(true);
  }

  /**
   * Reads the typed text when the focus leaves the field, and closes the
   * dialog when it leaves the picker.
   */
  function handleBlur(event: FocusEvent<HTMLElement>): void {
    const next = event.relatedTarget;
    // The focus goes nowhere when the window loses it: keep everything.
    if (next === null) return;
    if (event.target === input.current) commitText();
    if (!root.current?.contains(next)) close();
  }

  let status: PickerStatus = 'default';
  if (errorMessage) status = 'error';
  else if (successMessage) status = 'success';
  const showClear = clearable && !disabled && text !== '';
  const showStatusIcon = status !== 'default' && !showClear;

  const classes = classNames({
    [block]: true,
    [`${block}--${size}`]: true,
    [`${block}--${variant}`]: true,
    [`${block}--${appearance}`]: true,
    [`${block}--open`]: isOpen,
    [`${block}--focused`]: focused || isOpen,
    [`${block}--invalid`]: status === 'error',
    [`${block}--valid`]: status === 'success',
    [`${block}--disabled`]: disabled,
    [`${block}--two-icons`]: showClear || showStatusIcon,
  });

  let message: ReactNode = null;
  if (errorMessage) {
    message = (
      <span
        className={`${block}__hint ${block}__hint--error`}
        role="alert"
        id={hintId}
      >
        {errorMessage}
      </span>
    );
  } else if (successMessage) {
    message = (
      <span className={`${block}__hint ${block}__hint--success`} id={hintId}>
        {successMessage}
      </span>
    );
  } else if (hint) {
    message = (
      <span className={`${block}__hint`} id={hintId}>
        {hint}
      </span>
    );
  }

  return createElement(
    block,
    { onKeyDown: handleKeyDown, onBlur: handleBlur },
    <div ref={root} className={classes}>
      {label ? (
        <label
          className={classNames({
            [`${block}__label`]: true,
            [`${block}__label--required`]: required,
          })}
          id={`${id}-label`}
          htmlFor={id}
        >
          {label}
        </label>
      ) : null}
      <div ref={field} className={`${block}__field`}>
        {leading}
        <input
          ref={inputRef}
          className={`${block}__input`}
          type="text"
          autoComplete="off"
          spellCheck={false}
          id={id}
          value={text}
          placeholder={placeholder || names.format}
          disabled={disabled}
          required={required}
          aria-label={label ? undefined : ariaLabel || names.choose}
          aria-invalid={status === 'error' ? 'true' : undefined}
          aria-describedby={message ? `${formatId} ${hintId}` : formatId}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={handleFieldKeyDown}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
        />
        <span className={`${block}__icons`}>
          {showClear ? (
            <button
              className={`${block}__button`}
              type="button"
              aria-label={names.clear}
              onClick={clear}
            >
              <X aria-hidden="true" />
            </button>
          ) : null}
          {showStatusIcon ? (
            <span
              className={`${block}__icon ${block}__status`}
              aria-hidden="true"
            >
              {status === 'error' ? (
                <CircleExclamationPoint />
              ) : (
                <CircleCheck />
              )}
            </span>
          ) : null}
          <button
            ref={toggle}
            className={`${block}__button ${block}__toggle`}
            type="button"
            aria-haspopup="dialog"
            disabled={disabled}
            aria-label={names.toggle}
            aria-expanded={isOpen}
            aria-controls={isOpen ? panelId : undefined}
            onClick={() => (isOpen ? close(true) : open())}
          >
            {icon}
          </button>
        </span>
      </div>
      {fields}
      <span className={`${block}__hidden`} id={formatId}>
        {names.format}
      </span>
      <div
        ref={panel}
        className={`${block}__panel`}
        popover="manual"
        role="dialog"
        tabIndex={-1}
        id={panelId}
        aria-label={names.choose}
      >
        {isOpen ? children({ draft, dropDraft, close }) : null}
      </div>
      {message}
    </div>,
  );
}

/** Props of PickerActions. */
interface PickerActionsProps {
  /** Tag of the component, which its classes start with. */
  block: string;
  /** Text of the button that chooses the current time. */
  nowText: string;
  /** Text of the button that closes the dialog. */
  doneText: string;
  /** Whether the current time can be chosen. */
  nowAllowed: boolean;
  /** Called when the user chooses the current time. */
  onNow: () => void;
  /** Called when the user closes the dialog. */
  onDone: () => void;
}

/** Now and Done buttons at the end of the dialog of a time. */
export function PickerActions({
  block,
  nowText,
  doneText,
  nowAllowed,
  onNow,
  onDone,
}: PickerActionsProps) {
  return (
    <div className={`${block}__footer`}>
      <button
        className={`${block}__action`}
        type="button"
        disabled={!nowAllowed}
        onClick={onNow}
      >
        {nowText}
      </button>
      <button
        className={`${block}__action ${block}__action--done`}
        type="button"
        onClick={onDone}
      >
        {doneText}
      </button>
    </div>
  );
}
