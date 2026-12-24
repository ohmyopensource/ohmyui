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
 * @file date-picker.tsx
 * @description DatePicker (`ohmyui-date-picker`): a text field for a date, or
 * a range of dates, with a button that opens a calendar in a dialog below the
 * field. The date can also be typed in the format of the current language. It
 * has a label, messages and a clear button, in seven colors, three appearances
 * and five sizes, controlled or keeping its own value. It renders the same
 * HTML as DatePickerComponent of the Angular library.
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
import {
  Calendar as CalendarIcon,
  CircleCheck,
  CircleExclamationPoint,
  X,
} from 'lucide-react';
import {
  calendarSelection,
  dateButtonName,
  dateFormatText,
  firstTypedDate,
  formatDates,
  parseDates,
  placeOverlay,
  type CalendarDate,
  type CalendarRange,
  type CalendarValue,
  type CalendarWeekday,
} from '@ohmyopensource/ohmyui-core-js';
import {
  CalendarPanel,
  focusCalendar,
  type CalendarSize,
} from '../calendar/calendar-panel.js';
import { DateFields } from '../calendar/date-fields.js';
import { useFieldValue, useFormReset } from '../field/field.js';
import { useOhmyuiI18n } from '../i18n/i18n.js';
import { classNames } from '../utils/class-names.js';
import { useLatest } from '../utils/latest.js';
import { mergeRefs } from '../utils/merge-refs.js';
import { useOutsideClick } from '../utils/outside-click.js';
import { moveOverlay, useTopLayer, viewportSize } from '../utils/top-layer.js';

/**
 * Value of a date picker: a day as `YYYY-MM-DD`, `{ start, end }` with
 * `range`, or null.
 */
export type DatePickerValue = CalendarValue;
/** Color of the focused field and of the chosen days. */
export type DatePickerVariant =
  | 'primary'
  | 'secondary'
  | 'tertiary'
  | 'success'
  | 'warning'
  | 'error'
  | 'info';
/** Look of the field: a border, a filled background, or neither until hover. */
export type DatePickerAppearance = 'outline' | 'filled' | 'ghost';
/** Size of a date picker. */
export type DatePickerSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';
/** Validation state of a date picker, set by its messages. */
export type DatePickerStatus = 'default' | 'success' | 'error';

/** Props of every date picker. */
interface DatePickerBaseProps {
  /** Earliest day that can be chosen, as `YYYY-MM-DD`. */
  min?: CalendarDate | null;
  /** Latest day that can be chosen, as `YYYY-MM-DD`. */
  max?: CalendarDate | null;
  /** Function that tells which days cannot be chosen, such as holidays. */
  isDateDisabled?: ((date: CalendarDate) => boolean) | null;
  /**
   * Day on which the weeks of the calendar start, from 0 for Sunday; the day
   * of the current language when left out.
   */
  firstDayOfWeek?: CalendarWeekday | null;
  /** Whether the calendar shows the week numbers. */
  showWeekNumbers?: boolean;
  /** Month that the calendar shows when no day is chosen. */
  defaultMonth?: CalendarDate | null;
  /** Label above the field. */
  label?: string;
  /** Accessible name of the field when it has no label. */
  ariaLabel?: string;
  /** Text of the empty field; the date format of the language by default. */
  placeholder?: string;
  /** Help text below the field. */
  hint?: string;
  /** Error message below the field; it sets the error state. */
  errorMessage?: string;
  /** Success message below the field; it sets the success state. */
  successMessage?: string;
  /** Color of the focused field and of the chosen days. */
  variant?: DatePickerVariant;
  /** Look of the field. */
  appearance?: DatePickerAppearance;
  /** Size of the field and of the calendar. */
  size?: DatePickerSize;
  /** Whether a button clears the value and the text. */
  clearable?: boolean;
  /** Whether the date picker is disabled. */
  disabled?: boolean;
  /** Whether a value is required; it adds a mark to the label. */
  required?: boolean;
  /** Id of the native input. When empty, an id unique on the page is used. */
  inputId?: string;
  /**
   * Key of the chosen day in the form data, as `YYYY-MM-DD` in every language;
   * with `range`, the days are sent as `<name>-start` and `<name>-end`.
   * Nothing is sent without a value.
   */
  name?: string;
  /** Called when the clear button clears the value. */
  onCleared?: () => void;
  /** Called when the calendar opens. */
  onOpened?: () => void;
  /** Called when the calendar closes. */
  onClosed?: () => void;
  /** Native input. */
  ref?: Ref<HTMLInputElement>;
}

/** Value and callback of a date picker of one day. */
interface DatePickerSingleProps {
  /** Whether the date picker chooses a range of days. */
  range?: false;
  /**
   * Chosen day as `YYYY-MM-DD`, or `null` when none is chosen, set by the
   * application together with `onValueChange`. Leave it out to let the date
   * picker keep its value.
   */
  value?: CalendarDate | null;
  /**
   * Day chosen at the start when `value` is left out. The reset of the form
   * brings the date picker back to it.
   */
  defaultValue?: CalendarDate | null;
  /** Called with the day when the user changes it, or `null`. */
  onValueChange?: (value: CalendarDate | null) => void;
}

/** Value and callback of a date picker with `range`. */
interface DatePickerRangeProps {
  /** Whether the date picker chooses a range of days. */
  range: true;
  /**
   * Chosen range as `{ start, end }`, or `null` when none is chosen, set by
   * the application together with `onValueChange`. Leave it out to let the
   * date picker keep its value.
   */
  value?: CalendarRange | null;
  /**
   * Range chosen at the start when `value` is left out. The reset of the form
   * brings the date picker back to it.
   */
  defaultValue?: CalendarRange | null;
  /**
   * Called with the whole range when the user changes it, or `null`; a range
   * without its last day is not passed.
   */
  onValueChange?: (value: CalendarRange | null) => void;
}

/** Props of DatePicker. With `range` the value is `{ start, end }`. */
export type DatePickerProps = DatePickerBaseProps &
  (DatePickerSingleProps | DatePickerRangeProps);

/** Space in pixels between the field and the dialog. */
const OFFSET = 4;
/** Minimum distance in pixels between the dialog and the viewport edges. */
const MARGIN = 8;

/** Size of the calendar for each size of the field. */
const CALENDAR_SIZES: Record<DatePickerSize, CalendarSize> = {
  xs: 'sm',
  sm: 'sm',
  md: 'md',
  lg: 'md',
  xl: 'lg',
};

/**
 * Text field for a date with a button that opens a calendar in a dialog, as in
 * the date picker dialog of WAI-ARIA. The date can be typed in the format of
 * the current language (`mm/dd/yyyy` in English, `dd/mm/yyyy` in Italian);
 * Enter or leaving the field reads it, and a text that is not a date that can
 * be chosen gives way to the chosen date. The button, or Alt + Arrow Down in
 * the field, opens the dialog with the focus on the chosen day or today;
 * choosing a day closes it, and Escape closes it, with the focus back where it
 * was. With `range` the dialog closes after the last day. An empty date picker
 * is `null`. It fills the width of its container.
 */
export function DatePicker(props: DatePickerProps) {
  const {
    range = false,
    min = null,
    max = null,
    isDateDisabled = null,
    firstDayOfWeek,
    showWeekNumbers,
    defaultMonth,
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
    name = '',
    value,
    defaultValue = null,
    onCleared,
    onOpened,
    onClosed,
    ref,
  } = props;
  const { locale, messages } = useOhmyuiI18n();
  const texts = messages.datePicker;
  const generatedId = `ohmyui-date-picker-${useId()}`;
  const id = inputId || generatedId;
  const labelId = `${id}-label`;
  const panelId = `${id}-dialog`;
  const formatId = `${id}-format`;
  const hintId = `${id}-hint`;
  const root = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const inputRef = useMemo(() => mergeRefs(input, ref), [ref]);

  const [current, setOwnValue] = useFieldValue<CalendarValue>(
    value,
    defaultValue,
  );
  const selection = calendarSelection(current, range);
  /** Text typed by the user, or null while the field shows the value. */
  const [draft, setDraft] = useState<string | null>(null);
  /** Range whose last day is not chosen yet, or null. */
  const [pending, setPending] = useState<CalendarValue>(null);
  const valueKey = JSON.stringify(selection);
  const [lastKey, setLastKey] = useState(valueKey);
  if (valueKey !== lastKey) {
    // A new value takes the place of the typed text and of a pending range.
    setLastKey(valueKey);
    setDraft(null);
    setPending(null);
  }
  useFormReset(input, () => {
    setOwnValue(defaultValue);
    setDraft(null);
  });

  const formatted = formatDates(current, range, locale);
  const text = draft ?? formatted;
  const [isOpen, setOpen] = useState(false);
  if (isOpen && disabled) {
    setOpen(false);
    setPending(null);
  }
  const [focused, setFocused] = useState(false);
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
  const callbacks = useLatest({ onOpened, onClosed });
  useLayoutEffect(() => {
    if (isOpen === wasOpen.current) return;
    wasOpen.current = isOpen;
    if (!isOpen) {
      callbacks.current.onClosed?.();
      return;
    }
    focusCalendar(panel.current);
    callbacks.current.onOpened?.();
  }, [isOpen, callbacks]);

  /** Moves the focus to the field. */
  function focusField(): void {
    input.current?.focus({ preventScroll: true });
  }

  /** Sets the value and passes it to the application when it changes. */
  function change(next: CalendarValue): void {
    if (JSON.stringify(calendarSelection(next, range)) === valueKey) return;
    setOwnValue(next);
    if (props.range) {
      if (typeof next !== 'string') props.onValueChange?.(next);
    } else if (typeof next === 'string' || next === null) {
      props.onValueChange?.(next);
    }
  }

  /**
   * Turns the typed text into the value: an empty text clears it, a date that
   * can be chosen becomes the value, and any other text gives way to the
   * chosen date.
   */
  function commitText(): void {
    if (draft === null) return;
    setDraft(null);
    if (!draft.trim()) {
      change(null);
      return;
    }
    const typed = parseDates(draft, range, locale, {
      min,
      max,
      isDateDisabled,
    });
    if (typed) change(typed);
  }

  /**
   * Opens the dialog; the focus goes to the chosen day, or else to today. A
   * typed date is read first.
   */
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

  /**
   * Closes the dialog. A range whose last day is not chosen is dropped.
   *
   * @param restoreFocus Whether the focus goes back to the element that opened
   * the dialog. It moves before the calendar leaves the page.
   */
  function close(restoreFocus = false): void {
    if (!isOpen) return;
    if (restoreFocus) opener.current?.focus({ preventScroll: true });
    opener.current = null;
    setPending(null);
    setOpen(false);
  }

  /** Reads the typed date and closes the dialog when the user leaves. */
  function leave(): void {
    commitText();
    close();
  }

  useOutsideClick(root, isOpen || draft !== null, leave);

  /** Clears the value and the text and focuses the field. */
  function clear(): void {
    close();
    setDraft(null);
    change(null);
    onCleared?.();
    focusField();
  }

  /**
   * Takes the day or the range chosen in the calendar. A range waits for its
   * last day; then the dialog closes.
   */
  function choose(next: CalendarValue): void {
    if (!calendarSelection(next, range).end) {
      setPending(next);
      return;
    }
    setDraft(null);
    change(next);
    close(true);
  }

  /** Keys of the field: read the typed date, open the dialog, undo. */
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
        if (isOpen) close();
        else if (draft !== null) setDraft(null);
        else return;
        event.preventDefault();
        event.stopPropagation();
        return;
    }
  }

  /** Closes the dialog with Escape from the calendar. */
  function handleKeyDown(event: KeyboardEvent<HTMLElement>): void {
    const target = event.target;
    if (event.key !== 'Escape' || !(target instanceof Node)) return;
    if (!panel.current?.contains(target)) return;
    event.preventDefault();
    event.stopPropagation();
    close(true);
  }

  /**
   * Reads the typed date when the focus leaves the field, and closes the
   * dialog when it leaves the date picker.
   */
  function handleBlur(event: FocusEvent<HTMLElement>): void {
    const next = event.relatedTarget;
    // The focus goes nowhere when the window loses it: keep everything.
    if (next === null) return;
    if (event.target === input.current) commitText();
    if (!root.current?.contains(next)) close();
  }

  let status: DatePickerStatus = 'default';
  if (errorMessage) status = 'error';
  else if (successMessage) status = 'success';
  const showClear = clearable && !disabled && text !== '';
  const showStatusIcon = status !== 'default' && !showClear;
  const chooseText = range ? texts.chooseRange : texts.choose;
  const formatText = dateFormatText(texts.format, range);

  const classes = classNames({
    'ohmyui-date-picker': true,
    [`ohmyui-date-picker--${size}`]: true,
    [`ohmyui-date-picker--${variant}`]: true,
    [`ohmyui-date-picker--${appearance}`]: true,
    'ohmyui-date-picker--open': isOpen,
    'ohmyui-date-picker--focused': focused || isOpen,
    'ohmyui-date-picker--invalid': status === 'error',
    'ohmyui-date-picker--valid': status === 'success',
    'ohmyui-date-picker--disabled': disabled,
    'ohmyui-date-picker--two-icons': showClear || showStatusIcon,
  });

  let message: ReactNode = null;
  if (errorMessage) {
    message = (
      <span
        className="ohmyui-date-picker__hint ohmyui-date-picker__hint--error"
        role="alert"
        id={hintId}
      >
        {errorMessage}
      </span>
    );
  } else if (successMessage) {
    message = (
      <span
        className="ohmyui-date-picker__hint ohmyui-date-picker__hint--success"
        id={hintId}
      >
        {successMessage}
      </span>
    );
  } else if (hint) {
    message = (
      <span className="ohmyui-date-picker__hint" id={hintId}>
        {hint}
      </span>
    );
  }

  return createElement(
    'ohmyui-date-picker',
    { onKeyDown: handleKeyDown, onBlur: handleBlur },
    <div ref={root} className={classes}>
      {label ? (
        <label
          className={classNames({
            'ohmyui-date-picker__label': true,
            'ohmyui-date-picker__label--required': required,
          })}
          id={labelId}
          htmlFor={id}
        >
          {label}
        </label>
      ) : null}
      <div ref={field} className="ohmyui-date-picker__field">
        <input
          ref={inputRef}
          className="ohmyui-date-picker__input"
          type="text"
          autoComplete="off"
          spellCheck={false}
          id={id}
          value={text}
          placeholder={placeholder || formatText}
          disabled={disabled}
          required={required}
          aria-label={label ? undefined : ariaLabel || chooseText}
          aria-invalid={status === 'error' ? 'true' : undefined}
          aria-describedby={message ? `${formatId} ${hintId}` : formatId}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={handleFieldKeyDown}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
        />
        <span className="ohmyui-date-picker__icons">
          {showClear ? (
            <button
              className="ohmyui-date-picker__button"
              type="button"
              aria-label={texts.clear}
              onClick={clear}
            >
              <X aria-hidden="true" />
            </button>
          ) : null}
          {showStatusIcon ? (
            <span
              className="ohmyui-date-picker__icon ohmyui-date-picker__status"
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
            className="ohmyui-date-picker__button ohmyui-date-picker__toggle"
            type="button"
            aria-haspopup="dialog"
            disabled={disabled}
            aria-label={dateButtonName(current, range, texts, locale)}
            aria-expanded={isOpen}
            aria-controls={isOpen ? panelId : undefined}
            onClick={() => (isOpen ? close(true) : open())}
          >
            <CalendarIcon aria-hidden="true" />
          </button>
        </span>
      </div>
      <DateFields
        name={disabled ? '' : name}
        selection={selection}
        range={range}
      />
      <span className="ohmyui-date-picker__hidden" id={formatId}>
        {formatText}
      </span>
      <div
        ref={panel}
        className="ohmyui-date-picker__panel"
        popover="manual"
        role="dialog"
        tabIndex={-1}
        id={panelId}
        aria-label={chooseText}
      >
        {isOpen ? (
          <CalendarPanel
            value={pending ?? current}
            onValueChange={choose}
            range={range}
            min={min}
            max={max}
            isDateDisabled={isDateDisabled}
            firstDayOfWeek={firstDayOfWeek}
            showWeekNumbers={showWeekNumbers}
            defaultMonth={defaultMonth}
            typedDate={
              draft === null ? null : firstTypedDate(draft, range, locale)
            }
            variant={variant}
            size={CALENDAR_SIZES[size]}
            disabled={disabled}
          />
        ) : null}
      </div>
      {message}
    </div>,
  );
}
