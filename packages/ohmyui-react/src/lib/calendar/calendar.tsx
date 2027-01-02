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
 * @file calendar.tsx
 * @description Calendar (`ohmyui-calendar`): the grid of a month to choose a
 * day or a range of days, with views of the months and the years, limits,
 * disabled days, week numbers and the first day of the week of the current
 * language, in seven colors and three sizes, controlled or keeping its own
 * value. It renders the same HTML as CalendarComponent of the Angular library.
 */

'use client';

import { useRef, type Ref } from 'react';
import {
  calendarSelection,
  type CalendarDate,
  type CalendarRange,
  type CalendarValue,
  type CalendarWeekday,
} from '@ohmyopensource/ohmyui-core-js';
import { useFieldValue, useFormReset } from '../field/field.js';
import {
  CalendarPanel,
  type OhmyuiCalendarSize,
  type OhmyuiCalendarVariant,
} from './calendar-panel.js';
import { DateFields } from './date-fields.js';

export type {
  CalendarDate as OhmyuiCalendarDate,
  CalendarRange as OhmyuiCalendarRange,
  CalendarValue as OhmyuiCalendarValue,
  CalendarWeekday as OhmyuiCalendarWeekday,
} from '@ohmyopensource/ohmyui-core-js';
export type {
  OhmyuiCalendarSize,
  OhmyuiCalendarVariant,
} from './calendar-panel.js';

/** Props of every calendar. */
interface CalendarBaseProps {
  /** Earliest day that can be chosen, as `YYYY-MM-DD`. */
  min?: CalendarDate | null;
  /** Latest day that can be chosen, as `YYYY-MM-DD`. */
  max?: CalendarDate | null;
  /** Function that tells which days cannot be chosen, such as holidays. */
  isDateDisabled?: ((date: CalendarDate) => boolean) | null;
  /**
   * Day on which the weeks start, from 0 for Sunday; the day of the current
   * language when left out.
   */
  firstDayOfWeek?: CalendarWeekday | null;
  /** Whether the weeks show their number of the year (ISO 8601). */
  showWeekNumbers?: boolean;
  /** Color of the chosen days and of the focus ring. */
  variant?: OhmyuiCalendarVariant;
  /** Size of the days. */
  size?: OhmyuiCalendarSize;
  /** Whether the calendar has a border and a background of its own. */
  bordered?: boolean;
  /** Whether no day can be chosen. */
  disabled?: boolean;
  /** Name of the calendar for screen readers, such as "Delivery date". */
  ariaLabel?: string;
  /** Month shown when no day is chosen; the current month when left out. */
  defaultMonth?: CalendarDate | null;
  /**
   * Key of the chosen day in the form data, as `YYYY-MM-DD`; with `range`, the
   * days are sent as `<name>-start` and `<name>-end`. Nothing is sent without
   * a value.
   */
  name?: string;
  /** Called with the first day of the month shown after the user moves. */
  onMonthChange?: (month: CalendarDate) => void;
  /** Group of the calendar. */
  ref?: Ref<HTMLDivElement>;
}

/** Value and callback of a calendar of one day. */
interface CalendarSingleProps {
  /** Whether the calendar chooses a range of days. */
  range?: false;
  /**
   * Chosen day as `YYYY-MM-DD`, or `null` when none is chosen, set by the
   * application together with `onValueChange`. Leave it out to let the
   * calendar keep its value.
   */
  value?: CalendarDate | null;
  /**
   * Day chosen at the start when `value` is left out. The reset of the form
   * brings the calendar back to it.
   */
  defaultValue?: CalendarDate | null;
  /** Called with the day that the user chooses. */
  onValueChange?: (value: CalendarDate) => void;
}

/** Value and callback of a calendar with `range`. */
interface CalendarRangeProps {
  /** Whether the calendar chooses a range of days. */
  range: true;
  /**
   * Chosen range as `{ start, end }`, or `null` when none is chosen, set by
   * the application together with `onValueChange`. Leave it out to let the
   * calendar keep its value.
   */
  value?: CalendarRange | null;
  /**
   * Range chosen at the start when `value` is left out. The reset of the form
   * brings the calendar back to it.
   */
  defaultValue?: CalendarRange | null;
  /**
   * Called with the range at each day that the user chooses; `end` is `null`
   * after the first one.
   */
  onValueChange?: (value: CalendarRange) => void;
}

/** Props of Calendar. With `range` the value is `{ start, end }`. */
export type OhmyuiCalendarProps = CalendarBaseProps &
  (CalendarSingleProps | CalendarRangeProps);

/**
 * Grid of a month to choose a day, or a range of days with `range`. It follows
 * the grid of the WAI-ARIA date picker: one day is in the Tab order, the
 * arrows move by day and week, Home and End to the ends of the week, Page Up
 * and Page Down by month, with Shift by year, and Enter or Space chooses. The
 * title opens the views of the months and the years. Names of months and days,
 * labels and the first day of the week follow the current language.
 */
export function OhmyuiCalendar(props: OhmyuiCalendarProps) {
  const {
    range = false,
    min,
    max,
    isDateDisabled,
    firstDayOfWeek,
    showWeekNumbers,
    variant,
    size,
    bordered,
    disabled = false,
    ariaLabel,
    defaultMonth,
    name = '',
    value,
    defaultValue = null,
    onMonthChange,
    ref,
  } = props;
  const button = useRef<HTMLButtonElement>(null);
  const [current, setOwnValue] = useFieldValue<CalendarValue>(
    value,
    defaultValue,
  );
  useFormReset(button, () => setOwnValue(defaultValue));

  /** Keeps the value and passes it to the application. */
  function handleValueChange(next: CalendarValue): void {
    setOwnValue(next);
    if (next === null) return;
    if (typeof next === 'string') {
      if (!props.range) props.onValueChange?.(next);
    } else if (props.range) {
      props.onValueChange?.(next);
    }
  }

  return (
    <CalendarPanel
      value={current}
      onValueChange={handleValueChange}
      range={range}
      min={min}
      max={max}
      isDateDisabled={isDateDisabled}
      firstDayOfWeek={firstDayOfWeek}
      showWeekNumbers={showWeekNumbers}
      variant={variant}
      size={size}
      bordered={bordered}
      disabled={disabled}
      ariaLabel={ariaLabel}
      defaultMonth={defaultMonth}
      onMonthChange={onMonthChange}
      buttonRef={button}
      ref={ref}
    >
      <DateFields
        name={disabled ? '' : name}
        selection={calendarSelection(current, range)}
        range={range}
      />
    </CalendarPanel>
  );
}
