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
 * @file select.tsx
 * @description Select (`ohmyui-select`): a field that opens a list of
 * options, with a label, messages, search, option groups, a second line on
 * the options, single or multiple choice, a clear button and a loading state,
 * in seven colors, three appearances and five sizes, controlled or keeping
 * its own value. It renders the same HTML as SelectComponent of the Angular
 * library, with the native fields that send its value with a form.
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
  Search,
  X,
} from 'lucide-react';
import {
  filterItems,
  firstEnabled,
  interpolate,
  lastEnabled,
  normalizeText,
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

/** Value of an option. */
export type OhmyuiSelectValue = string | number;

/** Option of a select. */
export interface OhmyuiSelectOption {
  /** Text of the option. */
  label: string;
  /** Value of the option, passed to `onValueChange` with its type. */
  value: OhmyuiSelectValue;
  /** Second line of the option, in a smaller and lighter text. */
  description?: string;
  /** Whether the option cannot be chosen. */
  disabled?: boolean;
  /** Name of the group of the option. */
  group?: string;
}

/** Color of the focused field and of the check of the chosen options. */
export type OhmyuiSelectVariant =
  | 'primary'
  | 'secondary'
  | 'tertiary'
  | 'success'
  | 'warning'
  | 'error'
  | 'info';
/** Look of the field: a border, a filled background, or neither until hover. */
export type OhmyuiSelectAppearance = 'outline' | 'filled' | 'ghost';
/** Size of a select. */
export type OhmyuiSelectSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';
/** Validation state of a select, set by its messages. */
export type OhmyuiSelectStatus = 'default' | 'success' | 'error';

/** Props of Select for single and multiple choice. */
interface SelectBaseProps {
  /** Options, in the order of the list; grouped options gather in groups. */
  options?: OhmyuiSelectOption[];
  /** Label above the field. */
  label?: string;
  /** Accessible name of the field when it has no label. */
  ariaLabel?: string;
  /**
   * Text of the field when nothing is chosen. "Select an option" when empty.
   */
  placeholder?: string;
  /** Help text below the field. */
  hint?: string;
  /** Error message below the field; it sets the error state. */
  errorMessage?: string;
  /** Success message below the field; it sets the success state. */
  successMessage?: string;
  /** Color of the focused field and of the check of the chosen options. */
  variant?: OhmyuiSelectVariant;
  /** Look of the field. */
  appearance?: OhmyuiSelectAppearance;
  /** Size of the field and of the list. */
  size?: OhmyuiSelectSize;
  /** Whether the list has a search field. */
  searchable?: boolean;
  /** Placeholder of the search field. "Search…" when empty. */
  searchPlaceholder?: string;
  /** Whether a button clears the chosen value. */
  clearable?: boolean;
  /** Whether the select is disabled. */
  disabled?: boolean;
  /** Whether a value is required; it adds a mark to the label. */
  required?: boolean;
  /**
   * Whether the options are loading: a spinner shows and the list stays closed.
   */
  loading?: boolean;
  /** Maximum height of the list in pixels. */
  maxHeight?: number;
  /** Id of the field. When empty, an id unique on the page is used. */
  selectId?: string;
  /**
   * Key of the value in the form data. With `multiple` the data has one entry
   * for each chosen value.
   */
  name?: string;
  /** Called when the clear button clears the value. */
  onCleared?: () => void;
  /** Called when the list opens. */
  onOpened?: () => void;
  /** Called when the list closes. */
  onClosed?: () => void;
  /** Button of the field. */
  ref?: Ref<HTMLButtonElement>;
}

/** Value and callbacks of a select with one choice. */
interface SelectSingleProps {
  /** Whether more than one option can be chosen. */
  multiple?: false;
  /**
   * Chosen value, or `null` when nothing is chosen, set by the application
   * together with `onValueChange`. Leave it out to let the select keep its
   * value.
   */
  value?: OhmyuiSelectValue | null;
  /**
   * Value chosen at the start when `value` is left out. The reset of the form
   * brings the select back to it.
   */
  defaultValue?: OhmyuiSelectValue | null;
  /** Called with the value when the user changes it. */
  onValueChange?: (value: OhmyuiSelectValue | null) => void;
  /** Called with the chosen option when the user changes it. */
  onSelectChange?: (option: OhmyuiSelectOption | null) => void;
}

/** Value and callbacks of a select with `multiple`. */
interface SelectMultipleProps {
  /** Whether more than one option can be chosen. */
  multiple: true;
  /**
   * Chosen values, set by the application together with `onValueChange`. Leave
   * them out to let the select keep its values.
   */
  value?: OhmyuiSelectValue[];
  /**
   * Values chosen at the start when `value` is left out. The reset of the form
   * brings the select back to them.
   */
  defaultValue?: OhmyuiSelectValue[];
  /** Called with the values when the user changes them. */
  onValueChange?: (values: OhmyuiSelectValue[]) => void;
  /** Called with the chosen options when the user changes them. */
  onSelectChange?: (options: OhmyuiSelectOption[]) => void;
}

/** Props of Select. With `multiple` the value is an array. */
export type OhmyuiSelectProps = SelectBaseProps &
  (SelectSingleProps | SelectMultipleProps);

/** Pause in milliseconds after which typed letters start a new search. */
const TYPEAHEAD_RESET = 500;

/** Options of a select without any, the same array at every render. */
const NO_OPTIONS: OhmyuiSelectOption[] = [];

/** Chosen values as an array, empty when nothing is chosen. */
function toValues(
  value: OhmyuiSelectValue | OhmyuiSelectValue[] | null,
): OhmyuiSelectValue[] {
  if (value === null || value === '') return [];
  return Array.isArray(value) ? value : [value];
}

/** Options that match a text, in the order of the list. */
function matchingOptions(
  options: readonly OhmyuiSelectOption[],
  text: string,
): OhmyuiSelectOption[] {
  return orderItems(filterItems(options, text, 'contains'));
}

/** Whether a key types a character. */
function isPrintable(event: KeyboardEvent): boolean {
  return (
    event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey
  );
}

/**
 * Field that opens a list of options, like a native select, with search,
 * groups and multiple choice. It follows the select-only combobox pattern:
 * the field keeps the focus, or the search field while the list is open, and
 * the arrow keys, Home, End and typed letters move through the options. The
 * list opens in the top layer of the page, as wide as the field, above it
 * when it does not fit below. Values keep their type and an empty single
 * select is `null`. It fills the width of its container.
 */
export function OhmyuiSelect(props: OhmyuiSelectProps) {
  const {
    options = NO_OPTIONS,
    label = '',
    ariaLabel = '',
    placeholder = '',
    hint = '',
    errorMessage = '',
    successMessage = '',
    variant = 'primary',
    appearance = 'outline',
    size = 'md',
    multiple = false,
    searchable = false,
    searchPlaceholder = '',
    clearable = false,
    disabled = false,
    required = false,
    loading = false,
    maxHeight = 260,
    selectId = '',
    name = '',
    value,
    defaultValue = null,
    onCleared,
    onOpened,
    onClosed,
    ref,
  } = props;
  const texts = useOhmyuiI18n().messages.select;
  const generatedId = `ohmyui-select-${useId()}`;
  const id = selectId || generatedId;
  const labelId = `${id}-label`;
  const listboxId = `${id}-listbox`;
  const root = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const triggerRef = useMemo(() => mergeRefs(trigger, ref), [ref]);
  const searchInput = useRef<HTMLInputElement>(null);

  const [current, setOwnValue] = useFieldValue<
    OhmyuiSelectValue | OhmyuiSelectValue[] | null
  >(value, defaultValue);
  useFormReset(trigger, () => setOwnValue(defaultValue));
  const values = multiple ? toValues(current) : toValues(current).slice(0, 1);
  const hasValue = values.length > 0;

  const [isOpen, setOpen] = useState(false);
  const [focused, setFocused] = useState(false);
  const [query, setQuery] = useState('');
  const [highlighted, setHighlighted] = useState(-1);
  // A select that becomes disabled or starts loading closes its list.
  if (isOpen && (disabled || loading)) {
    setOpen(false);
    setQuery('');
  }

  const visible = useMemo(
    () => matchingOptions(options, query),
    [options, query],
  );
  /** Index of the highlighted option among the shown ones, or -1. */
  const activeIndex =
    highlighted < visible.length ? highlighted : firstEnabled(visible);

  const wasOpen = useRef(false);
  const callbacks = useLatest({ onOpened, onClosed });
  useLayoutEffect(() => {
    if (isOpen === wasOpen.current) return;
    wasOpen.current = isOpen;
    if (!isOpen) {
      callbacks.current.onClosed?.();
      return;
    }
    const target = searchInput.current ?? trigger.current;
    target?.focus({ preventScroll: true });
    callbacks.current.onOpened?.();
  }, [isOpen, callbacks]);

  /** Letters typed on the field, until a pause. */
  const typed = useRef('');
  const typeTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(typeTimer.current), []);

  /** Moves the focus to the field. */
  function focusField(): void {
    trigger.current?.focus({ preventScroll: true });
  }

  /**
   * Opens the list and highlights the chosen option, or the first one.
   *
   * @param highlight Option to highlight: `first`, `last` or an index.
   */
  function openList(highlight?: 'first' | 'last' | number): void {
    if (isOpen || disabled || loading) return;
    const chosen = visible.findIndex((option) => values.includes(option.value));
    let index = chosen >= 0 ? chosen : firstEnabled(visible);
    if (typeof highlight === 'number') index = highlight;
    else if (highlight === 'first') index = firstEnabled(visible);
    else if (highlight === 'last') index = lastEnabled(visible);
    setHighlighted(index);
    setOpen(true);
  }

  /**
   * Closes the list.
   *
   * @param restoreFocus Whether the focus goes back to the field.
   */
  function closeList(restoreFocus = false): void {
    if (!isOpen) return;
    if (restoreFocus) focusField();
    setOpen(false);
    setQuery('');
  }

  useOutsideClick(root, isOpen, () => closeList());

  /** Sets the chosen values and passes them to the application. */
  function commit(next: OhmyuiSelectValue[]): void {
    const chosen = next.flatMap(
      (item) => options.find((option) => option.value === item) ?? [],
    );
    if (props.multiple) {
      setOwnValue(next);
      props.onValueChange?.(next);
      props.onSelectChange?.(chosen);
    } else {
      setOwnValue(next[0] ?? null);
      props.onValueChange?.(next[0] ?? null);
      props.onSelectChange?.(chosen[0] ?? null);
    }
  }

  /**
   * Chooses an option. A single select closes; with `multiple` the option is
   * added or removed and the list stays open.
   */
  function choose(option: OhmyuiSelectOption): void {
    if (option.disabled) return;
    if (multiple) {
      commit(
        values.includes(option.value)
          ? values.filter((item) => item !== option.value)
          : [...values, option.value],
      );
      return;
    }
    if (values[0] !== option.value) commit([option.value]);
    closeList(true);
  }

  /** Chooses the highlighted option, or closes the list without one. */
  function chooseActive(): void {
    if (activeIndex >= 0) choose(visible[activeIndex]);
    else closeList(true);
  }

  /** Clears the value and moves the focus to the field. */
  function clear(): void {
    commit([]);
    onCleared?.();
    focusField();
  }

  /** Highlights the next or the previous enabled option, without wrapping. */
  function move(step: 1 | -1): void {
    setHighlighted(stepEnabled(visible, activeIndex, step));
  }

  /** Filters the options with a text and highlights the first one. */
  function search(text: string): void {
    setQuery(text);
    setHighlighted(firstEnabled(matchingOptions(options, text)));
  }

  /**
   * Highlights the next option that starts with the typed letters and opens
   * the list. Typing the same letter again moves through the options that
   * start with it.
   */
  function typeahead(key: string): void {
    clearTimeout(typeTimer.current);
    typed.current += normalizeText(key);
    typeTimer.current = setTimeout(() => {
      typed.current = '';
    }, TYPEAHEAD_RESET);
    const letters = typed.current;
    const repeated = [...letters].every((char) => char === letters[0]);
    const term = repeated ? letters[0] : letters;
    const from = isOpen ? activeIndex : -1;
    const start = term.length === 1 ? from + 1 : Math.max(from, 0);
    for (let step = 0; step < visible.length; step++) {
      const index = (start + step) % visible.length;
      const option = visible[index];
      if (option.disabled || !normalizeText(option.label).startsWith(term)) {
        continue;
      }
      if (isOpen) setHighlighted(index);
      else openList(index);
      return;
    }
  }

  /** Keys of the field: open, move through the options, choose, close. */
  function handleTriggerKeyDown(event: KeyboardEvent<HTMLButtonElement>): void {
    switch (event.key) {
      case 'ArrowDown':
      case 'ArrowUp': {
        event.preventDefault();
        const down = event.key === 'ArrowDown';
        const edge = down ? 'first' : 'last';
        if (!isOpen) openList(event.altKey || hasValue ? undefined : edge);
        else if (event.altKey && !down) chooseActive();
        else move(down ? 1 : -1);
        return;
      }
      case 'Home':
      case 'End': {
        event.preventDefault();
        const first = event.key === 'Home';
        if (!isOpen) openList(first ? 'first' : 'last');
        else
          setHighlighted(first ? firstEnabled(visible) : lastEnabled(visible));
        return;
      }
      case 'Enter':
      case ' ':
        if (event.key === ' ' && typed.current) break;
        event.preventDefault();
        if (isOpen) chooseActive();
        else openList();
        return;
      case 'Escape':
        if (!isOpen) return;
        event.preventDefault();
        event.stopPropagation();
        closeList(true);
        return;
      case 'Tab':
        closeList();
        return;
    }
    if (!isPrintable(event)) return;
    event.preventDefault();
    if (!searchable) {
      typeahead(event.key);
    } else if (!loading) {
      // Keep the letters typed before the search field takes the focus.
      openList();
      search(query + event.key);
      searchInput.current?.focus({ preventScroll: true });
    }
  }

  /** Keys of the search field: move through the options, choose, close. */
  function handleSearchKeyDown(event: KeyboardEvent<HTMLInputElement>): void {
    switch (event.key) {
      case 'ArrowDown':
      case 'ArrowUp':
        event.preventDefault();
        move(event.key === 'ArrowDown' ? 1 : -1);
        return;
      case 'Enter':
        event.preventDefault();
        chooseActive();
        return;
      case 'Escape':
        event.preventDefault();
        event.stopPropagation();
        closeList(true);
        return;
      case 'Tab':
        // React removes the list before the browser moves the focus, so Tab
        // continues from the field.
        closeList(true);
        return;
    }
  }

  /** Focuses the field on a label click, without opening the list. */
  function handleClick(event: MouseEvent<HTMLElement>): void {
    const target = event.target;
    if (!(target instanceof Element)) return;
    if (!target.closest('.ohmyui-select__label')) return;
    // A label click would click the field and open the list: only focus it.
    event.preventDefault();
    focusField();
  }

  /** Closes the list when the focus leaves the component. */
  function handleBlur(event: FocusEvent<HTMLElement>): void {
    const next = event.relatedTarget;
    // The focus goes nowhere when the window loses it: keep the list open.
    if (next === null || root.current?.contains(next)) return;
    closeList();
  }

  let status: OhmyuiSelectStatus = 'default';
  if (errorMessage) status = 'error';
  else if (successMessage) status = 'success';
  const showClear = clearable && hasValue && !disabled && !loading;
  const showStatusIcon = status !== 'default' && !showClear;
  const placeholderText = placeholder || texts.placeholder;
  const fieldLabel = label ? undefined : ariaLabel || placeholderText;
  const activeId =
    isOpen && activeIndex >= 0
      ? `${listboxId}-option-${activeIndex}`
      : undefined;

  /** Text of the field: the chosen option, a count or the placeholder. */
  let displayLabel = placeholderText;
  if (values.length > 1) {
    displayLabel = interpolate(texts.selected, { count: values.length });
  } else if (hasValue) {
    displayLabel =
      options.find((option) => option.value === values[0])?.label ??
      String(values[0]);
  }

  /** Text that screen readers hear when a search changes the options. */
  let resultsText = '';
  if (isOpen && query.trim()) {
    resultsText =
      visible.length === 0
        ? texts.noResults
        : interpolate(texts.results, { count: visible.length });
  }

  const classes = classNames({
    'ohmyui-select': true,
    [`ohmyui-select--${size}`]: true,
    [`ohmyui-select--${variant}`]: true,
    [`ohmyui-select--${appearance}`]: true,
    'ohmyui-select--open': isOpen,
    'ohmyui-select--focused': focused || isOpen,
    'ohmyui-select--invalid': status === 'error',
    'ohmyui-select--valid': status === 'success',
    'ohmyui-select--disabled': disabled,
    'ohmyui-select--loading': loading,
    'ohmyui-select--two-icons': showClear || showStatusIcon,
  });

  const hintId = `${id}-hint`;
  let message: ReactNode = null;
  if (errorMessage) {
    message = (
      <span
        className="ohmyui-select__hint ohmyui-select__hint--error"
        role="alert"
        id={hintId}
      >
        {errorMessage}
      </span>
    );
  } else if (successMessage) {
    message = (
      <span
        className="ohmyui-select__hint ohmyui-select__hint--success"
        id={hintId}
      >
        {successMessage}
      </span>
    );
  } else if (hint) {
    message = (
      <span className="ohmyui-select__hint" id={hintId}>
        {hint}
      </span>
    );
  }

  return createElement(
    'ohmyui-select',
    { onClick: handleClick, onBlur: handleBlur },
    <div ref={root} className={classes}>
      {label ? (
        <label
          className={classNames({
            'ohmyui-select__label': true,
            'ohmyui-select__label--required': required,
          })}
          id={labelId}
          htmlFor={id}
        >
          {label}
        </label>
      ) : null}
      <div className="ohmyui-select__control">
        <div ref={field} className="ohmyui-select__field">
          <button
            ref={triggerRef}
            className="ohmyui-select__trigger"
            type="button"
            role="combobox"
            aria-haspopup="listbox"
            id={id}
            disabled={disabled}
            aria-label={fieldLabel}
            aria-expanded={isOpen}
            aria-controls={isOpen ? listboxId : undefined}
            aria-activedescendant={searchable ? undefined : activeId}
            aria-required={required || undefined}
            aria-invalid={status === 'error' ? 'true' : undefined}
            aria-describedby={message ? hintId : undefined}
            aria-busy={loading || undefined}
            onClick={() => (isOpen ? closeList(true) : openList())}
            onKeyDown={handleTriggerKeyDown}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
          >
            <span
              className={classNames({
                'ohmyui-select__value': true,
                'ohmyui-select__value--placeholder': !hasValue,
              })}
            >
              {displayLabel}
            </span>
          </button>
          <span className="ohmyui-select__icons">
            {showClear ? (
              <button
                className="ohmyui-select__clear"
                type="button"
                aria-label={texts.clear}
                onClick={clear}
              >
                <X aria-hidden="true" />
              </button>
            ) : null}
            {showStatusIcon ? (
              <span
                className="ohmyui-select__icon ohmyui-select__status"
                aria-hidden="true"
              >
                {status === 'error' ? (
                  <CircleExclamationPoint />
                ) : (
                  <CircleCheck />
                )}
              </span>
            ) : null}
            {loading ? (
              <span
                className="ohmyui-select__icon ohmyui-select__spinner"
                aria-hidden="true"
              >
                <LoaderCircle />
              </span>
            ) : (
              <span
                className="ohmyui-select__icon ohmyui-select__chevron"
                aria-hidden="true"
              >
                <ChevronDown />
              </span>
            )}
          </span>
        </div>
        {name && !disabled
          ? values.map((item) => (
              <input key={item} type="hidden" name={name} value={item} />
            ))
          : null}
        {required && !disabled && !hasValue ? (
          // While nothing is chosen, an empty native select stops the form
          // with the message of the browser.
          <select
            className="ohmyui-select__hidden"
            required
            tabIndex={-1}
            aria-hidden="true"
            onFocus={focusField}
          >
            <option value="" />
          </select>
        ) : null}
        <ListboxPanel
          open={isOpen}
          anchor={field}
          items={visible}
          listboxId={listboxId}
          activeIndex={activeIndex}
          selected={values}
          showCheck
          multiple={multiple}
          query={query}
          labelledBy={label ? labelId : undefined}
          ariaLabel={fieldLabel}
          emptyText={texts.noResults}
          maxHeight={maxHeight}
          onChoose={(index) => choose(visible[index])}
          onActivate={setHighlighted}
        >
          {isOpen && searchable ? (
            <div className="ohmyui-select__search">
              <span className="ohmyui-select__search-icon" aria-hidden="true">
                <Search />
              </span>
              <input
                ref={searchInput}
                className="ohmyui-select__search-input"
                type="text"
                role="combobox"
                aria-autocomplete="list"
                aria-expanded="true"
                autoComplete="off"
                spellCheck={false}
                aria-label={texts.search}
                aria-controls={listboxId}
                aria-activedescendant={activeId}
                placeholder={searchPlaceholder || texts.searchPlaceholder}
                value={query}
                onChange={(event: ChangeEvent<HTMLInputElement>) =>
                  search(event.target.value)
                }
                onKeyDown={handleSearchKeyDown}
              />
            </div>
          ) : null}
        </ListboxPanel>
      </div>
      <span className="ohmyui-select__hidden" role="status">
        {resultsText}
      </span>
      {message}
    </div>,
  );
}
