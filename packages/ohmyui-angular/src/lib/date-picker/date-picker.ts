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
 * @file date-picker.ts
 * @description DatePickerComponent (`ohmyui-date-picker`): a text field for a
 * date, or a range of dates, with a button that opens a Calendar in a dialog
 * below the field. The date can also be typed in the format of the current
 * language. It has a label, messages and a clear button, in seven colors,
 * three appearances and five sizes, and it works with Angular forms.
 */

import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  DOCUMENT,
  ElementRef,
  EventEmitter,
  Input,
  OnChanges,
  OnDestroy,
  Output,
  SimpleChanges,
  ViewChild,
  computed,
  forwardRef,
  inject,
  signal,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import {
  LucideCalendar,
  LucideCircleCheck,
  LucideCircleExclamationPoint,
  LucideDynamicIcon,
  LucideIconData,
  LucideX,
} from '@lucide/angular';
import { OhmyuiI18n, interpolate } from '../i18n/i18n';
import { FieldValueDirective } from '../field/field-value';
import type { OhmyuiMessages } from '../i18n/messages';
import { placeOverlay } from '../overlay/position';
import { CalendarComponent } from '../calendar/calendar';
import type {
  CalendarRange,
  CalendarSize,
  CalendarValue,
} from '../calendar/calendar';
import {
  dateLabel,
  formatTyped,
  isValidDate,
  parseTyped,
  type CalendarDate,
  type CalendarWeekday,
} from '../calendar/calendar-date';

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

/** Text between the two days of a range. */
const RANGE_SEPARATOR = ' – ';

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

let nextDatePickerId = 0;

/**
 * Text field for a date with a button that opens a Calendar in a dialog,
 * as in the date picker dialog of WAI-ARIA. The date can be typed in the
 * format of the current language (`mm/dd/yyyy` in English, `dd/mm/yyyy` in
 * Italian); Enter or leaving the field reads it, and a text that is not a
 * date that can be chosen gives way to the chosen date. The button, or
 * Alt + Arrow Down in the field, opens the dialog with the focus on the
 * chosen day or today; choosing a day closes it, and Escape closes it, with
 * the focus back where it was. With `range` the dialog closes after the last
 * day. It works with Angular forms (`ngModel`, `formControl`) and with
 * `[(value)]`; an empty date picker is `null`. It fills the width of its
 * container.
 */
@Component({
  selector: 'ohmyui-date-picker',
  standalone: true,
  imports: [LucideDynamicIcon, CalendarComponent, FieldValueDirective],
  templateUrl: './date-picker.html',
  styleUrl: './date-picker.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => DatePickerComponent),
      multi: true,
    },
  ],
  host: {
    '(focusout)': 'onFocusOut($event)',
    '(document:pointerdown)': 'onDocumentPointerDown($event)',
  },
})
export class DatePickerComponent
  implements ControlValueAccessor, OnChanges, OnDestroy
{
  private readonly i18n = inject(OhmyuiI18n);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly host: ElementRef<HTMLElement> = inject(ElementRef);
  private readonly document = inject(DOCUMENT);

  /** Icon of the button that opens the calendar. */
  readonly calendarIcon: LucideIconData = LucideCalendar.icon;
  /** Icon of the clear button. */
  readonly clearIcon: LucideIconData = LucideX.icon;
  /** Icon of the error state. */
  readonly errorIcon: LucideIconData = LucideCircleExclamationPoint.icon;
  /** Icon of the success state. */
  readonly successIcon: LucideIconData = LucideCircleCheck.icon;

  /**
   * Chosen day as `YYYY-MM-DD`, or `{ start, end }` with `range`; null when
   * nothing is chosen.
   */
  @Input()
  set value(value: DatePickerValue | undefined) {
    this.current.set(value ?? null);
  }
  get value(): DatePickerValue {
    return this.current();
  }

  /** Whether the date picker chooses a range of days. */
  @Input()
  set range(range: boolean) {
    this.isRange.set(range);
  }
  get range(): boolean {
    return this.isRange();
  }

  /** Earliest day that can be chosen. */
  @Input() min: CalendarDate | null = null;
  /** Latest day that can be chosen. */
  @Input() max: CalendarDate | null = null;
  /** Function that tells which days cannot be chosen, such as holidays. */
  @Input() isDateDisabled: ((date: CalendarDate) => boolean) | null = null;
  /**
   * Day on which the weeks of the calendar start, from 0 for Sunday; null
   * for the day of the current language.
   */
  @Input() firstDayOfWeek: CalendarWeekday | null = null;
  /** Whether the calendar shows the week numbers. */
  @Input() showWeekNumbers = false;
  /** Month that the calendar shows when no day is chosen. */
  @Input() defaultMonth: CalendarDate | null = null;
  /** Label above the field. */
  @Input() label = '';
  /** Accessible name of the field when it has no label. */
  @Input() ariaLabel = '';
  /** Text of the empty field; the date format of the language by default. */
  @Input() placeholder = '';
  /** Help text below the field. */
  @Input() hint = '';
  /** Error message below the field; it sets the error state. */
  @Input() errorMessage = '';
  /** Success message below the field; it sets the success state. */
  @Input() successMessage = '';
  /** Color of the focused field and of the chosen days. */
  @Input() variant: DatePickerVariant = 'primary';
  /** Look of the field. */
  @Input() appearance: DatePickerAppearance = 'outline';
  /** Size of the field and of the calendar. */
  @Input() size: DatePickerSize = 'md';
  /** Whether a button clears the value and the text. */
  @Input() clearable = false;
  /** Whether the date picker is disabled. */
  @Input() disabled = false;
  /** Whether a value is required; it adds a mark to the label. */
  @Input() required = false;
  /** Id of the field, for the label and the messages. */
  @Input() inputId = `ohmyui-date-picker-${++nextDatePickerId}`;

  /** Emits the value when the user changes it. */
  @Output() valueChange = new EventEmitter<DatePickerValue>();
  /** Emits when the clear button clears the value. */
  @Output() cleared = new EventEmitter<void>();
  /** Emits when the dialog opens. */
  @Output() opened = new EventEmitter<void>();
  /** Emits when the dialog closes. */
  @Output() closed = new EventEmitter<void>();

  @ViewChild('input', { static: true })
  private input?: ElementRef<HTMLInputElement>;
  @ViewChild('field', { static: true })
  private field?: ElementRef<HTMLElement>;
  @ViewChild('panel', { static: true })
  private panel?: ElementRef<HTMLElement>;
  @ViewChild('toggleButton', { static: true })
  private toggleButton?: ElementRef<HTMLButtonElement>;
  @ViewChild(CalendarComponent, { static: true })
  private calendar?: CalendarComponent;

  /** Whether the dialog is open. */
  readonly isOpen = signal(false);
  /** Whether the field has the focus. */
  readonly isFocused = signal(false);
  /** Whether the user typed since the field showed the chosen date. */
  readonly typed = signal(false);
  /** Typed text, while `typed` is true. */
  readonly draft = signal('');
  /**
   * Value that the calendar shows: the value, or a range whose last day is
   * not chosen yet.
   */
  readonly calendarValue = signal<DatePickerValue>(null);

  private readonly current = signal<DatePickerValue>(null);
  private readonly isRange = signal(false);
  private opener: HTMLElement | null = null;
  private frame = 0;
  private listening = false;

  private readonly onViewportChange = (): void => {
    const view = this.document.defaultView;
    if (!view || this.frame) return;
    this.frame = view.requestAnimationFrame(() => {
      this.frame = 0;
      this.reposition();
    });
  };

  // Placeholders required by ControlValueAccessor: Angular replaces them
  // through registerOnChange and registerOnTouched before they are called.
  // eslint-disable-next-line @typescript-eslint/no-empty-function
  private onChange: (value: DatePickerValue) => void = () => {};
  // eslint-disable-next-line @typescript-eslint/no-empty-function
  private onTouched: () => void = () => {};

  /** The value as text in the format of the current language. */
  readonly formatted = computed(() => {
    const locale = this.i18n.locale();
    const value = this.current();
    if (!this.isRange()) {
      return typeof value === 'string' && isValidDate(value)
        ? formatTyped(value, locale)
        : '';
    }
    const { start, end } = this.rangeOf(value);
    if (!start) return '';
    const first = formatTyped(start, locale);
    return end
      ? `${first}${RANGE_SEPARATOR}${formatTyped(end, locale)}`
      : first;
  });

  /** Text of the field: the typed text, or the chosen date. */
  readonly text = computed(() =>
    this.typed() ? this.draft() : this.formatted(),
  );

  /** Texts in the current language. */
  get texts(): OhmyuiMessages['datePicker'] {
    return this.i18n.messages().datePicker;
  }

  /**
   * Validation state: `error` with an error message, otherwise `success` with
   * a success message.
   */
  get status(): DatePickerStatus {
    if (this.errorMessage) return 'error';
    if (this.successMessage) return 'success';
    return 'default';
  }

  /** Whether a date is chosen. */
  get hasValue(): boolean {
    return this.formatted() !== '';
  }

  /** Name of the dialog and of the button that opens it. */
  get chooseText(): string {
    return this.isRange() ? this.texts.chooseRange : this.texts.choose;
  }

  /**
   * Label of the button that opens the dialog, with the chosen date, so
   * that screen readers hear it when the focus comes back to the button.
   */
  get toggleLabel(): string {
    const locale = this.i18n.locale();
    const value = this.current();
    if (this.isRange()) {
      const { start, end } = this.rangeOf(value);
      return start && end
        ? interpolate(this.texts.changeRange, {
            start: dateLabel(start, locale),
            end: dateLabel(end, locale),
          })
        : this.texts.chooseRange;
    }
    return typeof value === 'string' && isValidDate(value)
      ? interpolate(this.texts.change, { date: dateLabel(value, locale) })
      : this.texts.choose;
  }

  /** Date format of the current language, for one day or a range. */
  get formatText(): string {
    const format = this.texts.format;
    return this.isRange() ? `${format}${RANGE_SEPARATOR}${format}` : format;
  }

  /** Text of the empty field. */
  get placeholderText(): string {
    return this.placeholder || this.formatText;
  }

  /** Accessible name of the field when it has no label, otherwise null. */
  get fieldLabel(): string | null {
    return this.label ? null : this.ariaLabel || this.chooseText;
  }

  /** Whether the clear button is shown. */
  get showClear(): boolean {
    return (
      this.clearable && !this.disabled && (this.hasValue || this.text() !== '')
    );
  }

  /** Whether the icon of the validation state is shown. */
  get showStatusIcon(): boolean {
    return this.status !== 'default' && !this.showClear;
  }

  /** Size of the calendar in the dialog. */
  get calendarSize(): CalendarSize {
    return CALENDAR_SIZES[this.size] ?? 'md';
  }

  /** Id of the label. */
  get labelId(): string {
    return `${this.inputId}-label`;
  }

  /** Id of the dialog. */
  get panelId(): string {
    return `${this.inputId}-dialog`;
  }

  /** Id of the date format, for screen readers. */
  get formatId(): string {
    return `${this.inputId}-format`;
  }

  /** Id of the message below the field. */
  get hintId(): string {
    return `${this.inputId}-hint`;
  }

  /** Ids of the date format and of the message below the field. */
  get describedById(): string {
    return this.hint || this.errorMessage || this.successMessage
      ? `${this.formatId} ${this.hintId}`
      : this.formatId;
  }

  /** Classes of the root element. */
  get classes(): Record<string, boolean> {
    return {
      [`ohmyui-date-picker--${this.size}`]: true,
      [`ohmyui-date-picker--${this.variant}`]: true,
      [`ohmyui-date-picker--${this.appearance}`]: true,
      'ohmyui-date-picker--open': this.isOpen(),
      'ohmyui-date-picker--focused': this.isFocused() || this.isOpen(),
      'ohmyui-date-picker--invalid': this.status === 'error',
      'ohmyui-date-picker--valid': this.status === 'success',
      'ohmyui-date-picker--disabled': this.disabled,
      'ohmyui-date-picker--two-icons': this.showClear || this.showStatusIcon,
    };
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['value'] || changes['range']) {
      this.typed.set(false);
      this.writeText();
      if (this.isOpen()) this.calendarValue.set(this.current());
    }
    if (changes['disabled'] && this.disabled) this.close();
  }

  ngOnDestroy(): void {
    this.listen(false);
  }

  /**
   * Opens the dialog below the field and moves the focus to the calendar:
   * to the chosen day, or else to today. A typed date is read first.
   */
  open(): void {
    const panel = this.panel?.nativeElement;
    if (this.isOpen() || this.disabled || !panel) return;
    this.commitText();
    const active = this.document.activeElement;
    this.opener =
      active instanceof HTMLElement && this.host.nativeElement.contains(active)
        ? active
        : (this.toggleButton?.nativeElement ?? null);
    this.isOpen.set(true);
    this.calendarValue.set(this.current());
    // Give the calendar its value before it shows the month.
    this.cdr.detectChanges();
    panel.showPopover?.();
    this.listen(true);
    this.reposition();
    this.calendar?.showValue();
    this.calendar?.focus();
    this.opened.emit();
  }

  /**
   * Closes the dialog. A range whose last day is not chosen is dropped.
   *
   * @param restoreFocus Whether the focus goes back to the element that
   * opened the dialog: the button or the field.
   */
  close(restoreFocus = false): void {
    if (!this.isOpen()) return;
    this.isOpen.set(false);
    this.listen(false);
    if (restoreFocus) {
      (this.opener ?? this.toggleButton?.nativeElement)?.focus({
        preventScroll: true,
      });
    }
    this.opener = null;
    this.panel?.nativeElement.hidePopover?.();
    this.calendarValue.set(this.current());
    this.cdr.markForCheck();
    this.closed.emit();
  }

  /** Opens the dialog when it is closed and closes it when it is open. */
  toggle(): void {
    if (this.isOpen()) this.close(true);
    else this.open();
  }

  /** Moves the focus to the field. */
  focus(): void {
    this.input?.nativeElement.focus({ preventScroll: true });
  }

  /** Clears the value and the text, emits `cleared` and focuses the field. */
  clear(): void {
    this.close();
    this.typed.set(false);
    this.setValue(null);
    this.writeText();
    this.cleared.emit();
    this.onTouched();
    this.focus();
  }

  /** Moves the dialog below the field, or above it when there is more room. */
  reposition(): void {
    const panel = this.panel?.nativeElement;
    const anchor = this.field?.nativeElement;
    const view = this.document.defaultView;
    if (!panel || !anchor || !view || !this.isOpen()) return;
    const placement = placeOverlay(
      anchor.getBoundingClientRect(),
      // The layout size, as for every overlay: an animation can transform it.
      { width: panel.offsetWidth, height: panel.offsetHeight },
      {
        width: this.document.documentElement.clientWidth || view.innerWidth,
        height: view.innerHeight,
      },
      'bottom',
      'start',
      OFFSET,
      MARGIN,
      view.getComputedStyle(panel).direction === 'rtl',
    );
    panel.style.top = `${placement.top}px`;
    panel.style.left = `${placement.left}px`;
    panel.dataset['side'] = placement.side;
  }

  /**
   * Takes the day or the range chosen in the calendar. A range waits for
   * its last day; then the dialog closes.
   */
  onCalendarChange(value: CalendarValue): void {
    this.calendarValue.set(value);
    if (this.isRange() && !this.rangeOf(value).end) return;
    this.typed.set(false);
    this.setValue(value);
    this.writeText();
    this.close(true);
  }

  /** Keeps the typed text; a typed date moves the open calendar to it. */
  onInput(event: Event): void {
    this.draft.set((event.target as HTMLInputElement).value);
    this.typed.set(true);
    if (!this.isOpen()) return;
    const date = this.typedDate();
    if (date) this.calendar?.goTo(date);
  }

  /** Keys of the field: read the typed date, open the dialog, undo. */
  onKeydown(event: KeyboardEvent): void {
    switch (event.key) {
      case 'Enter':
        if (!this.typed()) return;
        event.preventDefault();
        this.commitText();
        return;
      case 'ArrowDown':
        if (!event.altKey) return;
        event.preventDefault();
        this.open();
        return;
      case 'Escape':
        if (this.isOpen()) {
          this.close();
        } else if (this.typed()) {
          this.typed.set(false);
          this.writeText();
        } else {
          return;
        }
        event.preventDefault();
        event.stopPropagation();
        return;
    }
  }

  /** Closes the dialog with Escape and gives the focus back. */
  onPanelKeydown(event: KeyboardEvent): void {
    if (event.key !== 'Escape') return;
    event.preventDefault();
    event.stopPropagation();
    this.close(true);
  }

  /** Marks the field as focused. */
  onFocus(): void {
    this.isFocused.set(true);
  }

  /**
   * Marks the field as not focused and reads the typed date when the focus
   * moves to another element, such as the buttons of the field.
   */
  onBlur(event: FocusEvent): void {
    this.isFocused.set(false);
    // The focus goes nowhere when the window loses it: keep the text.
    if (event.relatedTarget) this.commitText();
  }

  /** Reads the typed date and closes the dialog when the focus leaves. */
  onFocusOut(event: FocusEvent): void {
    const next = event.relatedTarget;
    if (next instanceof Node && this.host.nativeElement.contains(next)) return;
    this.onTouched();
    // The focus goes nowhere when the window loses it: keep everything.
    if (next === null) return;
    this.commitText();
    this.close();
  }

  /** Reads the typed date and closes the dialog on a press outside. */
  onDocumentPointerDown(event: Event): void {
    if (!this.isOpen() && !this.typed()) return;
    const target = event.target;
    if (target instanceof Node && this.host.nativeElement.contains(target)) {
      return;
    }
    this.commitText();
    this.close();
  }

  /** Implemented as part of ControlValueAccessor. */
  writeValue(value: DatePickerValue): void {
    this.current.set(value ?? null);
    this.typed.set(false);
    this.writeText();
    if (this.isOpen()) this.calendarValue.set(this.current());
    this.cdr.markForCheck();
  }

  /** Implemented as part of ControlValueAccessor. */
  registerOnChange(fn: (value: DatePickerValue) => void): void {
    this.onChange = fn;
  }

  /** Implemented as part of ControlValueAccessor. */
  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  /** Implemented as part of ControlValueAccessor. */
  setDisabledState(disabled: boolean): void {
    this.disabled = disabled;
    if (disabled) this.close();
    this.cdr.markForCheck();
  }

  /**
   * Turns the typed text into the value: an empty text clears it, a date
   * that can be chosen becomes the value, and any other text gives way to
   * the chosen date.
   */
  private commitText(): void {
    if (!this.typed()) return;
    this.typed.set(false);
    const text = this.draft().trim();
    if (!text) this.setValue(null);
    else {
      const value = this.parseText(text);
      if (value) this.setValue(value);
    }
    this.writeText();
    if (this.isOpen()) this.calendarValue.set(this.current());
  }

  /** Value of a typed text, or null when it is not a valid choice. */
  private parseText(text: string): DatePickerValue {
    const locale = this.i18n.locale();
    if (!this.isRange()) {
      const date = parseTyped(text, locale);
      return date && this.isAllowed(date) ? date : null;
    }
    const parts = this.splitRange(text);
    if (parts.length !== 2) return null;
    const [first, second] = parts.map((part) => parseTyped(part, locale));
    if (!first || !second || !this.isAllowed(first) || !this.isAllowed(second))
      return null;
    return first <= second
      ? { start: first, end: second }
      : { start: second, end: first };
  }

  /**
   * Parts of a typed range: around a dash, or around a hyphen with spaces,
   * since a date can use hyphens between its numbers.
   */
  private splitRange(text: string): string[] {
    const dash = RANGE_SEPARATOR.trim();
    const parts = text.includes(dash)
      ? text.split(dash)
      : text.split(/\s+-\s+/);
    return parts.map((part) => part.trim());
  }

  /** First typed date, to show its month in the calendar. */
  private typedDate(): CalendarDate | null {
    if (!this.typed()) return null;
    const text = this.isRange()
      ? this.splitRange(this.draft())[0]
      : this.draft();
    return parseTyped(text, this.i18n.locale());
  }

  /** Whether a day is within the limits and not disabled. */
  private isAllowed(date: CalendarDate): boolean {
    if (isValidDate(this.min) && date < (this.min as CalendarDate)) {
      return false;
    }
    if (isValidDate(this.max) && date > (this.max as CalendarDate)) {
      return false;
    }
    return !this.isDateDisabled?.(date);
  }

  /** First and last day of a range value, each null when missing. */
  private rangeOf(value: DatePickerValue): {
    start: CalendarDate | null;
    end: CalendarDate | null;
  } {
    const range: CalendarRange | null =
      value && typeof value === 'object' ? value : null;
    const start = range && isValidDate(range.start) ? range.start : null;
    const end = start && isValidDate(range?.end) ? (range?.end ?? null) : null;
    return { start, end };
  }

  /** Sets the value and emits it when it changes. */
  private setValue(value: DatePickerValue): void {
    if (JSON.stringify(value) === JSON.stringify(this.current())) return;
    this.current.set(value);
    this.onChange(value);
    this.valueChange.emit(value);
  }

  /**
   * Writes the text in the field at once, so that a key pressed before the
   * next render edits the new text.
   */
  private writeText(): void {
    const field = this.input?.nativeElement;
    const text = this.text();
    if (field && field.value !== text) field.value = text;
  }

  /** Adds or removes the listeners that follow the field while open. */
  private listen(on: boolean): void {
    const view = this.document.defaultView;
    if (!view || on === this.listening) return;
    this.listening = on;
    if (on) {
      view.addEventListener('scroll', this.onViewportChange, true);
      view.addEventListener('resize', this.onViewportChange);
      return;
    }
    view.removeEventListener('scroll', this.onViewportChange, true);
    view.removeEventListener('resize', this.onViewportChange);
    if (this.frame) {
      view.cancelAnimationFrame(this.frame);
      this.frame = 0;
    }
  }
}
