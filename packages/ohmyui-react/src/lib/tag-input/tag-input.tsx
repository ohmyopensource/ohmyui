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
 * @file tag-input.tsx
 * @description TagInput (`ohmyui-tag-input`): a field that turns the typed
 * text into tags, with a label, messages, separators, pasted lists, a limit,
 * suggestions in a list, a clear button and a counter, in seven colors, three
 * appearances and five sizes, controlled or keeping its own tags. It renders
 * the same HTML as TagInputComponent of the Angular library.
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
  type CSSProperties,
  type ClipboardEvent,
  type FocusEvent,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
  type Ref,
} from 'react';
import {
  CircleCheck,
  CircleExclamationPoint,
  LoaderCircle,
  X,
} from 'lucide-react';
import {
  checkTag,
  firstEnabled,
  interpolate,
  lastEnabled,
  splitTags,
  stepEnabled,
  suggestTags,
} from '@ohmyopensource/ohmyui-core-js';
import { useFieldValue, useFormReset } from '../field/field.js';
import { useOhmyuiI18n } from '../i18n/i18n.js';
import { ListboxPanel } from '../listbox/listbox-panel.js';
import { classNames } from '../utils/class-names.js';
import { useLatest } from '../utils/latest.js';
import { mergeRefs } from '../utils/merge-refs.js';
import { useOutsideClick } from '../utils/outside-click.js';

/** Color of the focused field and of the focused tag. */
export type OhmyuiTagInputVariant =
  | 'primary'
  | 'secondary'
  | 'tertiary'
  | 'success'
  | 'warning'
  | 'error'
  | 'info';
/** Look of the field: a border, a filled background, or neither until hover. */
export type OhmyuiTagInputAppearance = 'outline' | 'filled' | 'ghost';
/** Size of a tag input. */
export type OhmyuiTagInputSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';
/** Validation state of a tag input, set by its messages. */
export type OhmyuiTagInputStatus = 'default' | 'success' | 'error';

/** Props of TagInput. */
export interface OhmyuiTagInputProps {
  /**
   * Tags, in the order they were added, set by the application together with
   * `onValueChange`. Leave them out to let the field keep its tags.
   */
  value?: string[];
  /**
   * Tags at the start when `value` is left out. The reset of the form brings
   * the field back to them.
   */
  defaultValue?: string[];
  /**
   * Suggestions shown in a list while the user types. Leave them out for a
   * field without a list; an empty array is for suggestions that come later,
   * for example from a server through `onSearchChange`.
   */
  suggestions?: string[] | null;
  /** Label above the field. */
  label?: string;
  /** Accessible name of the field when it has no label. */
  ariaLabel?: string;
  /** Text of the empty field, shown while there are no tags. */
  placeholder?: string;
  /** Help text below the field. */
  hint?: string;
  /** Error message below the field; it sets the error state. */
  errorMessage?: string;
  /** Success message below the field; it sets the success state. */
  successMessage?: string;
  /** Color of the focused field and of the focused tag. */
  variant?: OhmyuiTagInputVariant;
  /** Look of the field. */
  appearance?: OhmyuiTagInputAppearance;
  /** Size of the field and of the tags. */
  size?: OhmyuiTagInputSize;
  /** Keys that add the typed text as a tag, besides Enter. */
  separators?: string[];
  /** Maximum number of tags, with a counter below the field; 0 for none. */
  maxTags?: number;
  /** Whether the same tag can be added twice, compared without case. */
  allowDuplicates?: boolean;
  /** Whether any text can be a tag, or only the suggestions. */
  allowCustom?: boolean;
  /** Whether the typed text becomes a tag when the field loses the focus. */
  addOnBlur?: boolean;
  /** Whether a button removes all the tags. */
  clearable?: boolean;
  /** Whether the tag input is disabled. */
  disabled?: boolean;
  /** Whether a tag is required; it adds a mark to the label. */
  required?: boolean;
  /** Whether the suggestions are loading. */
  loading?: boolean;
  /** Pause in milliseconds after the last key before `onSearchChange`. */
  debounce?: number;
  /** Maximum height of the list of suggestions in pixels. */
  maxHeight?: number;
  /** Id of the field. When empty, an id unique on the page is used. */
  tagInputId?: string;
  /** Key of the tags in the form data, with one entry for each tag. */
  name?: string;
  /** Called with the tags when the user changes them. */
  onValueChange?: (value: string[]) => void;
  /** Called with each tag that the user adds. */
  onAdded?: (tag: string) => void;
  /** Called with each tag that the user removes. */
  onRemoved?: (tag: string) => void;
  /**
   * Called with the typed text after a pause, to load the suggestions from a
   * server.
   */
  onSearchChange?: (text: string) => void;
  /** Native text input. */
  ref?: Ref<HTMLInputElement>;
}

/** Tags of an empty field, the same array at every render. */
const NO_TAGS: string[] = [];

/** Separators when the application sets none. */
const COMMA = [','];

/** No-break space that makes a repeated announcement differ from the last. */
const REPEAT_MARK = String.fromCharCode(0xa0);

/**
 * Field that turns the typed text into tags. Enter or a separator adds the
 * text as a tag, a pasted list adds one tag for each item, and Backspace in
 * the empty field removes the last tag. Arrow Left in the empty field moves to
 * the remove buttons of the tags, where the arrows move between them and
 * Backspace or Delete removes one. With `suggestions` the field is a combobox
 * with a list of the suggestions that match the typed text. Screen readers
 * hear the tags that are added and removed. It fills the width of its
 * container.
 */
export function OhmyuiTagInput({
  value,
  defaultValue = NO_TAGS,
  suggestions = null,
  label = '',
  ariaLabel = '',
  placeholder = '',
  hint = '',
  errorMessage = '',
  successMessage = '',
  variant = 'primary',
  appearance = 'outline',
  size = 'md',
  separators = COMMA,
  maxTags = 0,
  allowDuplicates = false,
  allowCustom = true,
  addOnBlur = true,
  clearable = false,
  disabled = false,
  required = false,
  loading = false,
  debounce = 300,
  maxHeight = 280,
  tagInputId = '',
  name = '',
  onValueChange,
  onAdded,
  onRemoved,
  onSearchChange,
  ref,
}: OhmyuiTagInputProps) {
  const { messages } = useOhmyuiI18n();
  const texts = messages.tagInput;
  // The texts of the list are the ones of Combobox.
  const listTexts = messages.combobox;
  const generatedId = `ohmyui-tag-input-${useId()}`;
  const id = tagInputId || generatedId;
  const labelId = `${id}-label`;
  const listboxId = `${id}-listbox`;
  const hintId = `${id}-hint`;
  const countId = `${id}-count`;
  const root = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const inputRef = useMemo(() => mergeRefs(input, ref), [ref]);

  const [tags, setOwnTags] = useFieldValue(value, defaultValue);
  const [text, setText] = useState('');
  useFormReset(input, () => {
    setOwnTags(defaultValue);
    setText('');
  });

  const [isOpen, setOpen] = useState(false);
  if (isOpen && disabled) setOpen(false);
  const [focused, setFocused] = useState(false);
  const hasList = suggestions !== null;
  const shown = useMemo(
    () => suggestTags(suggestions, tags, text),
    [suggestions, tags, text],
  );
  /**
   * Whether the list shows: with free text, no matching suggestion and nothing
   * loading leave it closed, since the text is added as it is.
   */
  const listVisible =
    hasList &&
    isOpen &&
    (shown.length > 0 || loading || (!allowCustom && text.trim() !== ''));

  /**
   * Index of the suggestion highlighted by the user, or null for the first one
   * that matches the typed text.
   */
  const [highlighted, setHighlighted] = useState<number | null>(null);
  let activeIndex = -1;
  if (highlighted !== null) {
    activeIndex = highlighted < shown.length ? highlighted : -1;
  } else if (text.trim()) {
    activeIndex = firstEnabled(shown);
  }

  const callbacks = useLatest({ onSearchChange });
  const searchTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(searchTimer.current), []);

  /** Moves the focus to the field. */
  function focusField(): void {
    input.current?.focus({ preventScroll: true });
  }

  /** Moves the focus to the remove button of a tag, or to the field for -1. */
  function focusTag(index: number): void {
    const buttons = root.current?.querySelectorAll<HTMLElement>(
      '.ohmyui-tag-input__remove',
    );
    if (index < 0) focusField();
    else buttons?.[index]?.focus();
  }

  /** Tag that takes the focus once a removed one is gone, or null. */
  const nextFocus = useRef<number | null>(null);
  useLayoutEffect(() => {
    if (nextFocus.current === null) return;
    focusTag(nextFocus.current);
    nextFocus.current = null;
  });

  /** Last change that screen readers hear: a tag added or removed. */
  const [announcement, setAnnouncement] = useState('');
  /**
   * Announces a change to screen readers. The same text twice in a row ends
   * with a no-break space, so that it is read again.
   */
  function announce(change: string): void {
    setAnnouncement((previous) =>
      change === previous ? change + REPEAT_MARK : change,
    );
  }

  /** Sets the tags and passes them to the application. */
  function commit(next: string[]): void {
    setOwnTags(next);
    onValueChange?.(next);
  }

  /**
   * Adds the texts that can be tags, and announces them and the reason why the
   * last refused one is not there.
   *
   * @returns Whether a tag was added.
   */
  function add(candidates: readonly string[]): boolean {
    if (disabled) return false;
    const rules = { suggestions, allowCustom, allowDuplicates, maxTags };
    const added: string[] = [];
    let refused = '';
    for (const candidate of candidates) {
      const { tag, refusal } = checkTag(candidate, [...tags, ...added], rules);
      if (!refusal) added.push(tag);
      else if (refusal === 'limit') {
        refused = interpolate(texts.limit, { max: maxTags });
      } else if (refusal === 'duplicate') {
        refused = interpolate(texts.duplicate, { tag });
      }
    }
    const changes = [];
    if (added.length > 0) {
      commit([...tags, ...added]);
      added.forEach((tag) => onAdded?.(tag));
      changes.push(interpolate(texts.added, { tag: added.join(', ') }));
    }
    if (refused) changes.push(refused);
    if (changes.length > 0) announce(changes.join('. '));
    return added.length > 0;
  }

  /** Adds the typed text as a tag and closes the list. */
  function addText(): void {
    if (add([text])) setText('');
    setOpen(false);
  }

  /** Removes the tag at an index. */
  function remove(index: number): void {
    const tag = tags[index];
    if (tag === undefined || disabled) return;
    commit(tags.filter((_, position) => position !== index));
    onRemoved?.(tag);
    announce(interpolate(texts.removed, { tag }));
  }

  /**
   * Removes a tag and moves the focus to the tag before or after it, to the
   * tag on the other side when there is none, or to the field when no tag is
   * left.
   */
  function removeAndMove(index: number, side: 'before' | 'after'): void {
    remove(index);
    // Once the tag is gone, the tag after it takes its index.
    const before = index - 1;
    const after = index < tags.length - 1 ? index : -1;
    const preferred = side === 'before' ? before : after;
    const other = side === 'before' ? after : before;
    nextFocus.current = preferred >= 0 ? preferred : other;
  }

  /** Removes all the tags and focuses the field. */
  function clear(): void {
    commit([]);
    tags.forEach((tag) => onRemoved?.(tag));
    announce(interpolate(texts.removed, { tag: tags.join(', ') }));
    focusField();
  }

  /** Adds a shown suggestion as a tag. */
  function choose(index: number): void {
    const item = shown[index];
    if (!item) return;
    if (add([item.label])) setText('');
    setOpen(false);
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

  /** Keeps the typed text and opens the list of suggestions. */
  function handleInput(next: string): void {
    setText(next);
    setAnnouncement('');
    setHighlighted(null);
    search(next);
    setOpen(hasList && next.trim() !== '');
  }

  /** Splits a pasted list into tags. */
  function handlePaste(event: ClipboardEvent<HTMLInputElement>): void {
    const parts = splitTags(event.clipboardData.getData('text'), separators);
    if (!parts) return;
    event.preventDefault();
    // The first part continues the text already typed.
    add([text + parts[0], ...parts.slice(1)]);
    setText('');
    setOpen(false);
  }

  /** Keys of the field: add, remove, move to the tags and the list. */
  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>): void {
    if (separators.includes(event.key)) {
      event.preventDefault();
      addText();
      return;
    }
    const { selectionStart, selectionEnd } = event.currentTarget;
    switch (event.key) {
      case 'Enter':
        if (listVisible && activeIndex >= 0) {
          event.preventDefault();
          choose(activeIndex);
        } else if (text.trim()) {
          event.preventDefault();
          addText();
        }
        return;
      case 'Backspace':
        if (text === '' && tags.length > 0) {
          event.preventDefault();
          remove(tags.length - 1);
        }
        return;
      case 'ArrowLeft':
        if (selectionStart === 0 && selectionEnd === 0 && tags.length > 0) {
          event.preventDefault();
          setOpen(false);
          focusTag(tags.length - 1);
        }
        return;
      case 'ArrowDown':
      case 'ArrowUp': {
        if (!hasList) return;
        event.preventDefault();
        const down = event.key === 'ArrowDown';
        if (listVisible) {
          setHighlighted(stepEnabled(shown, activeIndex, down ? 1 : -1));
        } else {
          setOpen(true);
          setHighlighted(down ? firstEnabled(shown) : lastEnabled(shown));
        }
        return;
      }
      case 'Escape':
        if (!listVisible && !text) return;
        // Also a list with nothing to show closes, or it would come back with
        // all the suggestions once the text is gone.
        setOpen(false);
        if (!listVisible) setText('');
        event.preventDefault();
        event.stopPropagation();
        return;
    }
  }

  /**
   * Keys of the remove button of a tag: move between the tags, remove one, go
   * back to the field.
   */
  function handleTagKeyDown(
    event: KeyboardEvent<HTMLButtonElement>,
    index: number,
  ): void {
    const last = tags.length - 1;
    switch (event.key) {
      case 'ArrowLeft':
        if (index > 0) focusTag(index - 1);
        break;
      case 'ArrowRight':
        focusTag(index < last ? index + 1 : -1);
        break;
      case 'Home':
        focusTag(0);
        break;
      case 'End':
        focusTag(last);
        break;
      case 'Backspace':
        removeAndMove(index, 'before');
        break;
      case 'Delete':
        removeAndMove(index, 'after');
        break;
      case 'Escape':
        focusField();
        break;
      default:
        return;
    }
    event.preventDefault();
    event.stopPropagation();
  }

  /**
   * Removes a tag with its button. A click focuses the field; Enter or Space
   * moves to the next tag, or to the field after the last one.
   */
  function handleRemoveClick(
    event: MouseEvent<HTMLButtonElement>,
    index: number,
  ): void {
    if (event.detail === 0) {
      removeAndMove(index, 'after');
      return;
    }
    remove(index);
    focusField();
  }

  /**
   * Focuses the field on a click on the label or in the empty part of the
   * field.
   */
  function handleClick(event: MouseEvent<HTMLElement>): void {
    const target = event.target;
    if (!(target instanceof Element)) return;
    if (target.closest('.ohmyui-tag-input__label')) {
      // A label click would click the text field: only focus it.
      event.preventDefault();
      focusField();
    } else if (
      target.closest('.ohmyui-tag-input__field') &&
      !target.closest('button, input')
    ) {
      focusField();
    }
  }

  /** Adds the typed text with `addOnBlur` and closes the list. */
  function leave(): void {
    if (addOnBlur && text.trim()) addText();
    setOpen(false);
  }

  useOutsideClick(root, isOpen || text !== '', leave);

  /** Adds the typed text and closes the list when the focus leaves. */
  function handleBlur(event: FocusEvent<HTMLElement>): void {
    const next = event.relatedTarget;
    if (next && root.current?.contains(next)) return;
    setFocused(false);
    // The focus goes nowhere when the window loses it: keep everything.
    if (next) leave();
  }

  let status: OhmyuiTagInputStatus = 'default';
  if (errorMessage) status = 'error';
  else if (successMessage) status = 'success';
  const isEmpty = tags.length === 0;
  const isFull = maxTags > 0 && tags.length >= maxTags;
  const showClear = clearable && !disabled && !isEmpty;
  const showStatusIcon = status !== 'default' && !showClear;
  const fieldLabel = label ? undefined : ariaLabel || placeholder || undefined;

  /**
   * Text that screen readers hear: the last tag added or removed, or the
   * number of suggestions while the user types.
   */
  let statusText = announcement;
  if (!announcement && listVisible && text.trim()) {
    if (loading) statusText = listTexts.loading;
    else if (shown.length === 0) statusText = listTexts.noResults;
    else statusText = interpolate(listTexts.results, { count: shown.length });
  }

  const classes = classNames({
    'ohmyui-tag-input': true,
    [`ohmyui-tag-input--${size}`]: true,
    [`ohmyui-tag-input--${variant}`]: true,
    [`ohmyui-tag-input--${appearance}`]: true,
    'ohmyui-tag-input--empty': isEmpty,
    'ohmyui-tag-input--focused': focused,
    'ohmyui-tag-input--invalid': status === 'error',
    'ohmyui-tag-input--valid': status === 'success',
    'ohmyui-tag-input--disabled': disabled,
  });
  // The icons at the end of the field keep their room.
  const style = {
    '--ohmyui-tag-input-icons':
      (showClear || showStatusIcon ? 1 : 0) + (loading ? 1 : 0),
  } as CSSProperties;

  let message: ReactNode = null;
  if (errorMessage) {
    message = (
      <span
        className="ohmyui-tag-input__hint ohmyui-tag-input__hint--error"
        role="alert"
        id={hintId}
      >
        {errorMessage}
      </span>
    );
  } else if (successMessage) {
    message = (
      <span
        className="ohmyui-tag-input__hint ohmyui-tag-input__hint--success"
        id={hintId}
      >
        {successMessage}
      </span>
    );
  } else if (hint) {
    message = (
      <span className="ohmyui-tag-input__hint" id={hintId}>
        {hint}
      </span>
    );
  }
  const describedBy = [message ? hintId : '', maxTags > 0 ? countId : '']
    .filter(Boolean)
    .join(' ');

  return createElement(
    'ohmyui-tag-input',
    {
      onClick: handleClick,
      onFocus: () => setFocused(true),
      onBlur: handleBlur,
    },
    <div ref={root} className={classes} style={style}>
      {label ? (
        <label
          className={classNames({
            'ohmyui-tag-input__label': true,
            'ohmyui-tag-input__label--required': required,
          })}
          id={labelId}
          htmlFor={id}
        >
          {label}
        </label>
      ) : null}
      <div ref={field} className="ohmyui-tag-input__field">
        <ul className="ohmyui-tag-input__tags">
          {tags.map((tag, index) => (
            <li key={index} className="ohmyui-tag-input__tag">
              <span className="ohmyui-tag-input__tag-text">{tag}</span>
              {disabled ? null : (
                <button
                  className="ohmyui-tag-input__remove"
                  type="button"
                  tabIndex={-1}
                  aria-label={interpolate(texts.remove, { tag })}
                  onClick={(event) => handleRemoveClick(event, index)}
                  onKeyDown={(event) => handleTagKeyDown(event, index)}
                >
                  <X aria-hidden="true" />
                </button>
              )}
            </li>
          ))}
        </ul>
        <input
          ref={inputRef}
          className="ohmyui-tag-input__input"
          type="text"
          role={hasList ? 'combobox' : undefined}
          autoComplete="off"
          spellCheck={false}
          id={id}
          value={text}
          placeholder={isEmpty ? placeholder : ''}
          disabled={disabled}
          aria-autocomplete={hasList ? 'list' : undefined}
          aria-expanded={hasList ? listVisible : undefined}
          aria-controls={listVisible ? listboxId : undefined}
          aria-activedescendant={
            listVisible && activeIndex >= 0
              ? `${listboxId}-option-${activeIndex}`
              : undefined
          }
          aria-label={fieldLabel}
          aria-required={required || undefined}
          aria-invalid={status === 'error' ? 'true' : undefined}
          aria-describedby={describedBy || undefined}
          aria-busy={loading || undefined}
          onChange={(event) => handleInput(event.target.value)}
          onKeyDown={handleKeyDown}
          onPaste={handlePaste}
        />
        <span className="ohmyui-tag-input__icons">
          <span className="ohmyui-tag-input__slot">
            {showClear ? (
              <button
                className="ohmyui-tag-input__clear"
                type="button"
                aria-label={texts.clear}
                onClick={clear}
              >
                <X aria-hidden="true" />
              </button>
            ) : null}
            {showStatusIcon ? (
              <span
                className="ohmyui-tag-input__icon ohmyui-tag-input__status"
                aria-hidden="true"
              >
                {status === 'error' ? (
                  <CircleExclamationPoint />
                ) : (
                  <CircleCheck />
                )}
              </span>
            ) : null}
          </span>
          {loading ? (
            <span
              className="ohmyui-tag-input__icon ohmyui-tag-input__spinner"
              aria-hidden="true"
            >
              <LoaderCircle />
            </span>
          ) : null}
        </span>
      </div>
      {name && !disabled
        ? tags.map((tag, index) => (
            <input key={index} type="hidden" name={name} value={tag} />
          ))
        : null}
      {required && !disabled && isEmpty ? (
        // While there are no tags, an empty native select stops the form with
        // the message of the browser.
        <select
          className="ohmyui-tag-input__hidden"
          required
          tabIndex={-1}
          aria-hidden="true"
          onFocus={focusField}
        >
          <option value="" />
        </select>
      ) : null}
      {hasList ? (
        <ListboxPanel
          open={listVisible}
          anchor={field}
          items={shown}
          listboxId={listboxId}
          activeIndex={activeIndex}
          query={text}
          labelledBy={label ? labelId : undefined}
          ariaLabel={fieldLabel}
          loading={loading}
          loadingText={listTexts.loading}
          emptyText={listTexts.noResults}
          maxHeight={maxHeight}
          onChoose={choose}
          onActivate={setHighlighted}
        />
      ) : null}
      <span className="ohmyui-tag-input__hidden" role="status">
        {statusText}
      </span>
      {message || maxTags > 0 ? (
        <div className="ohmyui-tag-input__footer">
          {message}
          <span
            className={classNames({
              'ohmyui-tag-input__count': true,
              'ohmyui-tag-input__count--full': isFull,
            })}
            id={maxTags > 0 ? countId : undefined}
          >
            {maxTags > 0 ? (
              <>
                <span aria-hidden="true">
                  {tags.length}/{maxTags}
                </span>
                <span className="ohmyui-tag-input__hidden">
                  {interpolate(texts.count, {
                    count: tags.length,
                    max: maxTags,
                  })}
                </span>
              </>
            ) : null}
          </span>
        </div>
      ) : null}
    </div>,
  );
}
