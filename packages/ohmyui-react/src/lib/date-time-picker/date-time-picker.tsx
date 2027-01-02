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
 * @file date-time-picker.tsx
 * @description DateTimePicker (`ohmyui-date-time-picker`): a text field for a
 * day and a time with a button that opens a dialog below the field, with a
 * calendar and the columns of the time. The day and the time can also be typed
 * in the format of the current language. It has a label, messages and a clear
 * button, in seven colors, three appearances and five sizes, controlled or
 * keeping its own value. It renders the same HTML as DateTimePickerComponent
 * of the Angular library.
 */

'use client';

import { useRef } from 'react';
import { CalendarClock } from 'lucide-react';
import {
  clockFormatText,
  currentDateTime,
  dateTimeButtonName,
  dateTimeDay,
  dateTimeFormatText,
  dateTimeOn,
  dateTimeOptions,
  formatClock,
  formatDateTime,
  hourCycleOf,
  joinDateTime,
  parseDateTime,
  splitDateTime,
  startClock,
  typedDateTimeDay,
  type CalendarDate,
  type CalendarWeekday,
  type ClockTime,
  type DateTimeRules,
} from '@ohmyopensource/ohmyui-core-js';
import {
  CalendarPanel,
  focusCalendar,
  type OhmyuiCalendarSize,
} from '../calendar/calendar-panel.js';
import { useFieldValue } from '../field/field.js';
import { useOhmyuiI18n } from '../i18n/i18n.js';
import {
  PickerActions,
  PickerField,
  type PickerAppearance,
  type PickerProps,
  type PickerSize,
  type PickerStatus,
  type PickerVariant,
} from '../picker/picker-field.js';
import {
  TimeColumns,
  scrollTimeColumns,
  type TimeColumnsSize,
} from '../time-picker/time-columns.js';
import type { OhmyuiTimePickerHourCycle } from '../time-picker/time-picker.js';

/**
 * Value of a date time picker: a day and a time of the device as
 * `YYYY-MM-DDTHH:mm`, or `YYYY-MM-DDTHH:mm:ss` with seconds, as the value of
 * an `<input type="datetime-local">`; or null.
 */
export type OhmyuiDateTimePickerValue = string | null;
/** Color of the focused field, of the chosen day and of the chosen time. */
export type OhmyuiDateTimePickerVariant = PickerVariant;
/** Look of the field: a border, a filled background, or neither until hover. */
export type OhmyuiDateTimePickerAppearance = PickerAppearance;
/** Size of a date time picker. */
export type OhmyuiDateTimePickerSize = PickerSize;
/** Validation state of a date time picker, set by its messages. */
export type OhmyuiDateTimePickerStatus = PickerStatus;

/** Props of DateTimePicker. */
export interface OhmyuiDateTimePickerProps extends PickerProps {
  /**
   * Chosen day and time as `YYYY-MM-DDTHH:mm`, or `YYYY-MM-DDTHH:mm:ss` with
   * `showSeconds`; `null` when none is chosen. The application sets it
   * together with `onValueChange`. Leave it out to let the date time picker
   * keep its value.
   */
  value?: OhmyuiDateTimePickerValue;
  /**
   * Day and time chosen at the start when `value` is left out. The reset of
   * the form brings the date time picker back to them.
   */
  defaultValue?: OhmyuiDateTimePickerValue;
  /** Earliest day and time that can be chosen. */
  min?: string | null;
  /** Latest day and time that can be chosen. */
  max?: string | null;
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
  /** Minutes between two times that can be chosen, counted from `:00`. */
  minuteStep?: number;
  /** Seconds between two times that can be chosen, with `showSeconds`. */
  secondStep?: number;
  /** Whether the time has seconds. */
  showSeconds?: boolean;
  /** Hours of the clock; those of the current language when left out. */
  hourCycle?: OhmyuiTimePickerHourCycle | null;
  /**
   * Time given to a day chosen before any time, as `HH:mm`; the current time
   * when left out.
   */
  defaultTime?: ClockTime | null;
  /**
   * Key of the day and the time in the form data, written as the value in
   * every language. Nothing is sent without a value.
   */
  name?: string;
  /** Called with the day and the time when the user changes them, or `null`. */
  onValueChange?: (value: OhmyuiDateTimePickerValue) => void;
}

/** Size of the calendar and of the columns for each size of the field. */
const PANEL_SIZES: Record<
  OhmyuiDateTimePickerSize,
  OhmyuiCalendarSize & TimeColumnsSize
> = {
  xs: 'sm',
  sm: 'sm',
  md: 'md',
  lg: 'md',
  xl: 'lg',
};

/**
 * Text field for a day and a time with a button that opens a dialog with a
 * calendar and, beside it, the columns of the hours, the minutes, the seconds
 * with `showSeconds` and AM or PM. Choosing a day or a time changes the value
 * at once and keeps the dialog open; Enter in the columns or Done closes it,
 * and Escape closes it and gives back the value it had when it opened. A day
 * chosen before a time takes `defaultTime`, or the current time. The day and
 * the time can also be typed in the format of the current language
 * (`12/07/2026, 2:30 PM` in English, `07/12/2026, 14:30` in Italian); a day
 * alone keeps the chosen time. `min` and `max` limit the days and, on their
 * days, the times. The value is a day and a time of the device, without a time
 * zone. An empty date time picker is `null`. It fills the width of its
 * container.
 */
export function OhmyuiDateTimePicker({
  value,
  defaultValue = null,
  min = null,
  max = null,
  isDateDisabled = null,
  firstDayOfWeek,
  showWeekNumbers,
  defaultMonth,
  minuteStep = 1,
  secondStep = 1,
  showSeconds = false,
  hourCycle = null,
  defaultTime = null,
  name = '',
  onValueChange,
  ...field
}: OhmyuiDateTimePickerProps) {
  const { variant, size = 'md', disabled = false } = field;
  const { locale, messages } = useOhmyuiI18n();
  const timeTexts = messages.timePicker;
  const [current, setOwnValue] = useFieldValue<OhmyuiDateTimePickerValue>(
    value,
    defaultValue,
  );
  /** Value that the picker had when the dialog opened. */
  const openedWith = useRef<OhmyuiDateTimePickerValue>(null);

  const rules: DateTimeRules = {
    min: splitDateTime(min),
    max: splitDateTime(max),
    isDateDisabled,
    minuteStep,
    secondStep,
    seconds: showSeconds,
  };
  const cycle = hourCycle ?? hourCycleOf(locale);
  const chosen = splitDateTime(current);
  const written = chosen && {
    date: chosen.date,
    time: formatClock(chosen.seconds, cycle, timeTexts, showSeconds),
  };

  /** Sets the value and passes it to the application when it changes. */
  function change(next: OhmyuiDateTimePickerValue): void {
    if (next === current) return;
    setOwnValue(next);
    onValueChange?.(next);
  }

  /** Takes a typed day and time, when they can be chosen. */
  function read(text: string): void {
    const typed = parseDateTime(
      text,
      chosen,
      defaultTime,
      rules,
      timeTexts,
      locale,
    );
    if (typed || !text) change(typed);
  }

  return (
    <PickerField
      {...field}
      block="ohmyui-date-time-picker"
      icon={<CalendarClock aria-hidden="true" />}
      names={{
        choose: messages.dateTimePicker.choose,
        toggle: dateTimeButtonName(written, messages.dateTimePicker, locale),
        clear: timeTexts.clear,
        format: dateTimeFormatText(
          messages.datePicker.format,
          clockFormatText(timeTexts, cycle, showSeconds),
        ),
      }}
      formatted={
        written ? formatDateTime(written.date, written.time, locale) : ''
      }
      fields={
        name && !disabled && chosen ? (
          <input
            type="hidden"
            name={name}
            value={joinDateTime(chosen.date, chosen.seconds, showSeconds)}
          />
        ) : null
      }
      onRead={read}
      onShow={(panel) => {
        openedWith.current = current;
        scrollTimeColumns(panel);
        focusCalendar(panel);
      }}
      onCancel={() => change(openedWith.current)}
      onReset={() => setOwnValue(defaultValue)}
    >
      {({ draft, dropDraft, close }) => {
        /** Day whose times the columns show. */
        const day = dateTimeDay(chosen, rules);
        const options = dateTimeOptions(day, rules);
        const start = startClock(defaultTime, options);
        const now = currentDateTime(rules);
        const choose = (next: OhmyuiDateTimePickerValue) => {
          if (next === null) return;
          dropDraft();
          change(next);
        };
        return (
          <>
            <div className="ohmyui-date-time-picker__body">
              <CalendarPanel
                value={chosen?.date ?? null}
                onValueChange={(date) => {
                  if (typeof date !== 'string') return;
                  choose(dateTimeOn(date, chosen?.seconds ?? start, rules));
                }}
                min={rules.min?.date}
                max={rules.max?.date}
                isDateDisabled={isDateDisabled}
                firstDayOfWeek={firstDayOfWeek}
                showWeekNumbers={showWeekNumbers}
                defaultMonth={defaultMonth}
                typedDate={
                  draft === null ? null : typedDateTimeDay(draft, locale)
                }
                variant={variant}
                size={PANEL_SIZES[size]}
              />
              <div className="ohmyui-date-time-picker__time">
                <TimeColumns
                  className="ohmyui-date-time-picker__columns"
                  fill
                  value={chosen?.seconds ?? null}
                  onValueChange={(seconds) =>
                    choose(joinDateTime(day, seconds, showSeconds))
                  }
                  onDone={() => close(true)}
                  start={start}
                  options={options}
                  cycle={cycle}
                  variant={variant}
                  size={PANEL_SIZES[size]}
                />
              </div>
            </div>
            <PickerActions
              block="ohmyui-date-time-picker"
              nowText={timeTexts.now}
              doneText={timeTexts.done}
              nowAllowed={now !== null}
              onNow={() => {
                choose(now);
                close(true);
              }}
              onDone={() => close(true)}
            />
          </>
        );
      }}
    </PickerField>
  );
}
