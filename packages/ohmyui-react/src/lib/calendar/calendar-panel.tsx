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
 * @file calendar-panel.tsx
 * @description Grid of the days, the months and the years that Calendar and
 * the date pickers share: the header with the buttons to the other pages, the
 * keys, the focus and the preview of a range. The component that uses it keeps
 * the value. It is not part of the public API.
 */

'use client';

import {
  createElement,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
  type Ref,
} from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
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
  firstDayOfWeek as localeFirstDay,
  isDateAllowed,
  pickCalendarDate,
  startOfMonth,
  todayDate,
  turnCalendarPage,
  validDate,
  weekNames,
  type CalendarDate,
  type CalendarPickCell,
  type CalendarValue,
  type CalendarView,
  type CalendarWeekday,
} from '@ohmyopensource/ohmyui-core-js';
import { useOhmyuiI18n } from '../i18n/i18n.js';
import { classNames } from '../utils/class-names.js';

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

/** Props of CalendarPanel. */
export interface CalendarPanelProps {
  /** Chosen day, or range of days with `range`. */
  value: CalendarValue;
  /** Called with the value when the user chooses a day. */
  onValueChange: (value: CalendarValue) => void;
  /** Whether the calendar chooses a range of days. */
  range?: boolean;
  /** Earliest day that can be chosen. */
  min?: CalendarDate | null;
  /** Latest day that can be chosen. */
  max?: CalendarDate | null;
  /** Function that tells which days cannot be chosen. */
  isDateDisabled?: ((date: CalendarDate) => boolean) | null;
  /** Day on which the weeks start; null for the one of the language. */
  firstDayOfWeek?: CalendarWeekday | null;
  /** Whether the weeks show their number of the year. */
  showWeekNumbers?: boolean;
  /** Color of the chosen days and of the focus ring. */
  variant?: CalendarVariant;
  /** Size of the days. */
  size?: CalendarSize;
  /** Whether the calendar has a border and a background of its own. */
  bordered?: boolean;
  /** Whether no day can be chosen. */
  disabled?: boolean;
  /** Name of the calendar for screen readers. */
  ariaLabel?: string;
  /** Month shown when no day is chosen; the current month when null. */
  defaultMonth?: CalendarDate | null;
  /** Day to go to when it changes, such as the one typed in a field. */
  typedDate?: CalendarDate | null;
  /** Called with the first day of the month shown after the user moves. */
  onMonthChange?: (month: CalendarDate) => void;
  /** Button to the previous page, which is always there. */
  buttonRef?: Ref<HTMLButtonElement>;
  /** Group of the calendar. */
  ref?: Ref<HTMLDivElement>;
  /** Hidden fields of a form. */
  children?: ReactNode;
}

/** Subscription to the day of today, which does not tell its changes. */
const noChanges = () => () => undefined;

/** Today on a server, which does not know the time zone of the user. */
const noToday = () => null;

/** Day in the Tab order of the page, or the month or the year. */
const FOCUS_PLACE = '.ohmyui-calendar__cell [tabindex="0"]';

/**
 * Moves the focus to the day in the Tab order of a calendar.
 *
 * @param container Element that contains the calendar.
 */
export function focusCalendar(container: Element | null): void {
  container?.querySelector<HTMLElement>(FOCUS_PLACE)?.focus();
}

/**
 * Grid of a month to choose a day or a range of days, with the views of the
 * months and the years. One day is in the Tab order; when a new value comes
 * from outside, the grid goes to its month.
 */
export function CalendarPanel({
  value,
  onValueChange,
  range = false,
  min = null,
  max = null,
  isDateDisabled = null,
  firstDayOfWeek = null,
  showWeekNumbers = false,
  variant = 'primary',
  size = 'md',
  bordered = false,
  disabled = false,
  ariaLabel = '',
  defaultMonth = null,
  typedDate = null,
  onMonthChange,
  buttonRef,
  ref,
  children,
}: CalendarPanelProps) {
  const { locale, messages } = useOhmyuiI18n();
  const texts = messages.calendar;
  const titleId = `ohmyui-calendar-${useId()}-title`;
  const root = useRef<HTMLElement>(null);
  const today = useSyncExternalStore<CalendarDate | null>(
    noChanges,
    todayDate,
    noToday,
  );

  const limits = {
    min: validDate(min),
    max: validDate(max),
    isDateDisabled,
  };
  const weekStart = firstDayOfWeek ?? localeFirstDay(locale);
  const selection = calendarSelection(value, range);

  const [view, setView] = useState<CalendarView>('days');
  /** Day with the focus, the one in the Tab order; its month is shown. */
  const [focused, setFocused] = useState(() =>
    calendarStart(selection, defaultMonth, todayDate(), limits),
  );
  /** Last month that the days showed, to tell the application only the new. */
  const [lastMonth, setLastMonth] = useState(() => startOfMonth(focused));
  /** Day under the pointer, which previews the end of a range. */
  const [hovered, setHovered] = useState<CalendarDate | null>(null);

  /** Goes to a day without telling the application. */
  function show(date: CalendarDate): void {
    setFocused(date);
    setLastMonth(startOfMonth(date));
  }

  const valueKey = JSON.stringify([selection, range, defaultMonth]);
  const [lastKey, setLastKey] = useState(valueKey);
  if (valueKey !== lastKey) {
    setLastKey(valueKey);
    // The day that the user has just chosen is already in its place.
    if (focused !== selection.start && focused !== selection.end) {
      setView('days');
      show(calendarStart(selection, defaultMonth, todayDate(), limits));
    }
  }
  const [lastTyped, setLastTyped] = useState(typedDate);
  if (typedDate !== lastTyped) {
    setLastTyped(typedDate);
    if (typedDate) show(clampDate(typedDate, limits.min, limits.max));
  }

  /** Number of times that the user moved the focus in the grid. */
  const [focusMoves, setFocusMoves] = useState(0);
  useLayoutEffect(() => {
    if (focusMoves > 0) focusCalendar(root.current);
  }, [focusMoves]);

  /** Moves the focus to the day in the Tab order after the next render. */
  function focusGrid(): void {
    setFocusMoves((moves) => moves + 1);
  }

  /**
   * Gives the focus place to a day within the limits and shows its month.
   *
   * @param date The day.
   * @param nextView View where the day shows.
   */
  function goTo(date: CalendarDate, nextView = view): void {
    const day = clampDate(date, limits.min, limits.max);
    const month = startOfMonth(day);
    setFocused(day);
    if (nextView !== 'days' || month === lastMonth) return;
    setLastMonth(month);
    onMonthChange?.(month);
  }

  /** Goes to the page before or after the one shown. */
  function turnPage(direction: 1 | -1): void {
    goTo(turnCalendarPage(view, focused, direction));
  }

  /** Opens the view of the months, then the view of the years. */
  function zoomOut(): void {
    setView(view === 'days' ? 'months' : 'years');
    focusGrid();
  }

  /** Chooses a day. */
  function select(date: CalendarDate): void {
    if (disabled || !isDateAllowed(date, limits)) return;
    goTo(date);
    focusGrid();
    setHovered(null);
    onValueChange(range ? extendRange(selection, date) : date);
  }

  /** Chooses a month or a year and goes back to the view below. */
  function pick(cell: CalendarPickCell): void {
    if (disabled || cell.disabled) return;
    const nextView = view === 'months' ? 'days' : 'months';
    setView(nextView);
    goTo(pickCalendarDate(view, cell.date, focused), nextView);
    focusGrid();
  }

  /** Keys of the days, the months and the years. */
  function handleKeyDown(event: KeyboardEvent<HTMLElement>): void {
    const target = event.target;
    if (disabled || !(target instanceof Element)) return;
    if (!target.closest('.ohmyui-calendar__cell')) return;
    const date = calendarKeyDate(
      view,
      focused,
      event.key,
      event.shiftKey,
      weekStart,
    );
    if (date === null) return;
    event.preventDefault();
    goTo(date);
    focusGrid();
  }

  /** Previews the end of a range under the pointer. */
  function handleMouseOver(event: MouseEvent<HTMLElement>): void {
    if (!range || view !== 'days') return;
    const target = event.target;
    const day = target instanceof Element && target.closest('[data-date]');
    setHovered(day ? day.getAttribute('data-date') : null);
  }

  const title = calendarTitle(view, focused, locale);
  const labels = calendarLabels(view, title, texts);
  const pages = calendarPages(view, focused, limits);
  const page = { focused, selection, today, limits, locale };
  const classes = classNames({
    'ohmyui-calendar': true,
    [`ohmyui-calendar--${size}`]: true,
    [`ohmyui-calendar--${variant}`]: true,
    'ohmyui-calendar--bordered': bordered,
    'ohmyui-calendar--week-numbers': showWeekNumbers,
    'ohmyui-calendar--disabled': disabled,
  });

  let grid: ReactNode;
  if (view === 'days') {
    grid = (
      <table
        className="ohmyui-calendar__grid"
        role="grid"
        aria-labelledby={titleId}
      >
        <thead>
          <tr>
            <th
              className="ohmyui-calendar__week-number"
              scope="col"
              hidden={!showWeekNumbers}
            >
              <span className="ohmyui-calendar__hidden">{texts.week}</span>
            </th>
            {weekNames(weekStart, locale).map((name) => (
              <th
                key={name.long}
                className="ohmyui-calendar__weekday"
                scope="col"
                abbr={name.long}
              >
                {name.short}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {calendarWeeks(page, weekStart, hovered ?? focused).map(
            (week, index) => (
              <tr key={index}>
                <th
                  className="ohmyui-calendar__week-number"
                  scope="row"
                  hidden={!showWeekNumbers}
                >
                  {week.number}
                </th>
                {week.days.map((cell) => (
                  <td
                    key={cell.date}
                    className={classNames({
                      'ohmyui-calendar__cell': true,
                      'ohmyui-calendar__cell--in-range': cell.inRange,
                      'ohmyui-calendar__cell--range-start': cell.rangeStart,
                      'ohmyui-calendar__cell--range-end': cell.rangeEnd,
                    })}
                    role="gridcell"
                    aria-selected={cell.selected || undefined}
                  >
                    <button
                      className={classNames({
                        'ohmyui-calendar__day': true,
                        'ohmyui-calendar__day--outside': cell.outside,
                        'ohmyui-calendar__day--today': cell.today,
                        'ohmyui-calendar__day--selected': cell.selected,
                      })}
                      type="button"
                      data-date={cell.date}
                      tabIndex={cell.date === focused ? 0 : -1}
                      aria-label={cell.label}
                      aria-current={cell.today ? 'date' : undefined}
                      aria-disabled={cell.disabled || disabled || undefined}
                      onClick={() => select(cell.date)}
                    >
                      {cell.day}
                    </button>
                  </td>
                ))}
              </tr>
            ),
          )}
        </tbody>
      </table>
    );
  } else {
    grid = (
      <div
        className="ohmyui-calendar__picks"
        role="grid"
        aria-labelledby={titleId}
      >
        {calendarPicks(view, page).map((row, index) => (
          <div key={index} className="ohmyui-calendar__row" role="row">
            {row.map((cell) => (
              <div
                key={cell.date}
                className="ohmyui-calendar__cell"
                role="gridcell"
                aria-selected={cell.selected || undefined}
              >
                <button
                  className={classNames({
                    'ohmyui-calendar__pick': true,
                    'ohmyui-calendar__pick--today': cell.current,
                    'ohmyui-calendar__pick--selected': cell.selected,
                  })}
                  type="button"
                  tabIndex={cell.focused ? 0 : -1}
                  aria-current={cell.current ? 'date' : undefined}
                  aria-disabled={cell.disabled || disabled || undefined}
                  onClick={() => pick(cell)}
                >
                  {cell.label}
                </button>
              </div>
            ))}
          </div>
        ))}
      </div>
    );
  }

  return createElement(
    'ohmyui-calendar',
    {
      ref: root,
      onKeyDown: handleKeyDown,
      onMouseOver: handleMouseOver,
      onMouseLeave: () => setHovered(null),
    },
    <div
      ref={ref}
      className={classes}
      role="group"
      aria-label={ariaLabel || undefined}
    >
      <div className="ohmyui-calendar__header">
        <button
          ref={buttonRef}
          className="ohmyui-calendar__nav"
          type="button"
          disabled={disabled || !pages.previous}
          aria-label={labels.previous}
          onClick={() => turnPage(-1)}
        >
          <ChevronLeft aria-hidden="true" />
        </button>
        {view === 'years' ? (
          <span className="ohmyui-calendar__title">{title}</span>
        ) : (
          <button
            className="ohmyui-calendar__title ohmyui-calendar__title--button"
            type="button"
            disabled={disabled}
            aria-label={labels.title}
            onClick={zoomOut}
          >
            {title}
          </button>
        )}
        <button
          className="ohmyui-calendar__nav"
          type="button"
          disabled={disabled || !pages.next}
          aria-label={labels.next}
          onClick={() => turnPage(1)}
        >
          <ChevronRight aria-hidden="true" />
        </button>
      </div>
      <span className="ohmyui-calendar__hidden" aria-live="polite" id={titleId}>
        {title}
      </span>
      {grid}
      {children}
    </div>,
  );
}
