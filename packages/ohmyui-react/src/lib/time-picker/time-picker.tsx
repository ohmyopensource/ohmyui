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
 * @file time-picker.tsx
 * @description TimePicker (`ohmyui-time-picker`): a text field for a time of
 * the day with a button that opens a dialog below the field, with a column
 * for the hours, the minutes, the seconds and AM or PM. The time can also be
 * typed, in 12-hour or 24-hour form. It has a label, messages and a clear
 * button, in seven colors, three appearances and five sizes, controlled or
 * keeping its own value. It renders the same HTML as TimePickerComponent of
 * the Angular library.
 */

'use client';

import { useRef } from 'react';
import { Clock } from 'lucide-react';
import {
  clockFormatText,
  clockSeconds,
  clockText,
  currentClock,
  formatClock,
  hourCycleOf,
  interpolate,
  startClock,
  typedClock,
  type ClockHourCycle,
  type ClockTime,
} from '@ohmyopensource/ohmyui-core-js';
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
  focusTimeColumns,
  scrollTimeColumns,
  type TimeColumnsSize,
} from './time-columns.js';

export type { ClockTime as OhmyuiClockTime } from '@ohmyopensource/ohmyui-core-js';

/** Value of a time picker: a time as `HH:mm` or `HH:mm:ss`, or null. */
export type OhmyuiTimePickerValue = ClockTime | null;
/** Hours of the clock: 12, with AM and PM, or 24. */
export type OhmyuiTimePickerHourCycle = ClockHourCycle;
/** Color of the focused field and of the chosen options. */
export type OhmyuiTimePickerVariant = PickerVariant;
/** Look of the field: a border, a filled background, or neither until hover. */
export type OhmyuiTimePickerAppearance = PickerAppearance;
/** Size of a time picker. */
export type OhmyuiTimePickerSize = PickerSize;
/** Validation state of a time picker, set by its messages. */
export type OhmyuiTimePickerStatus = PickerStatus;

/** Props of TimePicker. */
export interface OhmyuiTimePickerProps extends PickerProps {
  /**
   * Chosen time as `HH:mm`, or `HH:mm:ss` with `showSeconds`; `null` when none
   * is chosen. The application sets it together with `onValueChange`. Leave it
   * out to let the time picker keep its value.
   */
  value?: OhmyuiTimePickerValue;
  /**
   * Time chosen at the start when `value` is left out. The reset of the form
   * brings the time picker back to it.
   */
  defaultValue?: OhmyuiTimePickerValue;
  /** Earliest time that can be chosen. */
  min?: ClockTime | null;
  /** Latest time that can be chosen. */
  max?: ClockTime | null;
  /** Minutes between two times that can be chosen, counted from `:00`. */
  minuteStep?: number;
  /** Seconds between two times that can be chosen, with `showSeconds`. */
  secondStep?: number;
  /** Whether the time has seconds. */
  showSeconds?: boolean;
  /** Hours of the clock; those of the current language when left out. */
  hourCycle?: OhmyuiTimePickerHourCycle | null;
  /**
   * Time that the dialog shows when no time is chosen; the current time when
   * left out.
   */
  defaultTime?: ClockTime | null;
  /**
   * Key of the time in the form data, in 24-hour form in every language.
   * Nothing is sent without a value.
   */
  name?: string;
  /** Called with the time when the user changes it, or `null`. */
  onValueChange?: (value: OhmyuiTimePickerValue) => void;
}

/** Size of the columns for each size of the field. */
const COLUMN_SIZES: Record<OhmyuiTimePickerSize, TimeColumnsSize> = {
  xs: 'sm',
  sm: 'sm',
  md: 'md',
  lg: 'md',
  xl: 'lg',
};

/**
 * Text field for a time of the day with a button that opens a dialog with a
 * column for each part of the time: the hours, the minutes, the seconds with
 * `showSeconds`, and AM or PM in the 12-hour clock of English. Each column is
 * a listbox: the arrows choose the next or the previous option at once, Left
 * and Right move between the columns, and Enter or Done closes the dialog;
 * Escape closes it and gives back the time it had when it opened. The time can
 * also be typed (`2:30 pm`, `14:30`, `1430`); Enter or leaving the field reads
 * it, rounded to the steps, and a text that is not a time that can be chosen
 * gives way to the chosen time. An empty time picker is `null`. It fills the
 * width of its container.
 */
export function OhmyuiTimePicker({
  value,
  defaultValue = null,
  min = null,
  max = null,
  minuteStep = 1,
  secondStep = 1,
  showSeconds = false,
  hourCycle = null,
  defaultTime = null,
  name = '',
  onValueChange,
  ...field
}: OhmyuiTimePickerProps) {
  const { variant, size = 'md', disabled = false } = field;
  const { locale, messages } = useOhmyuiI18n();
  const texts = messages.timePicker;
  const [current, setOwnValue] = useFieldValue<OhmyuiTimePickerValue>(
    value,
    defaultValue,
  );
  /** Value that the picker had when the dialog opened. */
  const openedWith = useRef<OhmyuiTimePickerValue>(null);

  const options = {
    minuteStep,
    secondStep,
    seconds: showSeconds,
    min: clockSeconds(min),
    max: clockSeconds(max),
  };
  const cycle = hourCycle ?? hourCycleOf(locale);
  const chosen = clockSeconds(current);
  const formatted =
    chosen === null ? '' : formatClock(chosen, cycle, texts, showSeconds);

  /** Sets the value and passes it to the application when it changes. */
  function change(next: OhmyuiTimePickerValue): void {
    if (next === current) return;
    setOwnValue(next);
    onValueChange?.(next);
  }

  /** Takes a typed time, when it can be chosen. */
  function read(text: string): void {
    const time = typedClock(text, texts, options);
    if (time !== null) change(clockText(time, showSeconds));
    else if (!text) change(null);
  }

  return (
    <PickerField
      {...field}
      block="ohmyui-time-picker"
      icon={<Clock aria-hidden="true" />}
      names={{
        choose: texts.choose,
        toggle: formatted
          ? interpolate(texts.change, { time: formatted })
          : texts.choose,
        clear: texts.clear,
        format: clockFormatText(texts, cycle, showSeconds),
      }}
      formatted={formatted}
      fields={
        name && !disabled && chosen !== null ? (
          <input
            type="hidden"
            name={name}
            value={clockText(chosen, showSeconds)}
          />
        ) : null
      }
      onRead={read}
      onShow={(panel) => {
        openedWith.current = current;
        scrollTimeColumns(panel);
        focusTimeColumns(panel);
      }}
      onCancel={() => change(openedWith.current)}
      onReset={() => setOwnValue(defaultValue)}
    >
      {({ dropDraft, close }) => {
        const now = currentClock(options);
        const choose = (seconds: number) => {
          dropDraft();
          change(clockText(seconds, showSeconds));
        };
        return (
          <>
            <TimeColumns
              value={chosen}
              onValueChange={choose}
              onDone={() => close(true)}
              start={startClock(defaultTime, options)}
              options={options}
              cycle={cycle}
              variant={variant}
              size={COLUMN_SIZES[size]}
            />
            <PickerActions
              block="ohmyui-time-picker"
              nowText={texts.now}
              doneText={texts.done}
              nowAllowed={now !== null}
              onNow={() => {
                if (now !== null) choose(now);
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
