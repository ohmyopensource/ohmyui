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
import { OhmyuiI18n, interpolate } from '../i18n/i18n';
import type { OhmyuiMessages } from '@ohmyopensource/ohmyui-core-js';
import {
  addDays,
  addMonths,
  clampDate,
  dateLabel,
  daysInMonth,
  firstDayOfWeek,
  isValidDate,
  isoWeek,
  monthName,
  monthTitle,
  monthWeeks,
  startOfMonth,
  startOfWeek,
  toDate,
  todayDate,
  weekday,
  weekdayName,
  yearMonth,
  type CalendarDate,
  type CalendarRange,
  type CalendarWeekday,
} from '@ohmyopensource/ohmyui-core-js';

export type {
  CalendarDate,
  CalendarRange,
  CalendarWeekday,
} from '@ohmyopensource/ohmyui-core-js';

/** Value of a calendar: a day, a range with `range`, or null. */
export type CalendarValue = CalendarDate | CalendarRange | null;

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

/** What the calendar shows: the days of a month, the months or the years. */
export type CalendarView = 'days' | 'months' | 'years';

/** A day of the grid and its state. */
export interface CalendarDayCell {
  date: CalendarDate;
  day: number;
  label: string;
  outside: boolean;
  today: boolean;
  disabled: boolean;
  selected: boolean;
  rangeStart: boolean;
  rangeEnd: boolean;
  inRange: boolean;
}

/** A month or a year of the views of months and years, and its state. */
export interface CalendarPickCell {
  /** Date that the cell stands for: its first day. */
  date: CalendarDate;
  label: string;
  selected: boolean;
  current: boolean;
  disabled: boolean;
}

/** Number of years in the view of the years. */
const YEARS_PER_PAGE = 12;

/** Cells in a row of the views of months and years. */
const PICKS_PER_ROW = 3;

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
    this.minDate.set(isValidDate(min) ? (min as CalendarDate) : null);
  }
  get min(): CalendarDate | null {
    return this.minDate();
  }

  /** Latest day that can be chosen. */
  @Input()
  set max(max: CalendarDate | null | undefined) {
    this.maxDate.set(isValidDate(max) ? (max as CalendarDate) : null);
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
  readonly selection = computed(() => {
    const value = this.current();
    if (this.isRange()) {
      const range =
        value && typeof value === 'object' ? value : { start: null, end: null };
      const start = isValidDate(range.start) ? range.start : null;
      const end = start && isValidDate(range.end) ? range.end : null;
      return { start, end };
    }
    const day = typeof value === 'string' && isValidDate(value) ? value : null;
    return { start: day, end: day };
  });

  /** Names of the days of the week, in the order of the columns. */
  readonly weekdays = computed(() => {
    const locale = this.i18n.locale();
    // 2026-11-29 is a Sunday: count the days of the week from there.
    const sunday = '2026-11-29';
    return Array.from({ length: 7 }, (_, index) => {
      const date = addDays(sunday, (this.weekStart() + index) % 7);
      return {
        short: weekdayName(date, locale, 'short'),
        long: weekdayName(date, locale, 'long'),
      };
    });
  });

  /** Weeks of the month shown, with the state of each day. */
  readonly weeks = computed(() => {
    const locale = this.i18n.locale();
    const today = todayDate();
    const { year, month } = yearMonth(this.shownMonth());
    const { start, end } = this.selection();
    const [rangeFrom, rangeTo] = this.rangeBounds();
    return monthWeeks(this.shownMonth(), this.weekStart()).map((week) => {
      const thursday =
        week.find((date) => weekday(date) === 4) ?? (week[3] as CalendarDate);
      return {
        number: isoWeek(thursday),
        days: week.map<CalendarDayCell>((date) => {
          const parts = yearMonth(date);
          const inRange =
            !!rangeFrom && !!rangeTo && date > rangeFrom && date < rangeTo;
          return {
            date,
            day: Number(date.slice(8)),
            label: dateLabel(date, locale),
            outside: parts.year !== year || parts.month !== month,
            today: date === today,
            disabled: this.isDisabled(date),
            selected: date === start || date === end,
            rangeStart:
              !!rangeTo && rangeFrom !== rangeTo && date === rangeFrom,
            rangeEnd: !!rangeFrom && rangeFrom !== rangeTo && date === rangeTo,
            inRange,
          };
        }),
      };
    });
  });

  /** Months of the year shown, in rows. */
  readonly monthRows = computed(() => {
    const locale = this.i18n.locale();
    const { year } = yearMonth(this.shownMonth());
    const today = startOfMonth(todayDate());
    const chosen = this.selection().start;
    const picks = Array.from({ length: 12 }, (_, index) => {
      const date = toDate(year, index + 1, 1);
      return {
        date,
        label: monthName(date, locale, 'short'),
        selected: !!chosen && startOfMonth(chosen) === date,
        current: date === today,
        disabled: this.isMonthDisabled(date),
      } satisfies CalendarPickCell;
    });
    return this.toRows(picks);
  });

  /** Years of the page shown, in rows. */
  readonly yearRows = computed(() => {
    const first = this.firstYearOfPage();
    const today = yearMonth(todayDate()).year;
    const chosen = this.selection().start;
    const picks = Array.from({ length: YEARS_PER_PAGE }, (_, index) => {
      const year = first + index;
      return {
        date: toDate(year, 1, 1),
        label: String(year),
        selected: !!chosen && yearMonth(chosen).year === year,
        current: year === today,
        disabled: this.isYearDisabled(year),
      } satisfies CalendarPickCell;
    });
    return this.toRows(picks);
  });

  /** Rows of the view of the months or of the years. */
  readonly pickRows = computed(() =>
    this.view() === 'months' ? this.monthRows() : this.yearRows(),
  );

  /** Texts in the current language. */
  get texts(): OhmyuiMessages['calendar'] {
    return this.i18n.messages().calendar;
  }

  /** Title of the page: the month, the year or the years shown. */
  get title(): string {
    const shown = this.shownMonth();
    switch (this.view()) {
      case 'days':
        return monthTitle(shown, this.i18n.locale());
      case 'months':
        return String(yearMonth(shown).year);
      default: {
        const first = this.firstYearOfPage();
        return `${first} – ${first + YEARS_PER_PAGE - 1}`;
      }
    }
  }

  /** Label of the title button, which opens the next view. */
  get titleLabel(): string {
    const pattern =
      this.view() === 'days' ? this.texts.chooseMonth : this.texts.chooseYear;
    return interpolate(pattern, { title: this.title });
  }

  /** Label of the button to the previous page. */
  get previousLabel(): string {
    if (this.view() === 'days') return this.texts.previousMonth;
    if (this.view() === 'months') return this.texts.previousYear;
    return this.texts.previousYears;
  }

  /** Label of the button to the next page. */
  get nextLabel(): string {
    if (this.view() === 'days') return this.texts.nextMonth;
    if (this.view() === 'months') return this.texts.nextYear;
    return this.texts.nextYears;
  }

  /** Whether the previous page has no day that can be chosen. */
  get previousDisabled(): boolean {
    const min = this.minDate();
    if (this.disabled) return true;
    if (!min) return false;
    return this.pageStart() <= min;
  }

  /** Whether the next page has no day that can be chosen. */
  get nextDisabled(): boolean {
    const max = this.maxDate();
    if (this.disabled) return true;
    if (!max) return false;
    return this.pageEnd() >= max;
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
    const chosen = this.selection().start;
    const shown =
      chosen ??
      (isValidDate(this.defaultMonth) ? this.defaultMonth : null) ??
      clampDate(todayDate(), this.minDate(), this.maxDate());
    this.view.set('days');
    this.shownMonth.set(startOfMonth(shown as CalendarDate));
    this.announcedMonth = this.shownMonth();
    this.focusedDate.set(shown as CalendarDate);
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
    if (!this.isRange()) {
      this.commit(date);
      return;
    }
    const { start, end } = this.selection();
    if (!start || end) {
      this.commit({ start: date, end: null });
    } else {
      this.commit(
        date < start ? { start: date, end: start } : { start, end: date },
      );
    }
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
    const day = Number(this.focusedDate().slice(8));
    const { year, month } = yearMonth(pick.date);
    if (this.view() === 'months') {
      this.view.set('days');
      this.setFocused(this.dayIn(year, month, day));
    } else {
      this.view.set('months');
      const focusedMonth = yearMonth(this.focusedDate()).month;
      this.setFocused(this.dayIn(year, focusedMonth, day));
    }
    this.focus();
  }

  /** Keys of the grid and of the views of months and years. */
  onKeydown(event: KeyboardEvent): void {
    const target = event.target as HTMLElement | null;
    if (!target?.closest('.ohmyui-calendar__cell') || this.disabled) return;
    const step = this.keyStep(event);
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

  /**
   * Whether a month or a year has the focus place in its view.
   *
   * @param pick The month or the year.
   */
  isFocusedPick(pick: CalendarPickCell): boolean {
    const focused = yearMonth(this.focusedDate());
    const { year, month } = yearMonth(pick.date);
    return this.view() === 'months'
      ? year === focused.year && month === focused.month
      : year === focused.year;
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
    const min = this.minDate();
    const max = this.maxDate();
    if ((min && date < min) || (max && date > max)) return true;
    return this.disabledFn()?.(date) ?? false;
  }

  /** Sets the value and emits it. */
  private commit(value: CalendarValue): void {
    this.current.set(value);
    this.lastEmitted = value;
    this.onChange(value);
    this.valueChange.emit(value);
  }

  /**
   * First and last day of the range drawn on the grid: the chosen range,
   * or while the end is missing, the range up to the day under the pointer
   * or with the focus.
   */
  private rangeBounds(): [CalendarDate | null, CalendarDate | null] {
    if (!this.isRange()) return [null, null];
    const { start, end } = this.selection();
    if (!start) return [null, null];
    const other = end ?? this.hoverDate() ?? this.focusedDate();
    return other < start ? [other, start] : [start, other];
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
    const view = this.view();
    const months =
      view === 'days' ? 1 : view === 'months' ? 12 : 12 * YEARS_PER_PAGE;
    this.setFocused(addMonths(this.focusedDate(), direction * months));
  }

  /**
   * Day where a key moves the focus, or null for a key that does not move
   * it.
   */
  private keyStep(event: KeyboardEvent): CalendarDate | null {
    const date = this.focusedDate();
    const view = this.view();
    if (view === 'days') {
      switch (event.key) {
        case 'ArrowLeft':
          return addDays(date, -1);
        case 'ArrowRight':
          return addDays(date, 1);
        case 'ArrowUp':
          return addDays(date, -7);
        case 'ArrowDown':
          return addDays(date, 7);
        case 'Home':
          return startOfWeek(date, this.weekStart());
        case 'End':
          return addDays(startOfWeek(date, this.weekStart()), 6);
        case 'PageUp':
          return addMonths(date, event.shiftKey ? -12 : -1);
        case 'PageDown':
          return addMonths(date, event.shiftKey ? 12 : 1);
      }
      return null;
    }
    const unit = view === 'months' ? 1 : 12;
    const pageSize = view === 'months' ? 12 : 12 * YEARS_PER_PAGE;
    const firstOfPage =
      view === 'months'
        ? toDate(yearMonth(date).year, 1, 1)
        : toDate(this.firstYearOfPage(), 1, 1);
    switch (event.key) {
      case 'ArrowLeft':
        return addMonths(date, -unit);
      case 'ArrowRight':
        return addMonths(date, unit);
      case 'ArrowUp':
        return addMonths(date, -unit * PICKS_PER_ROW);
      case 'ArrowDown':
        return addMonths(date, unit * PICKS_PER_ROW);
      case 'Home':
        return this.sameDay(firstOfPage, date);
      case 'End':
        return this.sameDay(addMonths(firstOfPage, pageSize - unit), date);
      case 'PageUp':
        return addMonths(date, -pageSize);
      case 'PageDown':
        return addMonths(date, pageSize);
    }
    return null;
  }

  /** The day of `date` in the month of `month`, or its last day. */
  private sameDay(month: CalendarDate, date: CalendarDate): CalendarDate {
    const { year, month: monthNumber } = yearMonth(month);
    return this.dayIn(year, monthNumber, Number(date.slice(8)));
  }

  /** A day of a month, or its last day when the month is shorter. */
  private dayIn(year: number, month: number, day: number): CalendarDate {
    return toDate(year, month, Math.min(day, daysInMonth(year, month)));
  }

  /** First year of the page of the view of the years. */
  private firstYearOfPage(): number {
    const { year } = yearMonth(this.shownMonth());
    return year - (((year % YEARS_PER_PAGE) + YEARS_PER_PAGE) % YEARS_PER_PAGE);
  }

  /** First day of the page shown. */
  private pageStart(): CalendarDate {
    const view = this.view();
    const { year } = yearMonth(this.shownMonth());
    if (view === 'days') return this.shownMonth();
    if (view === 'months') return toDate(year, 1, 1);
    return toDate(this.firstYearOfPage(), 1, 1);
  }

  /** Last day of the page shown. */
  private pageEnd(): CalendarDate {
    const view = this.view();
    const { year } = yearMonth(this.shownMonth());
    if (view === 'days') return addDays(addMonths(this.shownMonth(), 1), -1);
    if (view === 'months') return toDate(year, 12, 31);
    return toDate(this.firstYearOfPage() + YEARS_PER_PAGE - 1, 12, 31);
  }

  /** Whether no day of a month can be chosen because of the limits. */
  private isMonthDisabled(month: CalendarDate): boolean {
    const min = this.minDate();
    const max = this.maxDate();
    const last = addDays(addMonths(month, 1), -1);
    return (!!min && last < min) || (!!max && month > max);
  }

  /** Whether no day of a year can be chosen because of the limits. */
  private isYearDisabled(year: number): boolean {
    const min = this.minDate();
    const max = this.maxDate();
    return (
      (!!min && toDate(year, 12, 31) < min) ||
      (!!max && toDate(year, 1, 1) > max)
    );
  }

  /** Cells in rows of the views of months and years. */
  private toRows(picks: CalendarPickCell[]): CalendarPickCell[][] {
    const rows: CalendarPickCell[][] = [];
    for (let index = 0; index < picks.length; index += PICKS_PER_ROW) {
      rows.push(picks.slice(index, index + PICKS_PER_ROW));
    }
    return rows;
  }
}
