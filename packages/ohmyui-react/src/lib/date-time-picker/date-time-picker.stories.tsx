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
 * @file date-time-picker.stories.tsx
 * @description Storybook stories of DateTimePicker: the playground, the
 * appearances, the colors, the sizes, the states, the 24-hour clock with
 * seconds, limits and steps, a form and the accessibility notes. The days are
 * counted from today.
 */

import { useState, type CSSProperties } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { addDays, todayDate, weekday } from '@ohmyopensource/ohmyui-core-js';
import { action } from 'storybook/actions';
import { OhmyuiButton } from '../button/button.js';
import type { OhmyuiCalendarDate } from '../calendar/calendar.js';
import {
  OhmyuiDateTimePicker,
  type OhmyuiDateTimePickerAppearance,
  type OhmyuiDateTimePickerSize,
  type OhmyuiDateTimePickerValue,
  type OhmyuiDateTimePickerVariant,
} from './date-time-picker.js';

/** Days counted from today, so that the stories always show the current month. */
const today = todayDate();
const inDays = (days: number): OhmyuiCalendarDate => addDays(today, days);

/** Saturdays and Sundays cannot be chosen. */
const isWeekend = (date: OhmyuiCalendarDate): boolean =>
  weekday(date) === 0 || weekday(date) === 6;

const variants: OhmyuiDateTimePickerVariant[] = [
  'primary',
  'secondary',
  'tertiary',
  'success',
  'warning',
  'error',
  'info',
];
const appearances: OhmyuiDateTimePickerAppearance[] = [
  'outline',
  'filled',
  'ghost',
];
const sizes: OhmyuiDateTimePickerSize[] = ['xs', 'sm', 'md', 'lg', 'xl'];

/** Column of fields. */
const column: CSSProperties = { display: 'grid', gap: 20, maxWidth: 360 };

/** Form that shows an error message until a day and a time are chosen. */
function DeadlineForm() {
  const [deadline, setDeadline] = useState<OhmyuiDateTimePickerValue>(null);
  const [sent, setSent] = useState(false);
  return (
    <form noValidate style={column} action={() => setSent(true)}>
      <OhmyuiDateTimePicker
        label="Deadline"
        name="deadline"
        required
        value={deadline}
        errorMessage={
          sent && deadline === null ? 'Choose a day and a time.' : ''
        }
        onValueChange={setDeadline}
      />
      <span>
        <OhmyuiButton type="submit" label="Save" size="sm" />
      </span>
      <code>value: {deadline ?? 'null'}</code>
    </form>
  );
}

const meta: Meta<typeof OhmyuiDateTimePicker> = {
  title: 'Components/DateTimePicker',
  component: OhmyuiDateTimePicker,
  argTypes: {
    variant: { control: 'select', options: variants },
    appearance: { control: 'select', options: appearances },
    size: { control: 'select', options: sizes },
    hourCycle: { control: 'select', options: [null, 12, 24] },
    firstDayOfWeek: {
      control: 'select',
      options: [null, 0, 1, 2, 3, 4, 5, 6],
    },
    label: { control: 'text' },
    ariaLabel: { control: 'text' },
    placeholder: { control: 'text' },
    hint: { control: 'text' },
    errorMessage: { control: 'text' },
    successMessage: { control: 'text' },
    showSeconds: { control: 'boolean' },
    minuteStep: { control: 'number' },
    secondStep: { control: 'number' },
    showWeekNumbers: { control: 'boolean' },
    clearable: { control: 'boolean' },
    disabled: { control: 'boolean' },
    required: { control: 'boolean' },
    min: { control: 'text' },
    max: { control: 'text' },
    defaultMonth: { control: 'text' },
    defaultTime: { control: 'text' },
    isDateDisabled: { control: false },
  },
  args: {
    label: 'Meeting',
    ariaLabel: '',
    placeholder: '',
    hint: '',
    errorMessage: '',
    successMessage: '',
    variant: 'primary',
    appearance: 'outline',
    size: 'md',
    hourCycle: null,
    firstDayOfWeek: null,
    showSeconds: false,
    minuteStep: 1,
    secondStep: 1,
    showWeekNumbers: false,
    clearable: true,
    disabled: false,
    required: false,
    min: null,
    max: null,
    defaultMonth: null,
    defaultTime: null,
    onValueChange: action('onValueChange'),
    onCleared: action('onCleared'),
    onOpened: action('onOpened'),
    onClosed: action('onClosed'),
  },
  render: (args) => (
    <div style={column}>
      <OhmyuiDateTimePicker {...args} />
    </div>
  ),
};
export default meta;
type Story = StoryObj<typeof meta>;

/* Playground */
export const Playground: Story = {};

/* Appearances */
export const Appearances: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={column}>
      {appearances.map((appearance) => (
        <OhmyuiDateTimePicker
          key={appearance}
          label={appearance}
          appearance={appearance}
          defaultValue={`${inDays(2)}T09:30`}
        />
      ))}
    </div>
  ),
};

/* Variants */
export const Variants: Story = {
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'The color shows on the border and the ring of the focused field, on the button while the dialog is open, on the chosen day and time and on the Done button.',
      },
    },
  },
  render: () => (
    <div style={column}>
      {variants.map((variant) => (
        <OhmyuiDateTimePicker
          key={variant}
          label={variant}
          variant={variant}
          defaultValue={`${inDays(2)}T14:45`}
        />
      ))}
    </div>
  ),
};

/* Sizes */
export const Sizes: Story = {
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'The calendar and the columns follow the field: small for `xs` and `sm`, medium for `md` and `lg`, large for `xl`.',
      },
    },
  },
  render: () => (
    <div style={column}>
      {sizes.map((size) => (
        <OhmyuiDateTimePicker
          key={size}
          label={`Size ${size}`}
          size={size}
          defaultValue={`${inDays(2)}T08:15`}
          clearable
        />
      ))}
    </div>
  ),
};

/* States */
export const States: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={column}>
      <OhmyuiDateTimePicker
        label="Hint"
        hint="Type the day and the time, or open the dialog."
      />
      <OhmyuiDateTimePicker
        label="Error"
        errorMessage="The room is booked at this time."
        defaultValue={`${inDays(2)}T10:00`}
      />
      <OhmyuiDateTimePicker
        label="Success"
        successMessage="The room is free."
        defaultValue={`${inDays(2)}T10:00`}
      />
      <OhmyuiDateTimePicker label="Required" required />
      <OhmyuiDateTimePicker
        label="Disabled"
        disabled
        defaultValue={`${inDays(2)}T10:00`}
      />
    </div>
  ),
};

/* Behavior */
export const Clock24: Story = {
  name: 'Behavior / 24-hour clock with seconds',
  args: {
    label: 'Start of the recording',
    hourCycle: 24,
    showSeconds: true,
    secondStep: 5,
    defaultValue: `${today}T18:20:35`,
  },
  parameters: {
    docs: {
      description: {
        story:
          'The hour cycle follows the language, 12 hours with AM and PM in English and 24 in Italian, unless `hourCycle` sets it. With `showSeconds` the value is `YYYY-MM-DDTHH:mm:ss`.',
      },
    },
  },
};
export const Limits: Story = {
  name: 'Behavior / Limits and steps',
  args: {
    label: 'Appointment',
    hint: 'Weekdays in the next 30 days, every 30 minutes.',
    min: `${inDays(1)}T09:00`,
    max: `${inDays(30)}T17:00`,
    minuteStep: 30,
    defaultTime: '09:00',
    isDateDisabled: isWeekend,
  },
  parameters: {
    docs: {
      description: {
        story:
          '`min` and `max` limit the days of the calendar and, on their own days, the hours and the minutes; `isDateDisabled` disables days, and `minuteStep` keeps the times on the steps. A day chosen before any time takes `defaultTime`. A typed value outside the limits gives way to the chosen one.',
      },
    },
  },
};
export const InAForm: Story = {
  name: 'Behavior / In a form',
  parameters: { controls: { disable: true } },
  render: () => <DeadlineForm />,
};

/* Accessibility */
export const Accessibility: Story = {
  name: 'Accessibility / Date and time dialog',
  args: { hint: 'Alt + Arrow Down opens the dialog from the field.' },
  parameters: {
    docs: {
      description: {
        story:
          'The field is a text input named by its label and described by the format of the language, such as `mm/dd/yyyy, hh:mm AM/PM`, so the day and the time can be typed; Enter or leaving the field reads them. The button after the field has `aria-haspopup="dialog"` and `aria-expanded`, and once a value is chosen its name says it, such as "Change date and time, Thursday, December 10, 2026, 2:30 PM". The dialog has the calendar first, with the focus on the chosen day or on today and the keys of the calendar, then the listboxes of the time, with their own keys, and the Now and Done buttons, all in the Tab order. Choosing a day or a time keeps the dialog open; Enter in the columns or Done closes it, Escape closes it and gives back the value it had, and the focus goes back to the button or the field.',
      },
    },
  },
};
