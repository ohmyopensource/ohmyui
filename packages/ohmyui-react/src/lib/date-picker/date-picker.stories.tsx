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
 * @file date-picker.stories.tsx
 * @description Storybook stories of DatePicker: the playground, the
 * appearances, the colors, the sizes, the states, a range of days, limits and
 * disabled days, a form and the accessibility notes.
 */

import { useState, type CSSProperties } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { addDays, todayDate, weekday } from '@ohmyopensource/ohmyui-core-js';
import { action } from 'storybook/actions';
import { OhmyuiButton } from '../button/button.js';
import type { OhmyuiCalendarDate } from '../calendar/calendar.js';
import {
  OhmyuiDatePicker,
  type OhmyuiDatePickerAppearance,
  type OhmyuiDatePickerSize,
  type OhmyuiDatePickerVariant,
} from './date-picker.js';

/** Days counted from today, so that the stories always show the current month. */
const today = todayDate();
const inDays = (days: number): OhmyuiCalendarDate => addDays(today, days);

/** Saturdays and Sundays cannot be chosen. */
const isWeekend = (date: OhmyuiCalendarDate): boolean =>
  weekday(date) === 0 || weekday(date) === 6;

const variants: OhmyuiDatePickerVariant[] = [
  'primary',
  'secondary',
  'tertiary',
  'success',
  'warning',
  'error',
  'info',
];
const appearances: OhmyuiDatePickerAppearance[] = [
  'outline',
  'filled',
  'ghost',
];
const sizes: OhmyuiDatePickerSize[] = ['xs', 'sm', 'md', 'lg', 'xl'];

/** Column of fields. */
const column: CSSProperties = { display: 'grid', gap: 20, maxWidth: 320 };

/** Form that shows an error message until a date is chosen. */
function BirthForm() {
  const [date, setDate] = useState<OhmyuiCalendarDate | null>(null);
  const [sent, setSent] = useState(false);
  return (
    <form noValidate style={column} action={() => setSent(true)}>
      <OhmyuiDatePicker
        label="Date of birth"
        name="birth"
        required
        max={today}
        value={date}
        errorMessage={sent && date === null ? 'Choose a date.' : ''}
        onValueChange={setDate}
      />
      <span>
        <OhmyuiButton type="submit" label="Continue" size="sm" />
      </span>
      <code>value: {date ?? 'null'}</code>
    </form>
  );
}

const meta: Meta<typeof OhmyuiDatePicker> = {
  title: 'Components/DatePicker',
  component: OhmyuiDatePicker,
  argTypes: {
    variant: { control: 'select', options: variants },
    appearance: { control: 'select', options: appearances },
    size: { control: 'select', options: sizes },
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
    range: { control: 'boolean' },
    showWeekNumbers: { control: 'boolean' },
    clearable: { control: 'boolean' },
    disabled: { control: 'boolean' },
    required: { control: 'boolean' },
    min: { control: 'text' },
    max: { control: 'text' },
    defaultMonth: { control: 'text' },
    isDateDisabled: { control: false },
  },
  args: {
    label: 'Delivery date',
    ariaLabel: '',
    placeholder: '',
    hint: '',
    errorMessage: '',
    successMessage: '',
    variant: 'primary',
    appearance: 'outline',
    size: 'md',
    firstDayOfWeek: null,
    showWeekNumbers: false,
    clearable: true,
    disabled: false,
    required: false,
    min: null,
    max: null,
    defaultMonth: null,
    onValueChange: action('onValueChange'),
    onCleared: action('onCleared'),
    onOpened: action('onOpened'),
    onClosed: action('onClosed'),
  },
  render: (args) => (
    <div style={column}>
      <OhmyuiDatePicker {...args} />
    </div>
  ),
};
export default meta;
type Story = StoryObj<typeof OhmyuiDatePicker>;

/* Playground */
export const Playground: Story = {};

/* Appearances */
export const Appearances: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={column}>
      {appearances.map((appearance) => (
        <OhmyuiDatePicker
          key={appearance}
          label={appearance}
          appearance={appearance}
          defaultValue={inDays(2)}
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
          'The color shows on the border and the ring of the focused field, on the button while the calendar is open and on the chosen days of the calendar.',
      },
    },
  },
  render: () => (
    <div style={column}>
      {variants.map((variant) => (
        <OhmyuiDatePicker
          key={variant}
          label={variant}
          variant={variant}
          defaultValue={inDays(2)}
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
          'The calendar follows the field: small days for `xs` and `sm`, medium for `md` and `lg`, large for `xl`.',
      },
    },
  },
  render: () => (
    <div style={column}>
      {sizes.map((size) => (
        <OhmyuiDatePicker
          key={size}
          label={`Size ${size}`}
          size={size}
          defaultValue={inDays(2)}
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
      <OhmyuiDatePicker
        label="Hint"
        hint="Type the date or open the calendar."
      />
      <OhmyuiDatePicker
        label="Error"
        errorMessage="The office is closed on this day."
        defaultValue={inDays(2)}
      />
      <OhmyuiDatePicker
        label="Success"
        successMessage="The day is available."
        defaultValue={inDays(2)}
      />
      <OhmyuiDatePicker label="Required" required />
      <OhmyuiDatePicker label="Disabled" disabled defaultValue={inDays(2)} />
    </div>
  ),
};

/* Behavior */
export const Range: Story = {
  name: 'Behavior / Range of days',
  args: {
    label: 'Stay',
    range: true,
    defaultValue: { start: inDays(3), end: inDays(9) },
  },
  parameters: {
    docs: {
      description: {
        story:
          'With `range` the calendar stays open after the first day and closes after the last one; a day before the first one swaps them. The field shows the two days with a dash between them, and the two days can be typed with a dash, or a hyphen with spaces, between them. The value is `{ start, end }`. Closing the calendar before the last day keeps the previous range.',
      },
    },
  },
};
export const Limits: Story = {
  name: 'Behavior / Limits and disabled days',
  args: {
    label: 'Appointment',
    hint: 'Weekdays in the next 60 days.',
    min: today,
    max: inDays(60),
    isDateDisabled: isWeekend,
  },
  parameters: {
    docs: {
      description: {
        story:
          '`min`, `max` and `isDateDisabled` apply to the calendar and to the typed dates: a typed date outside the limits or on a disabled day gives way to the chosen date.',
      },
    },
  },
};
export const InAForm: Story = {
  name: 'Behavior / In a form',
  parameters: { controls: { disable: true } },
  render: () => <BirthForm />,
};

/* Accessibility */
export const Accessibility: Story = {
  name: 'Accessibility / Date picker dialog',
  args: { hint: 'Alt + Arrow Down opens the calendar from the field.' },
  parameters: {
    docs: {
      description: {
        story:
          'The date picker follows the date picker dialog of WAI-ARIA. The field is a text input named by its label and described by the date format of the language, `mm/dd/yyyy` in English and `dd/mm/yyyy` in Italian, so the date can be typed; Enter or leaving the field reads it, and Escape gives back the chosen date. The button after the field is in the Tab order, with `aria-haspopup="dialog"` and `aria-expanded`; once a date is chosen, its name says it, such as "Change date, Thursday, December 10, 2026". The button, or Alt + Arrow Down in the field, opens a dialog with the calendar and moves the focus to the chosen day, to the typed date or to today; the keys of the calendar work there. Choosing a day or Escape closes the dialog and gives the focus back to the button or the field. The dialog opens in the top layer of the page, so a dialog or a scrolling container does not cut it.',
      },
    },
  },
};
