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
 * @file calendar.ts
 * @description CalendarComponent (`ohmyui-calendar`): the grid of a month to
 * choose a day or a range of days, with views of the months and the years,
 * limits, disabled days, week numbers and the first day of the week of the
 * current language, in seven colors and three sizes. It works on its own or
 * inside DatePicker, and with Angular forms.
 */

import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  ElementRef,
  EventEmitter,
  Input,
  OnChanges,
  Output,
  SimpleChanges,
  computed,
  forwardRef,
  inject,
  signal,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import {
  LucideChevronLeft,
  LucideChevronRight,
  LucideDynamicIcon,
  LucideIconData,
} from '@lucide/angular';
import { OhmyuiI18n } from '../i18n/i18n';
import {
  calendarKeyDate,
  calendarLabels,
  calendarPages,
  calendarPicks,
  calendarSelection,
  calendarStart,
  calendarTitle,
  calendarWeeks,
  clampDate,
  extendRange,
  firstDayOfWeek,
  isDateAllowed,
  isValidDate,
  pickCalendarDate,
  startOfMonth,
  todayDate,
  turnCalendarPage,
  validDate,
  weekNames,
  type CalendarDate,
  type CalendarLimits,
  type CalendarPageState,
  type CalendarPickCell,
  type CalendarValue,
  type CalendarView,
  type CalendarWeekday,
  type OhmyuiMessages,
} from '@ohmyopensource/ohmyui-core-js';

export type {
  CalendarDate,
  CalendarDayCell,
  CalendarPickCell,
  CalendarRange,
  CalendarValue,
  CalendarView,
  CalendarWeekday,
} from '@ohmyopensource/ohmyui-core-js';

/** Color of the chosen days and of the focus ring. */
export type CalendarVariant =
  | 'primary'
  | 'secondary'
  | 'tertiary'
  | 'success'
  | 'warning'
  | 'error'
  | 'info';

/** Size of the days: 32, 40 or 48 pixels. */
export type CalendarSize = 'sm' | 'md' | 'lg';

let nextCalendarId = 0;

/**
 * Grid of a month to choose a day, or a range of days with `range`. It
 * follows the grid of the WAI-ARIA date picker: one day is in the Tab
 * order, the arrows move by day and week, Home and End to the ends of the
 * week, Page Up and Page Down by month, with Shift by year, and Enter or
 * Space chooses. The title opens the views of the months and the years.
 * Names of months and days, labels and the first day of the week follow
 * the current language. The value is a `YYYY-MM-DD` text, or `{ start, end
 * }` with `range`; it works with Angular forms (`ngModel`, `formControl`)
 * and with `[(value)]`.
 */
@Component({
  selector: 'ohmyui-calendar',
  standalone: true,
  imports: [LucideDynamicIcon],
  templateUrl: './calendar.html',
  styleUrl: './calendar.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => CalendarComponent),
      multi: true,
    },
  ],
  host: {
    '(keydown)': 'onKeydown($event)',
    '(mouseover)': 'onMouseOver($event)',
    '(mouseleave)': 'onMouseLeave()',
    '(focusout)': 'onFocusOut($event)',
  },
})
export class CalendarComponent implements ControlValueAccessor, OnChanges {
  private readonly i18n = inject(OhmyuiI18n);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly host: ElementRef<HTMLElement> = inject(ElementRef);

  /** Icon of the button to the previous page. */
  readonly previousIcon: LucideIconData = LucideChevronLeft.icon;
  /** Icon of the button to the next page. */
  readonly nextIcon: LucideIconData = LucideChevronRight.icon;
  /** Id of the title, which names the grid. */
  readonly titleId = `ohmyui-calendar-${++nextCalendarId}-title`;

  /**
   * Chosen day as `YYYY-MM-DD`, or `{ start, end }` with `range`; null when
   * nothing is chosen.
   */
  @Input()
  set value(value: CalendarValue | undefined) {
    this.current.set(value ?? null);
  }
  get value(): CalendarValue {
    return this.current();
  }

  /** Whether the calendar chooses a range of days. */
  @Input()
  set range(range: boolean) {
    this.isRange.set(range);
  }
  get range(): boolean {
    return this.isRange();
  }

  /** Earliest day that can be chosen. */
  @Input()
  set min(min: CalendarDate | null | undefined) {
    this.minDate.set(validDate(min));
  }
  get min(): CalendarDate | null {
    return this.minDate();
  }

  /** Latest day that can be chosen. */
  @Input()
  set max(max: CalendarDate | null | undefined) {
    this.maxDate.set(validDate(max));
  }
  get max(): CalendarDate | null {
    return this.maxDate();
  }

  /** Function that tells which days cannot be chosen, such as holidays. */
  @Input()
  set isDateDisabled(fn: ((date: CalendarDate) => boolean) | null | undefined) {
    this.disabledFn.set(fn ?? null);
  }
  get isDateDisabled(): ((date: CalendarDate) => boolean) | null {
    return this.disabledFn();
  }

  /**
   * Day on which the weeks start, from 0 for Sunday; null for the day of the
   * current language.
   */
  @Input()
  set firstDayOfWeek(day: CalendarWeekday | null | undefined) {
    this.weekStartInput.set(day ?? null);
  }
  get firstDayOfWeek(): CalendarWeekday | null {
    return this.weekStartInput();
  }

  /** Whether the weeks show their number of the year (ISO 8601). */
  @Input() showWeekNumbers = false;
  /** Color of the chosen days and of the focus ring. */
  @Input() variant: CalendarVariant = 'primary';
  /** Size of the days. */
  @Input() size: CalendarSize = 'md';
  /** Whether the calendar has a border and a background of its own. */
  @Input() bordered = false;
  /** Whether no day can be chosen. */
  @Input() disabled = false;
  /** Name of the calendar for screen readers, such as "Delivery date". */
  @Input() ariaLabel = '';
  /** Month shown when no day is chosen; the current month when null. */
  @Input() defaultMonth: CalendarDate | null = null;

  /** Emits the value when the user chooses a day. */
  @Output() valueChange = new EventEmitter<CalendarValue>();
  /** Emits the first day of the month shown after the user moves. */
  @Output() monthChange = new EventEmitter<CalendarDate>();

  /** What the calendar shows. */
  readonly view = signal<CalendarView>('days');
  /** First day of the month shown. */
  readonly shownMonth = signal<CalendarDate>(startOfMonth(todayDate()));
  /** Day with the focus, the one in the Tab order. */
  readonly focusedDate = signal<CalendarDate>(todayDate());
  /** Day under the pointer, which previews the end of a range. */
  readonly hoverDate = signal<CalendarDate | null>(null);

  private readonly current = signal<CalendarValue>(null);
  private readonly isRange = signal(false);
  private readonly minDate = signal<CalendarDate | null>(null);
  private readonly maxDate = signal<CalendarDate | null>(null);
  private readonly disabledFn = signal<
    ((date: CalendarDate) => boolean) | null
  >(null);
  private readonly weekStartInput = signal<CalendarWeekday | null>(null);
  private lastEmitted: CalendarValue = null;
  private announcedMonth: CalendarDate | null = null;

  // Placeholders required by ControlValueAccessor: Angular replaces them
  // through registerOnChange and registerOnTouched before they are called.
  // eslint-disable-next-line @typescript-eslint/no-empty-function
  private onChange: (value: CalendarValue) => void = () => {};
  // eslint-disable-next-line @typescript-eslint/no-empty-function
  private onTouched: () => void = () => {};

  /** Day on which the weeks start. */
  readonly weekStart = computed<CalendarWeekday>(
    () => this.weekStartInput() ?? firstDayOfWeek(this.i18n.locale()),
  );

  /** Chosen day, or first and last day of the chosen range. */
  readonly selection = computed(() =>
    calendarSelection(this.current(), this.isRange()),
  );

  /** Names of the days of the week, in the order of the columns. */
  readonly weekdays = computed(() =>
    weekNames(this.weekStart(), this.i18n.locale()),
  );

  /** Weeks of the month shown, with the state of each day. */
  readonly weeks = computed(() =>
    calendarWeeks(
      this.pageState(),
      this.weekStart(),
      this.hoverDate() ?? this.focusedDate(),
    ),
  );

  /** Rows of the view of the months or of the years. */
  readonly pickRows = computed(() => {
    const view = this.view();
    return view === 'days' ? [] : calendarPicks(view, this.pageState());
  });

  /** Limits of the days that can be chosen. */
  private readonly limits = computed<CalendarLimits>(() => ({
    min: this.minDate(),
    max: this.maxDate(),
    isDateDisabled: this.disabledFn(),
  }));

  /** What the cells of the page depend on. */
  private readonly pageState = computed<CalendarPageState>(() => ({
    focused: this.focusedDate(),
    selection: this.selection(),
    today: todayDate(),
    limits: this.limits(),
    locale: this.i18n.locale(),
  }));

  /** Texts in the current language. */
  get texts(): OhmyuiMessages['calendar'] {
    return this.i18n.messages().calendar;
  }

  /** Title of the page: the month, the year or the years shown. */
  get title(): string {
    return calendarTitle(this.view(), this.shownMonth(), this.i18n.locale());
  }

  /** Labels of the title button and of the buttons to the other pages. */
  get labels(): ReturnType<typeof calendarLabels> {
    return calendarLabels(this.view(), this.title, this.texts);
  }

  /** Whether the previous page has no day that can be chosen. */
  get previousDisabled(): boolean {
    return this.disabled || !this.pages.previous;
  }

  /** Whether the next page has no day that can be chosen. */
  get nextDisabled(): boolean {
    return this.disabled || !this.pages.next;
  }

  /** Classes of the root element. */
  get classes(): Record<string, boolean> {
    return {
      [`ohmyui-calendar--${this.size}`]: true,
      [`ohmyui-calendar--${this.variant}`]: true,
      'ohmyui-calendar--bordered': this.bordered,
      'ohmyui-calendar--week-numbers': this.showWeekNumbers,
      'ohmyui-calendar--disabled': this.disabled,
    };
  }

  ngOnChanges(changes: SimpleChanges): void {
    const valueChanged =
      changes['value'] &&
      JSON.stringify(this.current()) !== JSON.stringify(this.lastEmitted);
    if (valueChanged || changes['range'] || changes['defaultMonth']) {
      this.showValue();
    }
  }

  /**
   * Moves the focus to the day in the Tab order: the chosen day, today or
   * the first day that can be chosen.
   */
  focus(): void {
    this.cdr.detectChanges();
    this.host.nativeElement
      .querySelector<HTMLElement>('.ohmyui-calendar__cell [tabindex="0"]')
      ?.focus();
  }

  /**
   * Shows the days of the month of the value, or else of `defaultMonth` or
   * of today, and gives the focus place to that day, for example when the
   * calendar opens in a dialog.
   */
  showValue(): void {
    const shown = calendarStart(
      this.selection(),
      this.defaultMonth,
      todayDate(),
      this.limits(),
    );
    this.view.set('days');
    this.shownMonth.set(startOfMonth(shown));
    this.announcedMonth = this.shownMonth();
    this.focusedDate.set(shown);
  }

  /**
   * Shows the month of a day and gives it the focus place.
   *
   * @param date The day.
   */
  goTo(date: CalendarDate): void {
    if (!isValidDate(date)) return;
    this.setFocused(date);
  }

  /** Goes to the previous page: month, year or years. */
  previous(): void {
    this.page(-1);
  }

  /** Goes to the next page: month, year or years. */
  next(): void {
    this.page(1);
  }

  /** Opens the view of the months, then the view of the years. */
  zoomOut(): void {
    if (this.view() === 'days') this.view.set('months');
    else if (this.view() === 'months') this.view.set('years');
    this.focus();
  }

  /**
   * Chooses a day.
   *
   * @param date The day.
   */
  select(date: CalendarDate): void {
    if (this.disabled || this.isDisabled(date)) return;
    this.setFocused(date);
    // A day of the month before or after moves the grid: keep the focus.
    this.focus();
    this.commit(this.isRange() ? extendRange(this.selection(), date) : date);
    this.hoverDate.set(null);
  }

  /**
   * Chooses a month or a year in their views and goes back to the view
   * below.
   *
   * @param pick The month or the year.
   */
  pick(pick: CalendarPickCell): void {
    if (this.disabled || pick.disabled) return;
    const view = this.view();
    this.view.set(view === 'months' ? 'days' : 'months');
    this.setFocused(pickCalendarDate(view, pick.date, this.focusedDate()));
    this.focus();
  }

  /** Keys of the grid and of the views of months and years. */
  onKeydown(event: KeyboardEvent): void {
    const target = event.target as HTMLElement | null;
    if (!target?.closest('.ohmyui-calendar__cell') || this.disabled) return;
    const step = calendarKeyDate(
      this.view(),
      this.focusedDate(),
      event.key,
      event.shiftKey,
      this.weekStart(),
    );
    if (step === null) return;
    event.preventDefault();
    this.setFocused(step);
    this.focus();
  }

  /** Previews the end of a range under the pointer. */
  onMouseOver(event: MouseEvent): void {
    if (!this.isRange() || this.view() !== 'days') return;
    const target = (event.target as Element | null)?.closest<HTMLElement>(
      '[data-date]',
    );
    const date = target?.dataset['date'] ?? null;
    if (date !== this.hoverDate()) this.hoverDate.set(date);
  }

  /** Stops the preview when the pointer leaves the calendar. */
  onMouseLeave(): void {
    this.hoverDate.set(null);
  }

  /** Marks the control as touched when the focus leaves the calendar. */
  onFocusOut(event: FocusEvent): void {
    const next = event.relatedTarget;
    if (next instanceof Node && this.host.nativeElement.contains(next)) return;
    this.onTouched();
  }

  /** Implemented as part of ControlValueAccessor. */
  writeValue(value: CalendarValue): void {
    this.current.set(value ?? null);
    this.lastEmitted = null;
    this.showValue();
    this.cdr.markForCheck();
  }

  /** Implemented as part of ControlValueAccessor. */
  registerOnChange(fn: (value: CalendarValue) => void): void {
    this.onChange = fn;
  }

  /** Implemented as part of ControlValueAccessor. */
  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  /** Implemented as part of ControlValueAccessor. */
  setDisabledState(disabled: boolean): void {
    this.disabled = disabled;
    this.cdr.markForCheck();
  }

  /**
   * Whether a day cannot be chosen: before `min`, after `max` or disabled by
   * `isDateDisabled`.
   *
   * @param date The day.
   */
  isDisabled(date: CalendarDate): boolean {
    return !isDateAllowed(date, this.limits());
  }

  /** Sets the value and emits it. */
  private commit(value: CalendarValue): void {
    this.current.set(value);
    this.lastEmitted = value;
    this.onChange(value);
    this.valueChange.emit(value);
  }

  /** Whether the pages before and after have days that can be chosen. */
  private get pages(): ReturnType<typeof calendarPages> {
    return calendarPages(this.view(), this.shownMonth(), this.limits());
  }

  /**
   * Gives the focus place to a day within the limits and shows its month.
   *
   * @param date The day.
   */
  private setFocused(date: CalendarDate): void {
    const day = clampDate(date, this.minDate(), this.maxDate());
    this.focusedDate.set(day);
    this.shownMonth.set(startOfMonth(day));
    // Tell the page only about the months that the grid of days shows.
    if (this.view() === 'days' && this.shownMonth() !== this.announcedMonth) {
      this.announcedMonth = this.shownMonth();
      this.monthChange.emit(this.shownMonth());
    }
  }

  /** Moves by one page of the current view. */
  private page(direction: 1 | -1): void {
    this.setFocused(
      turnCalendarPage(this.view(), this.focusedDate(), direction),
    );
  }
}
