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
 * @file combobox.tsx
 * @description Combobox (`ohmyui-combobox`): a text field that filters a list
 * of options while the user types, with a label, messages, groups, a second
 * line on the options, free text, a clear button, a loading state and a search
 * callback for options that come from a server, in seven colors, three
 * appearances and five sizes, controlled or keeping its own value. It renders
 * the same HTML as ComboboxComponent of the Angular library.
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
  type FocusEvent,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
  type Ref,
} from 'react';
import {
  ChevronDown,
  CircleCheck,
  CircleExclamationPoint,
  LoaderCircle,
  X,
} from 'lucide-react';
import {
  filterItems,
  firstEnabled,
  interpolate,
  labelIndex,
  lastEnabled,
  orderItems,
  stepEnabled,
} from '@ohmyopensource/ohmyui-core-js';
import { useFieldValue, useFormReset } from '../field/field.js';
import { useOhmyuiI18n } from '../i18n/i18n.js';
import { ListboxPanel } from '../listbox/listbox-panel.js';
import { classNames } from '../utils/class-names.js';
import { useLatest } from '../utils/latest.js';
import { mergeRefs } from '../utils/merge-refs.js';
import { useOutsideClick } from '../utils/outside-click.js';

/** Value of a combobox: the value of an option, or the typed text. */
export type OhmyuiComboboxValue = string | number;

/** Option of a combobox. */
export interface OhmyuiComboboxOption {
  /** Text of the option, shown in the field once chosen. */
  label: string;
  /** Value of the option, passed to `onValueChange` with its type. */
  value: OhmyuiComboboxValue;
  /** Second line of the option, in a smaller and lighter text. */
  description?: string;
  /** Whether the option cannot be chosen. */
  disabled?: boolean;
  /** Name of the group of the option. */
  group?: string;
}

/**
 * How the typed text filters the options: options that contain it, options
 * that start with it, or no filter, when the options come already filtered,
 * for example from a server through `onSearchChange`.
 */
export type OhmyuiComboboxFilter = 'contains' | 'startsWith' | 'none';
/** Color of the focused field and of the check of the chosen option. */
export type OhmyuiComboboxVariant =
  | 'primary'
  | 'secondary'
  | 'tertiary'
  | 'success'
  | 'warning'
  | 'error'
  | 'info';
/** Look of the field: a border, a filled background, or neither until hover. */
export type OhmyuiComboboxAppearance = 'outline' | 'filled' | 'ghost';
/** Size of a combobox. */
export type OhmyuiComboboxSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';
/** Validation state of a combobox, set by its messages. */
export type OhmyuiComboboxStatus = 'default' | 'success' | 'error';

/** Props of Combobox. */
export interface OhmyuiComboboxProps {
  /** Options, in the order of the list; grouped options gather in groups. */
  options?: OhmyuiComboboxOption[];
  /**
   * Chosen value, the value of an option or the typed text with
   * `allowCustom`, or `null` when nothing is chosen, set by the application
   * together with `onValueChange`. Leave it out to let the combobox keep its
   * value.
   */
  value?: OhmyuiComboboxValue | null;
  /**
   * Value chosen at the start when `value` is left out. The reset of the form
   * brings the combobox back to it.
   */
  defaultValue?: OhmyuiComboboxValue | null;
  /** How the typed text filters the options. */
  filter?: OhmyuiComboboxFilter;
  /** Label above the field. */
  label?: string;
  /** Accessible name of the field when it has no label. */
  ariaLabel?: string;
  /** Text of the empty field. */
  placeholder?: string;
  /** Help text below the field. */
  hint?: string;
  /** Error message below the field; it sets the error state. */
  errorMessage?: string;
  /** Success message below the field; it sets the success state. */
  successMessage?: string;
  /** Color of the focused field and of the check of the chosen option. */
  variant?: OhmyuiComboboxVariant;
  /** Look of the field. */
  appearance?: OhmyuiComboboxAppearance;
  /** Size of the field and of the list. */
  size?: OhmyuiComboboxSize;
  /** Whether a text that matches no option becomes the value. */
  allowCustom?: boolean;
  /** Whether a button clears the value and the text. */
  clearable?: boolean;
  /** Whether the combobox is disabled. */
  disabled?: boolean;
  /** Whether a value is required; it adds a mark to the label. */
  required?: boolean;
  /** Whether the options are loading: the list shows a loading row. */
  loading?: boolean;
  /** Number of typed characters before the list opens while typing. */
  minLength?: number;
  /** Pause in milliseconds after the last key before `onSearchChange`. */
  debounce?: number;
  /** Maximum height of the list in pixels. */
  maxHeight?: number;
  /** Id of the field. When empty, an id unique on the page is used. */
  comboboxId?: string;
  /** Key of the value in the form data, left out when nothing is chosen. */
  name?: string;
  /** Called with the value when the user changes it. */
  onValueChange?: (value: OhmyuiComboboxValue | null) => void;
  /** Called with the chosen option, or null for free text or no value. */
  onOptionChange?: (option: OhmyuiComboboxOption | null) => void;
  /**
   * Called with the typed text after a pause, to load the options from a
   * server.
   */
  onSearchChange?: (text: string) => void;
  /** Called when the clear button or Escape clears the value. */
  onCleared?: () => void;
  /** Called when the list opens. */
  onOpened?: () => void;
  /** Called when the list closes. */
  onClosed?: () => void;
  /** Native input. */
  ref?: Ref<HTMLInputElement>;
}

/** Options of a combobox without any, the same array at every render. */
const NO_OPTIONS: OhmyuiComboboxOption[] = [];

/**
 * Text field with a list of options that the typed text filters. It follows
 * the editable combobox pattern with list autocomplete: the field keeps the
 * focus, Arrow Down and Arrow Up move through the options, Enter chooses one
 * and Escape closes the list. While the user types, the first matching option
 * is highlighted, so that Enter chooses it. When the field loses the focus, a
 * text that matches a label chooses that option; with `allowCustom` any other
 * text becomes the value, otherwise the field goes back to the chosen option.
 * An empty combobox is `null`. It fills the width of its container.
 */
export function OhmyuiCombobox({
  options = NO_OPTIONS,
  value,
  defaultValue = null,
  filter = 'contains',
  label = '',
  ariaLabel = '',
  placeholder = '',
  hint = '',
  errorMessage = '',
  successMessage = '',
  variant = 'primary',
  appearance = 'outline',
  size = 'md',
  allowCustom = false,
  clearable = false,
  disabled = false,
  required = false,
  loading = false,
  minLength = 0,
  debounce = 300,
  maxHeight = 280,
  comboboxId = '',
  name = '',
  onValueChange,
  onOptionChange,
  onSearchChange,
  onCleared,
  onOpened,
  onClosed,
  ref,
}: OhmyuiComboboxProps) {
  const texts = useOhmyuiI18n().messages.combobox;
  const generatedId = `ohmyui-combobox-${useId()}`;
  const id = comboboxId || generatedId;
  const labelId = `${id}-label`;
  const listboxId = `${id}-listbox`;
  const hintId = `${id}-hint`;
  const root = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const inputRef = useMemo(() => mergeRefs(input, ref), [ref]);

  const [current, setOwnValue] = useFieldValue(value, defaultValue);
  /** Text typed by the user, or null while the field shows the value. */
  const [typed, setTyped] = useState<string | null>(null);
  const [lastValue, setLastValue] = useState(current);
  if (current !== lastValue) {
    // A new value takes the place of the typed text.
    setLastValue(current);
    setTyped(null);
  }
  useFormReset(input, () => {
    setOwnValue(defaultValue);
    setTyped(null);
  });

  /** Option with a value, or null for free text or no value. */
  const optionOf = (item: OhmyuiComboboxValue | null) =>
    options.find((option) => option.value === item) ?? null;
  const valueText =
    current === null ? '' : (optionOf(current)?.label ?? String(current));
  const text = typed ?? valueText;
  const query = typed ?? '';

  const [isOpen, setOpen] = useState(false);
  if (isOpen && disabled) setOpen(false);
  const [focused, setFocused] = useState(false);
  const shown = useMemo(
    () => orderItems(filterItems(options, query, filter)),
    [options, query, filter],
  );
  /**
   * Whether the list shows: free text with no matching option and nothing
   * loading leaves it closed, since there is nothing to choose.
   */
  const listVisible = isOpen && (shown.length > 0 || loading || !allowCustom);

  /**
   * Index of the option highlighted by the user, or null for the one that the
   * typed text highlights: the first match, or with `allowCustom` the option
   * whose label is the text, so that Enter keeps the free text otherwise.
   */
  const [highlighted, setHighlighted] = useState<number | null>(null);
  let activeIndex = -1;
  if (highlighted !== null) {
    activeIndex = highlighted < shown.length ? highlighted : -1;
  } else if (typed !== null) {
    activeIndex = allowCustom ? labelIndex(shown, typed) : firstEnabled(shown);
  }

  const wasOpen = useRef(false);
  const callbacks = useLatest({ onOpened, onClosed, onSearchChange });
  useLayoutEffect(() => {
    if (isOpen === wasOpen.current) return;
    wasOpen.current = isOpen;
    if (isOpen) callbacks.current.onOpened?.();
    else callbacks.current.onClosed?.();
  }, [isOpen, callbacks]);

  const searchTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(searchTimer.current), []);

  /** Moves the focus to the field. */
  function focusField(): void {
    input.current?.focus({ preventScroll: true });
  }

  /**
   * Opens the list. Without typed text it shows all the options, with the
   * chosen one highlighted.
   *
   * @param highlight Option to highlight when none is chosen: none, the first
   * or the last one. Typed text always highlights its own match.
   */
  function openList(highlight: 'none' | 'first' | 'last' = 'none'): void {
    if (isOpen || disabled) return;
    if (typed !== null) {
      if (typed.trim().length < minLength) return;
      setHighlighted(null);
    } else {
      let index = shown.findIndex((option) => option.value === current);
      if (index < 0 && highlight === 'first') index = firstEnabled(shown);
      if (index < 0 && highlight === 'last') index = lastEnabled(shown);
      setHighlighted(index);
    }
    setOpen(true);
  }

  /** Closes the list and keeps the text. */
  function closeList(): void {
    setOpen(false);
  }

  /**
   * Sets the value, which the field shows in place of the typed text, and
   * passes it to the application when it changes.
   */
  function change(next: OhmyuiComboboxValue | null): void {
    setTyped(null);
    if (next === current) return;
    setOwnValue(next);
    onValueChange?.(next);
    onOptionChange?.(optionOf(next));
  }

  /**
   * Turns the typed text into the value: a matching label chooses its option,
   * an empty text clears the value, and any other text becomes the value with
   * `allowCustom` or gives way to the chosen option.
   */
  function commitText(): void {
    if (typed === null) return;
    const term = typed.trim();
    const index = labelIndex(options, term);
    if (!term) change(null);
    else if (index >= 0) change(options[index].value);
    else change(allowCustom ? term : current);
  }

  /** Commits the text and closes the list when the user leaves the field. */
  function leave(): void {
    commitText();
    closeList();
  }

  useOutsideClick(root, isOpen || typed !== null, leave);

  /** Chooses a shown option and closes the list. */
  function choose(index: number): void {
    const option = shown[index];
    if (!option || option.disabled) return;
    change(option.value);
    closeList();
  }

  /** Clears the value and the text. */
  function reset(): void {
    closeList();
    change(null);
    onCleared?.();
  }

  /** Passes the typed text to the application after a pause. */
  function search(term: string): void {
    clearTimeout(searchTimer.current);
    if (debounce <= 0) {
      onSearchChange?.(term);
      return;
    }
    searchTimer.current = setTimeout(
      () => callbacks.current.onSearchChange?.(term),
      debounce,
    );
  }

  /** Filters the options with the typed text and opens the list. */
  function handleInput(next: string): void {
    setTyped(next);
    setHighlighted(null);
    search(next);
    setOpen(next.trim().length >= minLength);
  }

  /** Keys of the field: open, move through the options, choose, close. */
  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>): void {
    switch (event.key) {
      case 'ArrowDown':
      case 'ArrowUp': {
        event.preventDefault();
        const down = event.key === 'ArrowDown';
        const edge = down ? 'first' : 'last';
        if (!listVisible) {
          if (down || !event.altKey) openList(event.altKey ? 'none' : edge);
        } else if (event.altKey && !down) {
          closeList();
        } else {
          setHighlighted(stepEnabled(shown, activeIndex, down ? 1 : -1));
        }
        return;
      }
      case 'Enter':
        if (listVisible && activeIndex >= 0) {
          event.preventDefault();
          choose(activeIndex);
        } else if (typed !== null || listVisible) {
          event.preventDefault();
          leave();
        }
        return;
      case 'Escape':
        if (listVisible) {
          closeList();
        } else if (typed !== null) {
          closeList();
          setTyped(null);
        } else if (text) {
          reset();
        } else {
          return;
        }
        event.preventDefault();
        event.stopPropagation();
        return;
    }
  }

  /** Opens or closes the list from the button at the end of the field. */
  function handleToggleClick(): void {
    if (isOpen) {
      closeList();
      return;
    }
    focusField();
    openList();
  }

  /** Focuses the field on a label click, without opening the list. */
  function handleClick(event: MouseEvent<HTMLElement>): void {
    const target = event.target;
    if (!(target instanceof Element)) return;
    if (!target.closest('.ohmyui-combobox__label')) return;
    // A label click would click the field and open the list: only focus it.
    event.preventDefault();
    focusField();
  }

  /** Commits the text and closes the list when the focus leaves. */
  function handleBlur(event: FocusEvent<HTMLElement>): void {
    const next = event.relatedTarget;
    // The focus goes nowhere when the window loses it: keep everything.
    if (next === null || root.current?.contains(next)) return;
    leave();
  }

  let status: OhmyuiComboboxStatus = 'default';
  if (errorMessage) status = 'error';
  else if (successMessage) status = 'success';
  const showClear = clearable && !disabled && (current !== null || text !== '');
  const showStatusIcon = status !== 'default' && !showClear;
  const fieldLabel = label ? undefined : ariaLabel || placeholder || undefined;
  const controls = listVisible ? listboxId : undefined;

  /** Text that screen readers hear when the typed text changes the list. */
  let resultsText = '';
  if (listVisible && typed !== null) {
    if (loading) resultsText = texts.loading;
    else if (shown.length === 0) resultsText = texts.noResults;
    else resultsText = interpolate(texts.results, { count: shown.length });
  }

  const classes = classNames({
    'ohmyui-combobox': true,
    [`ohmyui-combobox--${size}`]: true,
    [`ohmyui-combobox--${variant}`]: true,
    [`ohmyui-combobox--${appearance}`]: true,
    'ohmyui-combobox--open': listVisible,
    'ohmyui-combobox--focused': focused || listVisible,
    'ohmyui-combobox--invalid': status === 'error',
    'ohmyui-combobox--valid': status === 'success',
    'ohmyui-combobox--disabled': disabled,
    'ohmyui-combobox--two-icons': showClear || showStatusIcon,
  });

  let message: ReactNode = null;
  if (errorMessage) {
    message = (
      <span
        className="ohmyui-combobox__hint ohmyui-combobox__hint--error"
        role="alert"
        id={hintId}
      >
        {errorMessage}
      </span>
    );
  } else if (successMessage) {
    message = (
      <span
        className="ohmyui-combobox__hint ohmyui-combobox__hint--success"
        id={hintId}
      >
        {successMessage}
      </span>
    );
  } else if (hint) {
    message = (
      <span className="ohmyui-combobox__hint" id={hintId}>
        {hint}
      </span>
    );
  }

  return createElement(
    'ohmyui-combobox',
    { onClick: handleClick, onBlur: handleBlur },
    <div ref={root} className={classes}>
      {label ? (
        <label
          className={classNames({
            'ohmyui-combobox__label': true,
            'ohmyui-combobox__label--required': required,
          })}
          id={labelId}
          htmlFor={id}
        >
          {label}
        </label>
      ) : null}
      <div ref={field} className="ohmyui-combobox__field">
        <input
          ref={inputRef}
          className="ohmyui-combobox__input"
          type="text"
          role="combobox"
          aria-autocomplete="list"
          autoComplete="off"
          spellCheck={false}
          id={id}
          value={text}
          placeholder={placeholder}
          disabled={disabled}
          required={required}
          aria-label={fieldLabel}
          aria-expanded={listVisible}
          aria-controls={controls}
          aria-activedescendant={
            listVisible && activeIndex >= 0
              ? `${listboxId}-option-${activeIndex}`
              : undefined
          }
          aria-invalid={status === 'error' ? 'true' : undefined}
          aria-describedby={message ? hintId : undefined}
          aria-busy={loading || undefined}
          onChange={(event) => handleInput(event.target.value)}
          onKeyDown={handleKeyDown}
          onClick={() => openList()}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
        />
        <span className="ohmyui-combobox__icons">
          {showClear ? (
            <button
              className="ohmyui-combobox__button"
              type="button"
              aria-label={texts.clear}
              onClick={() => {
                reset();
                focusField();
              }}
            >
              <X aria-hidden="true" />
            </button>
          ) : null}
          {showStatusIcon ? (
            <span
              className="ohmyui-combobox__icon ohmyui-combobox__status"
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
            className="ohmyui-combobox__button ohmyui-combobox__toggle"
            type="button"
            tabIndex={-1}
            disabled={disabled}
            aria-label={texts.toggle}
            aria-expanded={listVisible}
            aria-controls={controls}
            onMouseDown={(event) => event.preventDefault()}
            onClick={handleToggleClick}
          >
            {loading ? (
              <LoaderCircle
                className="ohmyui-combobox__spinner"
                aria-hidden="true"
              />
            ) : (
              <ChevronDown
                className="ohmyui-combobox__chevron"
                aria-hidden="true"
              />
            )}
          </button>
        </span>
      </div>
      {name && !disabled && current !== null ? (
        <input type="hidden" name={name} value={current} />
      ) : null}
      <ListboxPanel
        open={listVisible}
        anchor={field}
        items={shown}
        listboxId={listboxId}
        activeIndex={activeIndex}
        selected={current === null ? [] : [current]}
        showCheck
        query={query}
        filter={filter}
        labelledBy={label ? labelId : undefined}
        ariaLabel={fieldLabel}
        loading={loading}
        loadingText={texts.loading}
        emptyText={texts.noResults}
        maxHeight={maxHeight}
        onChoose={choose}
        onActivate={setHighlighted}
      />
      <span className="ohmyui-combobox__hidden" role="status">
        {resultsText}
      </span>
      {message}
    </div>,
  );
}
