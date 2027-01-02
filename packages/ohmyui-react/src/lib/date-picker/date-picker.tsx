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

import { useState } from 'react';
import { Calendar as CalendarIcon } from 'lucide-react';
import {
  calendarSelection,
  dateButtonName,
  dateFormatText,
  firstTypedDate,
  formatDates,
  parseDates,
  type CalendarDate,
  type CalendarRange,
  type CalendarValue,
  type CalendarWeekday,
} from '@ohmyopensource/ohmyui-core-js';
import {
  CalendarPanel,
  focusCalendar,
  type CalendarPanelProps,
  type OhmyuiCalendarSize,
} from '../calendar/calendar-panel.js';
import { DateFields } from '../calendar/date-fields.js';
import { useFieldValue } from '../field/field.js';
import { useOhmyuiI18n } from '../i18n/i18n.js';
import {
  PickerField,
  type PickerAppearance,
  type PickerProps,
  type PickerSize,
  type PickerStatus,
  type PickerVariant,
} from '../picker/picker-field.js';

/**
 * Value of a date picker: a day as `YYYY-MM-DD`, `{ start, end }` with
 * `range`, or null.
 */
export type OhmyuiDatePickerValue = CalendarValue;
/** Color of the focused field and of the chosen days. */
export type OhmyuiDatePickerVariant = PickerVariant;
/** Look of the field: a border, a filled background, or neither until hover. */
export type OhmyuiDatePickerAppearance = PickerAppearance;
/** Size of a date picker. */
export type OhmyuiDatePickerSize = PickerSize;
/** Validation state of a date picker, set by its messages. */
export type OhmyuiDatePickerStatus = PickerStatus;

/** Props of every date picker. */
interface DatePickerBaseProps extends PickerProps {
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
  /**
   * Key of the chosen day in the form data, as `YYYY-MM-DD` in every language;
   * with `range`, the days are sent as `<name>-start` and `<name>-end`.
   * Nothing is sent without a value.
   */
  name?: string;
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
export type OhmyuiDatePickerProps = DatePickerBaseProps &
  (DatePickerSingleProps | DatePickerRangeProps);

/** Size of the calendar for each size of the field. */
const CALENDAR_SIZES: Record<OhmyuiDatePickerSize, OhmyuiCalendarSize> = {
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
export function OhmyuiDatePicker(props: OhmyuiDatePickerProps) {
  const {
    range = false,
    min = null,
    max = null,
    isDateDisabled = null,
    firstDayOfWeek,
    showWeekNumbers,
    defaultMonth,
    value,
    defaultValue = null,
    name = '',
    ...field
  } = props;
  const { variant, size = 'md', disabled = false } = field;
  const { locale, messages } = useOhmyuiI18n();
  const texts = messages.datePicker;
  const [current, setOwnValue] = useFieldValue<CalendarValue>(
    value,
    defaultValue,
  );
  const selection = calendarSelection(current, range);

  /** Sets the value and passes it to the application when it changes. */
  function change(next: CalendarValue): void {
    const nextKey = JSON.stringify(calendarSelection(next, range));
    if (nextKey === JSON.stringify(selection)) return;
    setOwnValue(next);
    if (props.range) {
      if (typeof next !== 'string') props.onValueChange?.(next);
    } else if (typeof next === 'string' || next === null) {
      props.onValueChange?.(next);
    }
  }

  /** Takes the typed days, when they can be chosen. */
  function read(text: string): void {
    const typed = parseDates(text, range, locale, { min, max, isDateDisabled });
    if (typed || !text) change(typed);
  }

  return (
    <PickerField
      {...field}
      block="ohmyui-date-picker"
      icon={<CalendarIcon aria-hidden="true" />}
      names={{
        choose: range ? texts.chooseRange : texts.choose,
        toggle: dateButtonName(current, range, texts, locale),
        clear: texts.clear,
        format: dateFormatText(texts.format, range),
      }}
      formatted={formatDates(current, range, locale)}
      fields={
        <DateFields
          name={disabled ? '' : name}
          selection={selection}
          range={range}
        />
      }
      onRead={read}
      onShow={focusCalendar}
      onReset={() => setOwnValue(defaultValue)}
    >
      {({ draft, dropDraft, close }) => (
        <DateDialog
          value={current}
          onValueChange={(next) => {
            dropDraft();
            change(next);
            close(true);
          }}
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
        />
      )}
    </PickerField>
  );
}

/**
 * Calendar of the dialog. It keeps a range whose last day is not chosen yet,
 * and drops it when the dialog closes or a new value comes from outside.
 */
function DateDialog({ value, onValueChange, ...calendar }: CalendarPanelProps) {
  const { range = false } = calendar;
  /** Range whose last day is not chosen yet, or null. */
  const [pending, setPending] = useState<CalendarValue>(null);
  const valueKey = JSON.stringify(calendarSelection(value, range));
  const [lastKey, setLastKey] = useState(valueKey);
  if (valueKey !== lastKey) {
    setLastKey(valueKey);
    setPending(null);
  }

  return (
    <CalendarPanel
      {...calendar}
      value={pending ?? value}
      onValueChange={(next) => {
        if (calendarSelection(next, range).end) onValueChange(next);
        else setPending(next);
      }}
    />
  );
}
