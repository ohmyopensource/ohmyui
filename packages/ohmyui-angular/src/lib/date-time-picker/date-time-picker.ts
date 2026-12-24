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
 * @file date-time-picker.ts
 * @description DateTimePickerComponent (`ohmyui-date-time-picker`): a text
 * field for a day and a time with a button that opens a dialog below the
 * field, with a Calendar and the columns of the time side by side. The day
 * and the time can also be typed. It has a label, messages and a clear
 * button, in seven colors, three appearances and five sizes, and it works
 * with Angular forms.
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
  LucideCalendarClock,
  LucideCircleCheck,
  LucideCircleExclamationPoint,
  LucideDynamicIcon,
  LucideIconData,
  LucideX,
} from '@lucide/angular';
import { OhmyuiI18n, interpolate } from '../i18n/i18n';
import { FieldValueDirective } from '../field/field-value';
import type { OhmyuiMessages } from '@ohmyopensource/ohmyui-core-js';
import {
  DAY_SECONDS,
  clampDate,
  clockSeconds,
  clockText,
  dateLabel,
  formatClock,
  formatTyped,
  hourCycleOf,
  isValidDate,
  lastAligned,
  nearestAllowed,
  nowSeconds,
  parseClock,
  parseTyped,
  placeOverlay,
  todayDate,
  type CalendarDate,
  type CalendarWeekday,
  type ClockOptions,
  type ClockTime,
} from '@ohmyopensource/ohmyui-core-js';
import { CalendarComponent } from '../calendar/calendar';
import type { CalendarSize, CalendarValue } from '../calendar/calendar';
import { TimeColumnsComponent } from '../time-picker/time-columns';
import type { TimeColumnsSize } from '../time-picker/time-columns';
import type { TimePickerHourCycle } from '../time-picker/time-picker';

/**
 * Value of a date time picker: a day and a time of the device as
 * `YYYY-MM-DDTHH:mm`, or `YYYY-MM-DDTHH:mm:ss` with seconds, as the value of
 * an `<input type="datetime-local">`; or null.
 */
export type DateTimePickerValue = string | null;

/** Color of the focused field, of the chosen day and of the chosen time. */
export type DateTimePickerVariant =
  | 'primary'
  | 'secondary'
  | 'tertiary'
  | 'success'
  | 'warning'
  | 'error'
  | 'info';

/** Look of the field: a border, a filled background, or neither until hover. */
export type DateTimePickerAppearance = 'outline' | 'filled' | 'ghost';

/** Size of a date time picker. */
export type DateTimePickerSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

/** Validation state of a date time picker, set by its messages. */
export type DateTimePickerStatus = 'default' | 'success' | 'error';

/** A day and the seconds of a time. */
interface DateTimeParts {
  date: CalendarDate;
  seconds: number;
}

/** Text between the day and the time in the field. */
const SEPARATOR = ', ';

/** Space in pixels between the field and the dialog. */
const OFFSET = 4;

/** Minimum distance in pixels between the dialog and the viewport edges. */
const MARGIN = 8;

/** Size of the calendar and of the columns for each size of the field. */
const PANEL_SIZES: Record<DateTimePickerSize, CalendarSize & TimeColumnsSize> =
  {
    xs: 'sm',
    sm: 'sm',
    md: 'md',
    lg: 'md',
    xl: 'lg',
  };

const VALUE_PATTERN = /^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2}(?::\d{2})?)$/;

let nextDateTimePickerId = 0;

/**
 * Day and time of a value, or null when the text is not a day and a time.
 *
 * @param value The value as `YYYY-MM-DDTHH:mm` or `YYYY-MM-DDTHH:mm:ss`.
 */
function splitValue(value: string | null | undefined): DateTimeParts | null {
  const match = typeof value === 'string' ? VALUE_PATTERN.exec(value) : null;
  if (!match || !isValidDate(match[1])) return null;
  const seconds = clockSeconds(match[2]);
  return seconds === null ? null : { date: match[1], seconds };
}

/**
 * Text field for a day and a time with a button that opens a dialog with a
 * Calendar and, beside it, the columns of the hours, the minutes, the
 * seconds with `showSeconds` and AM or PM. Choosing a day or a time changes
 * the value at once and keeps the dialog open; Enter in the columns or Done
 * closes it, and Escape closes it and gives back the value it had when it
 * opened. A day chosen before a time takes `defaultTime`, or the current
 * time. The day and the time can also be typed in the format of the current
 * language (`12/07/2026, 2:30 PM` in English, `07/12/2026, 14:30` in
 * Italian); a day alone keeps the chosen time. `min` and `max` limit the
 * days and, on their days, the times. The value is a day and a time of the
 * device, without a time zone. It works with Angular forms (`ngModel`,
 * `formControl`) and with `[(value)]`; an empty date time picker is `null`.
 * It fills the width of its container.
 */
@Component({
  selector: 'ohmyui-date-time-picker',
  standalone: true,
  imports: [
    LucideDynamicIcon,
    CalendarComponent,
    TimeColumnsComponent,
    FieldValueDirective,
  ],
  templateUrl: './date-time-picker.html',
  styleUrl: './date-time-picker.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => DateTimePickerComponent),
      multi: true,
    },
  ],
  host: {
    '(focusout)': 'onFocusOut($event)',
    '(document:pointerdown)': 'onDocumentPointerDown($event)',
  },
})
export class DateTimePickerComponent
  implements ControlValueAccessor, OnChanges, OnDestroy
{
  private readonly i18n = inject(OhmyuiI18n);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly host: ElementRef<HTMLElement> = inject(ElementRef);
  private readonly document = inject(DOCUMENT);

  /** Icon of the button that opens the dialog. */
  readonly dialogIcon: LucideIconData = LucideCalendarClock.icon;
  /** Icon of the clear button. */
  readonly clearIcon: LucideIconData = LucideX.icon;
  /** Icon of the error state. */
  readonly errorIcon: LucideIconData = LucideCircleExclamationPoint.icon;
  /** Icon of the success state. */
  readonly successIcon: LucideIconData = LucideCircleCheck.icon;

  /**
   * Chosen day and time as `YYYY-MM-DDTHH:mm`, or `YYYY-MM-DDTHH:mm:ss` with
   * `showSeconds`; or null.
   */
  @Input()
  set value(value: DateTimePickerValue | undefined) {
    this.current.set(value ?? null);
  }
  get value(): DateTimePickerValue {
    return this.current();
  }

  /** Earliest day and time that can be chosen. */
  @Input() min: string | null = null;
  /** Latest day and time that can be chosen. */
  @Input() max: string | null = null;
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
  /** Minutes between two times that can be chosen, counted from `:00`. */
  @Input() minuteStep = 1;
  /** Seconds between two times that can be chosen, with `showSeconds`. */
  @Input() secondStep = 1;
  /** Whether the time has seconds. */
  @Input() showSeconds = false;
  /** Hours of the clock; null for those of the current language. */
  @Input() hourCycle: TimePickerHourCycle | null = null;
  /**
   * Time given to a day chosen before any time, as `HH:mm`; null for the
   * current time.
   */
  @Input() defaultTime: ClockTime | null = null;
  /** Label above the field. */
  @Input() label = '';
  /** Accessible name of the field when it has no label. */
  @Input() ariaLabel = '';
  /** Text of the empty field; the format of the language by default. */
  @Input() placeholder = '';
  /** Help text below the field. */
  @Input() hint = '';
  /** Error message below the field; it sets the error state. */
  @Input() errorMessage = '';
  /** Success message below the field; it sets the success state. */
  @Input() successMessage = '';
  /** Color of the focused field, of the chosen day and time. */
  @Input() variant: DateTimePickerVariant = 'primary';
  /** Look of the field. */
  @Input() appearance: DateTimePickerAppearance = 'outline';
  /** Size of the field, of the calendar and of the columns. */
  @Input() size: DateTimePickerSize = 'md';
  /** Whether a button clears the value and the text. */
  @Input() clearable = false;
  /** Whether the date time picker is disabled. */
  @Input() disabled = false;
  /** Whether a value is required; it adds a mark to the label. */
  @Input() required = false;
  /** Id of the field, for the label and the messages. */
  @Input() inputId = `ohmyui-date-time-picker-${++nextDateTimePickerId}`;

  /** Emits the value when the user changes it. */
  @Output() valueChange = new EventEmitter<DateTimePickerValue>();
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
  @ViewChild(TimeColumnsComponent, { static: true })
  private columns?: TimeColumnsComponent;

  /** Whether the dialog is open. */
  readonly isOpen = signal(false);
  /** Whether the field has the focus. */
  readonly isFocused = signal(false);
  /** Whether the user typed since the field showed the chosen value. */
  readonly typed = signal(false);
  /** Typed text, while `typed` is true. */
  readonly draft = signal('');
  /** Time that the columns use for the parts not chosen yet. */
  readonly reference = signal(0);

  private readonly current = signal<DateTimePickerValue>(null);
  private readonly withSeconds = signal(false);
  private readonly cycleInput = signal<TimePickerHourCycle | null>(null);
  private readonly limits = signal<{
    min: DateTimeParts | null;
    max: DateTimeParts | null;
  }>({ min: null, max: null });
  private openedWith: DateTimePickerValue = null;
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
  private onChange: (value: DateTimePickerValue) => void = () => {};
  // eslint-disable-next-line @typescript-eslint/no-empty-function
  private onTouched: () => void = () => {};

  /** Day and time of the value, or null. */
  readonly parts = computed(() => splitValue(this.current()));

  /** Hours of the clock that the field and the columns use. */
  readonly cycle = computed(
    () => this.cycleInput() ?? hourCycleOf(this.i18n.locale()),
  );

  /** The value as text in the format of the current language. */
  readonly formatted = computed(() => {
    const parts = this.parts();
    if (!parts) return '';
    const date = formatTyped(parts.date, this.i18n.locale());
    return `${date}${SEPARATOR}${this.timeText(parts.seconds)}`;
  });

  /** Text of the field: the typed text, or the chosen value. */
  readonly text = computed(() =>
    this.typed() ? this.draft() : this.formatted(),
  );

  /** Day that the calendar shows as chosen. */
  readonly calendarValue = computed<CalendarDate | null>(
    () => this.parts()?.date ?? null,
  );

  /** Time that the columns show as chosen. */
  readonly timeValue = computed<ClockTime | null>(() => {
    const parts = this.parts();
    return parts ? clockText(parts.seconds, this.withSeconds()) : null;
  });

  /** Day whose times the columns show: the chosen day, or else today. */
  readonly activeDate = computed<CalendarDate>(() => {
    const { min, max } = this.limits();
    return (
      this.parts()?.date ??
      clampDate(todayDate(), min?.date ?? null, max?.date ?? null)
    );
  });

  /** Earliest time of the day of the columns, in seconds of the day. */
  readonly timeMin = computed(() => this.dayLimits(this.activeDate()).min);

  /** Latest time of the day of the columns, in seconds of the day. */
  readonly timeMax = computed(() => this.dayLimits(this.activeDate()).max);

  /** Texts in the current language. */
  get texts(): OhmyuiMessages['dateTimePicker'] {
    return this.i18n.messages().dateTimePicker;
  }

  /** Texts of the time in the current language. */
  get timeTexts(): OhmyuiMessages['timePicker'] {
    return this.i18n.messages().timePicker;
  }

  /**
   * Validation state: `error` with an error message, otherwise `success` with
   * a success message.
   */
  get status(): DateTimePickerStatus {
    if (this.errorMessage) return 'error';
    if (this.successMessage) return 'success';
    return 'default';
  }

  /** Whether a day and a time are chosen. */
  get hasValue(): boolean {
    return this.formatted() !== '';
  }

  /**
   * Label of the button that opens the dialog, with the chosen day and time,
   * so that screen readers hear them when the focus comes back to the
   * button.
   */
  get toggleLabel(): string {
    const parts = this.parts();
    if (!parts) return this.texts.choose;
    return interpolate(this.texts.change, {
      date: dateLabel(parts.date, this.i18n.locale()),
      time: this.timeText(parts.seconds),
    });
  }

  /** Format of the day and the time in the current language. */
  get formatText(): string {
    const time = this.timeTexts;
    const format = this.showSeconds ? time.formatSeconds : time.format;
    const clock =
      this.cycle() === 12 ? `${format} ${time.am}/${time.pm}` : format;
    return `${this.i18n.messages().datePicker.format}${SEPARATOR}${clock}`;
  }

  /** Text of the empty field. */
  get placeholderText(): string {
    return this.placeholder || this.formatText;
  }

  /** Accessible name of the field when it has no label, otherwise null. */
  get fieldLabel(): string | null {
    return this.label ? null : this.ariaLabel || this.texts.choose;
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

  /** Size of the calendar and of the columns in the dialog. */
  get panelSize(): CalendarSize & TimeColumnsSize {
    return PANEL_SIZES[this.size] ?? 'md';
  }

  /** Earliest day that can be chosen. */
  get minDate(): CalendarDate | null {
    return this.limits().min?.date ?? null;
  }

  /** Latest day that can be chosen. */
  get maxDate(): CalendarDate | null {
    return this.limits().max?.date ?? null;
  }

  /** Whether the current day and time can be chosen with the Now button. */
  get nowAllowed(): boolean {
    return this.nowValue() !== null;
  }

  /** Id of the label. */
  get labelId(): string {
    return `${this.inputId}-label`;
  }

  /** Id of the dialog. */
  get panelId(): string {
    return `${this.inputId}-dialog`;
  }

  /** Id of the format, for screen readers. */
  get formatId(): string {
    return `${this.inputId}-format`;
  }

  /** Id of the message below the field. */
  get hintId(): string {
    return `${this.inputId}-hint`;
  }

  /** Ids of the format and of the message below the field. */
  get describedById(): string {
    return this.hint || this.errorMessage || this.successMessage
      ? `${this.formatId} ${this.hintId}`
      : this.formatId;
  }

  /** Classes of the root element. */
  get classes(): Record<string, boolean> {
    return {
      [`ohmyui-date-time-picker--${this.size}`]: true,
      [`ohmyui-date-time-picker--${this.variant}`]: true,
      [`ohmyui-date-time-picker--${this.appearance}`]: true,
      'ohmyui-date-time-picker--open': this.isOpen(),
      'ohmyui-date-time-picker--focused': this.isFocused() || this.isOpen(),
      'ohmyui-date-time-picker--invalid': this.status === 'error',
      'ohmyui-date-time-picker--valid': this.status === 'success',
      'ohmyui-date-time-picker--disabled': this.disabled,
      'ohmyui-date-time-picker--two-icons':
        this.showClear || this.showStatusIcon,
    };
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['showSeconds']) this.withSeconds.set(this.showSeconds);
    if (changes['hourCycle']) this.cycleInput.set(this.hourCycle);
    if (changes['min'] || changes['max']) {
      this.limits.set({ min: splitValue(this.min), max: splitValue(this.max) });
    }
    if (changes['value'] || changes['showSeconds'] || changes['hourCycle']) {
      this.typed.set(false);
      this.writeText();
    }
    if (changes['disabled'] && this.disabled) this.close();
  }

  ngOnDestroy(): void {
    this.listen(false);
  }

  /**
   * Opens the dialog below the field and moves the focus to the calendar:
   * to the chosen day, or else to today. A typed value is read first.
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
    this.openedWith = this.current();
    this.reference.set(this.startTime(this.activeDate()));
    this.isOpen.set(true);
    // Give the calendar and the columns their value before they show it.
    this.cdr.detectChanges();
    panel.showPopover?.();
    this.listen(true);
    this.reposition();
    this.columns?.scrollToValue();
    this.calendar?.showValue();
    this.calendar?.focus();
    this.opened.emit();
  }

  /**
   * Closes the dialog.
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
    this.cdr.markForCheck();
    this.closed.emit();
  }

  /**
   * Closes the dialog and gives back the value it had when it opened.
   *
   * @param restoreFocus Whether the focus goes back to the element that
   * opened the dialog.
   */
  cancel(restoreFocus = true): void {
    if (!this.isOpen()) return;
    this.typed.set(false);
    this.setValue(this.openedWith);
    this.writeText();
    this.close(restoreFocus);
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

  /** Chooses the current day and time, on the steps. */
  chooseNow(): void {
    const value = this.nowValue();
    if (value === null) return;
    this.typed.set(false);
    this.setValue(value);
    this.writeText();
    this.close(true);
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
   * Takes the day chosen in the calendar, with the chosen time or the
   * default one, moved within the limits of the day.
   */
  onCalendarChange(value: CalendarValue): void {
    if (typeof value !== 'string' || !isValidDate(value)) return;
    const seconds = this.parts()?.seconds ?? this.reference();
    const time = nearestAllowed(seconds, this.clockOptions(value));
    if (time === null) return;
    this.typed.set(false);
    this.setValue(this.join(value, time));
    this.writeText();
  }

  /** Takes the time chosen in the columns, on the day of the columns. */
  onColumnsChange(time: ClockTime): void {
    const seconds = clockSeconds(time);
    if (seconds === null) return;
    this.typed.set(false);
    this.setValue(this.join(this.activeDate(), seconds));
    this.writeText();
  }

  /** Keeps the typed text; a typed day moves the open calendar to it. */
  onInput(event: Event): void {
    this.draft.set((event.target as HTMLInputElement).value);
    this.typed.set(true);
    if (!this.isOpen()) return;
    const date = parseTyped(
      this.splitText(this.draft())[0],
      this.i18n.locale(),
    );
    if (date) this.calendar?.goTo(date);
  }

  /** Keys of the field: read the typed value, open the dialog, undo. */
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
          this.cancel(false);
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

  /** Closes the dialog with Escape and gives back the value it had. */
  onPanelKeydown(event: KeyboardEvent): void {
    if (event.key !== 'Escape') return;
    event.preventDefault();
    event.stopPropagation();
    this.cancel();
  }

  /** Marks the field as focused. */
  onFocus(): void {
    this.isFocused.set(true);
  }

  /**
   * Marks the field as not focused and reads the typed value when the focus
   * moves to another element, such as the buttons of the field.
   */
  onBlur(event: FocusEvent): void {
    this.isFocused.set(false);
    // The focus goes nowhere when the window loses it: keep the text.
    if (event.relatedTarget) this.commitText();
  }

  /** Reads the typed value and closes the dialog when the focus leaves. */
  onFocusOut(event: FocusEvent): void {
    const next = event.relatedTarget;
    if (next instanceof Node && this.host.nativeElement.contains(next)) return;
    this.onTouched();
    // The focus goes nowhere when the window loses it: keep everything.
    if (next === null) return;
    this.commitText();
    this.close();
  }

  /** Reads the typed value and closes the dialog on a press outside. */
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
  writeValue(value: DateTimePickerValue): void {
    this.current.set(value ?? null);
    this.typed.set(false);
    this.writeText();
    this.cdr.markForCheck();
  }

  /** Implemented as part of ControlValueAccessor. */
  registerOnChange(fn: (value: DateTimePickerValue) => void): void {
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

  /** A time as the user reads it, in the hour cycle. */
  private timeText(seconds: number): string {
    return formatClock(
      seconds,
      this.cycle(),
      this.i18n.messages().timePicker,
      this.withSeconds(),
    );
  }

  /** A day and a time as a value. */
  private join(date: CalendarDate, seconds: number): string {
    return `${date}T${clockText(seconds, this.showSeconds)}`;
  }

  /**
   * Earliest and latest time of a day, in seconds of the day: the limits on
   * their own days, and no time on a day outside them.
   */
  private dayLimits(date: CalendarDate): {
    min: number | null;
    max: number | null;
  } {
    const { min, max } = this.limits();
    if ((min && date < min.date) || (max && date > max.date)) {
      return { min: DAY_SECONDS, max: 0 };
    }
    return {
      min: min && date === min.date ? min.seconds : null,
      max: max && date === max.date ? max.seconds : null,
    };
  }

  /** Steps and limits of the times of a day. */
  private clockOptions(date: CalendarDate): ClockOptions {
    return {
      minuteStep: this.minuteStep,
      secondStep: this.secondStep,
      seconds: this.showSeconds,
      ...this.dayLimits(date),
    };
  }

  /** Whether a day can be chosen. */
  private isDateAllowed(date: CalendarDate): boolean {
    if (this.minDate && date < this.minDate) return false;
    if (this.maxDate && date > this.maxDate) return false;
    return !this.isDateDisabled?.(date);
  }

  /** Time that the columns start from on a day, when no time is chosen. */
  private startTime(date: CalendarDate): number {
    const options = this.clockOptions(date);
    const time = clockSeconds(this.defaultTime);
    const start = time ?? lastAligned(nowSeconds(), options);
    return nearestAllowed(start, options) ?? start;
  }

  /** Current day and time on the steps, or null when they cannot be chosen. */
  private nowValue(): DateTimePickerValue {
    const today = todayDate();
    if (!this.isDateAllowed(today)) return null;
    const options = this.clockOptions(today);
    const time = nearestAllowed(lastAligned(nowSeconds(), options), options);
    return time === null ? null : this.join(today, time);
  }

  /**
   * Turns the typed text into the value: an empty text clears it, a day and
   * a time that can be chosen become the value, the time rounded to the
   * steps, and any other text gives way to the chosen value.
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
  }

  /**
   * Day and time of a typed text: the day in the format of the language,
   * then a comma or a space and the time. A day alone keeps the chosen time.
   */
  private parseText(text: string): DateTimePickerValue {
    const [dateText, timeText] = this.splitText(text);
    const date = parseTyped(dateText, this.i18n.locale());
    if (!date || !this.isDateAllowed(date)) return null;
    const seconds = timeText
      ? parseClock(timeText, this.i18n.messages().timePicker)
      : (this.parts()?.seconds ?? this.startTime(date));
    if (seconds === null) return null;
    const options = this.clockOptions(date);
    if (options.min !== null && seconds < options.min) return null;
    if (options.max !== null && seconds > options.max) return null;
    const time = nearestAllowed(seconds, options);
    return time === null ? null : this.join(date, time);
  }

  /** Day and time of a typed text, split at a comma or else a space. */
  private splitText(text: string): [string, string] {
    const value = text.trim();
    const at = value.includes(',') ? value.indexOf(',') : value.search(/\s/);
    if (at < 0) return [value, ''];
    return [value.slice(0, at).trim(), value.slice(at + 1).trim()];
  }

  /** Sets the value and emits it when it changes. */
  private setValue(value: DateTimePickerValue): void {
    if (value === this.current()) return;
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
