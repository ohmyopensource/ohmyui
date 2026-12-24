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
 * @file time-picker.ts
 * @description TimePickerComponent (`ohmyui-time-picker`): a text field for a
 * time of the day with a button that opens a dialog below the field, with a
 * column for the hours, the minutes, the seconds and AM or PM. The time can
 * also be typed, in 12-hour or 24-hour form. It has a label, messages and a
 * clear button, in seven colors, three appearances and five sizes, and it
 * works with Angular forms.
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
  LucideCircleCheck,
  LucideCircleExclamationPoint,
  LucideClock,
  LucideDynamicIcon,
  LucideIconData,
  LucideX,
} from '@lucide/angular';
import { OhmyuiI18n, interpolate } from '../i18n/i18n';
import { FieldValueDirective } from '../field/field-value';
import type { OhmyuiMessages } from '@ohmyopensource/ohmyui-core-js';
import {
  clockSeconds,
  clockText,
  formatClock,
  hourCycleOf,
  lastAligned,
  nearestAllowed,
  nowSeconds,
  parseClock,
  placeOverlay,
  type ClockHourCycle,
  type ClockOptions,
  type ClockTime,
} from '@ohmyopensource/ohmyui-core-js';
import { TimeColumnsComponent } from './time-columns';
import type { TimeColumnsSize } from './time-columns';

export type { ClockTime } from '@ohmyopensource/ohmyui-core-js';

/** Value of a time picker: a time as `HH:mm` or `HH:mm:ss`, or null. */
export type TimePickerValue = ClockTime | null;

/** Hours of the clock: 12, with AM and PM, or 24. */
export type TimePickerHourCycle = ClockHourCycle;

/** Color of the focused field and of the chosen options. */
export type TimePickerVariant =
  | 'primary'
  | 'secondary'
  | 'tertiary'
  | 'success'
  | 'warning'
  | 'error'
  | 'info';

/** Look of the field: a border, a filled background, or neither until hover. */
export type TimePickerAppearance = 'outline' | 'filled' | 'ghost';

/** Size of a time picker. */
export type TimePickerSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

/** Validation state of a time picker, set by its messages. */
export type TimePickerStatus = 'default' | 'success' | 'error';

/** Space in pixels between the field and the dialog. */
const OFFSET = 4;

/** Minimum distance in pixels between the dialog and the viewport edges. */
const MARGIN = 8;

/** Size of the columns for each size of the field. */
const COLUMN_SIZES: Record<TimePickerSize, TimeColumnsSize> = {
  xs: 'sm',
  sm: 'sm',
  md: 'md',
  lg: 'md',
  xl: 'lg',
};

let nextTimePickerId = 0;

/**
 * Text field for a time of the day with a button that opens a dialog with a
 * column for each part of the time: the hours, the minutes, the seconds
 * with `showSeconds`, and AM or PM in the 12-hour clock of English. Each
 * column is a listbox: the arrows choose the next or the previous option at
 * once, Left and Right move between the columns, and Enter or Done closes
 * the dialog; Escape closes it and gives back the time it had when it
 * opened. The time can also be typed (`2:30 pm`, `14:30`, `1430`); Enter or
 * leaving the field reads it, rounded to the steps, and a text that is not
 * a time that can be chosen gives way to the chosen time. `min`, `max`,
 * `minuteStep` and `secondStep` limit the times. It works with Angular forms
 * (`ngModel`, `formControl`) and with `[(value)]`; an empty time picker is
 * `null`. It fills the width of its container.
 */
@Component({
  selector: 'ohmyui-time-picker',
  standalone: true,
  imports: [LucideDynamicIcon, TimeColumnsComponent, FieldValueDirective],
  templateUrl: './time-picker.html',
  styleUrl: './time-picker.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => TimePickerComponent),
      multi: true,
    },
  ],
  host: {
    '(focusout)': 'onFocusOut($event)',
    '(document:pointerdown)': 'onDocumentPointerDown($event)',
  },
})
export class TimePickerComponent
  implements ControlValueAccessor, OnChanges, OnDestroy
{
  private readonly i18n = inject(OhmyuiI18n);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly host: ElementRef<HTMLElement> = inject(ElementRef);
  private readonly document = inject(DOCUMENT);

  /** Icon of the button that opens the dialog. */
  readonly clockIcon: LucideIconData = LucideClock.icon;
  /** Icon of the clear button. */
  readonly clearIcon: LucideIconData = LucideX.icon;
  /** Icon of the error state. */
  readonly errorIcon: LucideIconData = LucideCircleExclamationPoint.icon;
  /** Icon of the success state. */
  readonly successIcon: LucideIconData = LucideCircleCheck.icon;

  /** Chosen time as `HH:mm`, or `HH:mm:ss` with `showSeconds`; or null. */
  @Input()
  set value(value: TimePickerValue | undefined) {
    this.current.set(value ?? null);
  }
  get value(): TimePickerValue {
    return this.current();
  }

  /** Earliest time that can be chosen. */
  @Input() min: ClockTime | null = null;
  /** Latest time that can be chosen. */
  @Input() max: ClockTime | null = null;
  /** Minutes between two times that can be chosen, counted from `:00`. */
  @Input() minuteStep = 1;
  /** Seconds between two times that can be chosen, with `showSeconds`. */
  @Input() secondStep = 1;
  /** Whether the time has seconds. */
  @Input() showSeconds = false;
  /** Hours of the clock; null for those of the current language. */
  @Input() hourCycle: TimePickerHourCycle | null = null;
  /**
   * Time that the dialog shows when no time is chosen; null for the current
   * time.
   */
  @Input() defaultTime: ClockTime | null = null;
  /** Label above the field. */
  @Input() label = '';
  /** Accessible name of the field when it has no label. */
  @Input() ariaLabel = '';
  /** Text of the empty field; the time format of the language by default. */
  @Input() placeholder = '';
  /** Help text below the field. */
  @Input() hint = '';
  /** Error message below the field; it sets the error state. */
  @Input() errorMessage = '';
  /** Success message below the field; it sets the success state. */
  @Input() successMessage = '';
  /** Color of the focused field and of the chosen options. */
  @Input() variant: TimePickerVariant = 'primary';
  /** Look of the field. */
  @Input() appearance: TimePickerAppearance = 'outline';
  /** Size of the field and of the columns. */
  @Input() size: TimePickerSize = 'md';
  /** Whether a button clears the value and the text. */
  @Input() clearable = false;
  /** Whether the time picker is disabled. */
  @Input() disabled = false;
  /** Whether a value is required; it adds a mark to the label. */
  @Input() required = false;
  /** Id of the field, for the label and the messages. */
  @Input() inputId = `ohmyui-time-picker-${++nextTimePickerId}`;

  /** Emits the value when the user changes it. */
  @Output() valueChange = new EventEmitter<TimePickerValue>();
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
  @ViewChild(TimeColumnsComponent, { static: true })
  private columns?: TimeColumnsComponent;

  /** Whether the dialog is open. */
  readonly isOpen = signal(false);
  /** Whether the field has the focus. */
  readonly isFocused = signal(false);
  /** Whether the user typed since the field showed the chosen time. */
  readonly typed = signal(false);
  /** Typed text, while `typed` is true. */
  readonly draft = signal('');
  /** Time that the columns use for the parts not chosen yet. */
  readonly reference = signal(0);

  private readonly current = signal<TimePickerValue>(null);
  private readonly withSeconds = signal(false);
  private readonly cycleInput = signal<TimePickerHourCycle | null>(null);
  private openedWith: TimePickerValue = null;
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
  private onChange: (value: TimePickerValue) => void = () => {};
  // eslint-disable-next-line @typescript-eslint/no-empty-function
  private onTouched: () => void = () => {};

  /** Hours of the clock that the field and the columns use. */
  readonly cycle = computed<ClockHourCycle>(
    () => this.cycleInput() ?? hourCycleOf(this.i18n.locale()),
  );

  /** The value as text in the form of the hour cycle. */
  readonly formatted = computed(() => {
    const seconds = clockSeconds(this.current());
    return seconds === null
      ? ''
      : formatClock(
          seconds,
          this.cycle(),
          this.i18n.messages().timePicker,
          this.withSeconds(),
        );
  });

  /** Text of the field: the typed text, or the chosen time. */
  readonly text = computed(() =>
    this.typed() ? this.draft() : this.formatted(),
  );

  /** Texts in the current language. */
  get texts(): OhmyuiMessages['timePicker'] {
    return this.i18n.messages().timePicker;
  }

  /**
   * Validation state: `error` with an error message, otherwise `success` with
   * a success message.
   */
  get status(): TimePickerStatus {
    if (this.errorMessage) return 'error';
    if (this.successMessage) return 'success';
    return 'default';
  }

  /** Whether a time is chosen. */
  get hasValue(): boolean {
    return this.formatted() !== '';
  }

  /**
   * Label of the button that opens the dialog, with the chosen time, so that
   * screen readers hear it when the focus comes back to the button.
   */
  get toggleLabel(): string {
    const time = this.formatted();
    return time ? interpolate(this.texts.change, { time }) : this.texts.choose;
  }

  /** Time format of the current language and hour cycle. */
  get formatText(): string {
    const format = this.showSeconds
      ? this.texts.formatSeconds
      : this.texts.format;
    return this.cycle() === 12
      ? `${format} ${this.texts.am}/${this.texts.pm}`
      : format;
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

  /** Size of the columns in the dialog. */
  get columnsSize(): TimeColumnsSize {
    return COLUMN_SIZES[this.size] ?? 'md';
  }

  /** Earliest time in seconds of the day, or null. */
  get minSeconds(): number | null {
    return clockSeconds(this.min);
  }

  /** Latest time in seconds of the day, or null. */
  get maxSeconds(): number | null {
    return clockSeconds(this.max);
  }

  /** Whether the current time can be chosen with the Now button. */
  get nowAllowed(): boolean {
    return this.nowTime() !== null;
  }

  /** Id of the label. */
  get labelId(): string {
    return `${this.inputId}-label`;
  }

  /** Id of the dialog. */
  get panelId(): string {
    return `${this.inputId}-dialog`;
  }

  /** Id of the time format, for screen readers. */
  get formatId(): string {
    return `${this.inputId}-format`;
  }

  /** Id of the message below the field. */
  get hintId(): string {
    return `${this.inputId}-hint`;
  }

  /** Ids of the time format and of the message below the field. */
  get describedById(): string {
    return this.hint || this.errorMessage || this.successMessage
      ? `${this.formatId} ${this.hintId}`
      : this.formatId;
  }

  /** Classes of the root element. */
  get classes(): Record<string, boolean> {
    return {
      [`ohmyui-time-picker--${this.size}`]: true,
      [`ohmyui-time-picker--${this.variant}`]: true,
      [`ohmyui-time-picker--${this.appearance}`]: true,
      'ohmyui-time-picker--open': this.isOpen(),
      'ohmyui-time-picker--focused': this.isFocused() || this.isOpen(),
      'ohmyui-time-picker--invalid': this.status === 'error',
      'ohmyui-time-picker--valid': this.status === 'success',
      'ohmyui-time-picker--disabled': this.disabled,
      'ohmyui-time-picker--two-icons': this.showClear || this.showStatusIcon,
    };
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['showSeconds']) this.withSeconds.set(this.showSeconds);
    if (changes['hourCycle']) this.cycleInput.set(this.hourCycle);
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
   * Opens the dialog below the field and moves the focus to the hours. A
   * typed time is read first.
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
    this.reference.set(this.startTime());
    this.isOpen.set(true);
    // Give the columns their value before they scroll to it.
    this.cdr.detectChanges();
    panel.showPopover?.();
    this.listen(true);
    this.reposition();
    this.columns?.scrollToValue();
    this.columns?.focus();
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
   * Closes the dialog and gives back the time it had when it opened.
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

  /** Chooses the current time, or the nearest one that can be chosen. */
  chooseNow(): void {
    const time = this.nowTime();
    if (time === null) return;
    this.typed.set(false);
    this.setValue(clockText(time, this.showSeconds));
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

  /** Takes the time chosen in the columns. */
  onColumnsChange(time: ClockTime): void {
    this.typed.set(false);
    this.setValue(time);
    this.writeText();
  }

  /** Keeps the typed text. */
  onInput(event: Event): void {
    this.draft.set((event.target as HTMLInputElement).value);
    this.typed.set(true);
  }

  /** Keys of the field: read the typed time, open the dialog, undo. */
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

  /** Closes the dialog with Escape and gives back the time it had. */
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
   * Marks the field as not focused and reads the typed time when the focus
   * moves to another element, such as the buttons of the field.
   */
  onBlur(event: FocusEvent): void {
    this.isFocused.set(false);
    // The focus goes nowhere when the window loses it: keep the text.
    if (event.relatedTarget) this.commitText();
  }

  /** Reads the typed time and closes the dialog when the focus leaves. */
  onFocusOut(event: FocusEvent): void {
    const next = event.relatedTarget;
    if (next instanceof Node && this.host.nativeElement.contains(next)) return;
    this.onTouched();
    // The focus goes nowhere when the window loses it: keep everything.
    if (next === null) return;
    this.commitText();
    this.close();
  }

  /** Reads the typed time and closes the dialog on a press outside. */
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
  writeValue(value: TimePickerValue): void {
    this.current.set(value ?? null);
    this.typed.set(false);
    this.writeText();
    this.cdr.markForCheck();
  }

  /** Implemented as part of ControlValueAccessor. */
  registerOnChange(fn: (value: TimePickerValue) => void): void {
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

  /** Steps and limits of the times that can be chosen. */
  private clockOptions(): ClockOptions {
    return {
      minuteStep: this.minuteStep,
      secondStep: this.secondStep,
      seconds: this.showSeconds,
      min: this.minSeconds,
      max: this.maxSeconds,
    };
  }

  /** Current time on the steps, or the nearest one that can be chosen. */
  private nowTime(): number | null {
    const options = this.clockOptions();
    return nearestAllowed(lastAligned(nowSeconds(), options), options);
  }

  /** Time that the columns start from when no time is chosen. */
  private startTime(): number {
    const options = this.clockOptions();
    const time = clockSeconds(this.defaultTime);
    const start = time ?? lastAligned(nowSeconds(), options);
    return nearestAllowed(start, options) ?? 0;
  }

  /**
   * Turns the typed text into the value: an empty text clears it, a time
   * within the limits becomes the value, rounded to the steps, and any other
   * text gives way to the chosen time.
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

  /** Value of a typed text, or null when it is not a valid choice. */
  private parseText(text: string): TimePickerValue {
    const seconds = parseClock(text, this.texts);
    if (seconds === null) return null;
    const options = this.clockOptions();
    if (options.min !== null && seconds < options.min) return null;
    if (options.max !== null && seconds > options.max) return null;
    const time = nearestAllowed(seconds, options);
    return time === null ? null : clockText(time, this.showSeconds);
  }

  /** Sets the value and emits it when it changes. */
  private setValue(value: TimePickerValue): void {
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
