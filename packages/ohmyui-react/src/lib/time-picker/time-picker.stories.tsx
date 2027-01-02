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
 * @file time-picker.stories.tsx
 * @description Storybook stories of TimePicker: the playground, the
 * appearances, the colors, the sizes, the states, the 12-hour and 24-hour
 * clocks with seconds, steps and limits, a form and the accessibility notes.
 */

import { useState, type CSSProperties } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { action } from 'storybook/actions';
import { OhmyuiButton } from '../button/button.js';
import {
  OhmyuiTimePicker,
  type OhmyuiTimePickerAppearance,
  type OhmyuiTimePickerSize,
  type OhmyuiTimePickerValue,
  type OhmyuiTimePickerVariant,
} from './time-picker.js';

const variants: OhmyuiTimePickerVariant[] = [
  'primary',
  'secondary',
  'tertiary',
  'success',
  'warning',
  'error',
  'info',
];
const appearances: OhmyuiTimePickerAppearance[] = [
  'outline',
  'filled',
  'ghost',
];
const sizes: OhmyuiTimePickerSize[] = ['xs', 'sm', 'md', 'lg', 'xl'];

/** Column of fields. */
const column: CSSProperties = { display: 'grid', gap: 20, maxWidth: 320 };

/** Form that shows an error message until a time is chosen. */
function ReminderForm() {
  const [time, setTime] = useState<OhmyuiTimePickerValue>(null);
  const [sent, setSent] = useState(false);
  return (
    <form noValidate style={column} action={() => setSent(true)}>
      <OhmyuiTimePicker
        label="Reminder"
        name="reminder"
        required
        value={time}
        errorMessage={sent && time === null ? 'Choose a time.' : ''}
        onValueChange={setTime}
      />
      <span>
        <OhmyuiButton type="submit" label="Save" size="sm" />
      </span>
      <code>value: {time ?? 'null'}</code>
    </form>
  );
}

const meta: Meta<typeof OhmyuiTimePicker> = {
  title: 'Components/TimePicker',
  component: OhmyuiTimePicker,
  argTypes: {
    variant: { control: 'select', options: variants },
    appearance: { control: 'select', options: appearances },
    size: { control: 'select', options: sizes },
    hourCycle: { control: 'select', options: [null, 12, 24] },
    label: { control: 'text' },
    ariaLabel: { control: 'text' },
    placeholder: { control: 'text' },
    hint: { control: 'text' },
    errorMessage: { control: 'text' },
    successMessage: { control: 'text' },
    showSeconds: { control: 'boolean' },
    minuteStep: { control: 'number' },
    secondStep: { control: 'number' },
    clearable: { control: 'boolean' },
    disabled: { control: 'boolean' },
    required: { control: 'boolean' },
    min: { control: 'text' },
    max: { control: 'text' },
    defaultTime: { control: 'text' },
  },
  args: {
    label: 'Start time',
    ariaLabel: '',
    placeholder: '',
    hint: '',
    errorMessage: '',
    successMessage: '',
    variant: 'primary',
    appearance: 'outline',
    size: 'md',
    hourCycle: null,
    showSeconds: false,
    minuteStep: 1,
    secondStep: 1,
    clearable: true,
    disabled: false,
    required: false,
    min: null,
    max: null,
    defaultTime: null,
    onValueChange: action('onValueChange'),
    onCleared: action('onCleared'),
    onOpened: action('onOpened'),
    onClosed: action('onClosed'),
  },
  render: (args) => (
    <div style={column}>
      <OhmyuiTimePicker {...args} />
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
        <OhmyuiTimePicker
          key={appearance}
          label={appearance}
          appearance={appearance}
          defaultValue="09:30"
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
          'The color shows on the border and the ring of the focused field, on the button while the dialog is open, on the chosen options and on the Done button.',
      },
    },
  },
  render: () => (
    <div style={column}>
      {variants.map((variant) => (
        <OhmyuiTimePicker
          key={variant}
          label={variant}
          variant={variant}
          defaultValue="14:45"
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
          'The columns follow the field: small options for `xs` and `sm`, medium for `md` and `lg`, large for `xl`.',
      },
    },
  },
  render: () => (
    <div style={column}>
      {sizes.map((size) => (
        <OhmyuiTimePicker
          key={size}
          label={`Size ${size}`}
          size={size}
          defaultValue="08:15"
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
      <OhmyuiTimePicker label="Hint" hint="Type the time or open the dialog." />
      <OhmyuiTimePicker
        label="Error"
        errorMessage="The office opens at 9:00 AM."
        defaultValue="07:30"
      />
      <OhmyuiTimePicker
        label="Success"
        successMessage="The slot is free."
        defaultValue="10:00"
      />
      <OhmyuiTimePicker label="Required" required />
      <OhmyuiTimePicker label="Disabled" disabled defaultValue="10:00" />
    </div>
  ),
};

/* Behavior */
export const Clocks: Story = {
  name: 'Behavior / 12-hour and 24-hour clocks',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'The hour cycle follows the language, 12 hours with AM and PM in English and 24 in Italian, unless `hourCycle` sets it. `showSeconds` adds a column for the seconds, and the value becomes `HH:mm:ss`. The value is always written in 24 hours.',
      },
    },
  },
  render: () => (
    <div style={column}>
      <OhmyuiTimePicker label="12 hours" hourCycle={12} defaultValue="18:20" />
      <OhmyuiTimePicker label="24 hours" hourCycle={24} defaultValue="18:20" />
      <OhmyuiTimePicker
        label="With seconds"
        hourCycle={24}
        showSeconds
        secondStep={5}
        defaultValue="18:20:35"
      />
    </div>
  ),
};
export const Limits: Story = {
  name: 'Behavior / Steps and limits',
  args: {
    label: 'Appointment',
    hint: 'Every 15 minutes, from 9:00 AM to 5:30 PM.',
    min: '09:00',
    max: '17:30',
    minuteStep: 15,
  },
  parameters: {
    docs: {
      description: {
        story:
          '`minuteStep` and `secondStep` keep only the times on the steps, counted from `:00`; `min` and `max` disable the hours and the minutes outside the limits. A typed time is rounded to the nearest step, and a typed time outside the limits gives way to the chosen time.',
      },
    },
  },
};
export const InAForm: Story = {
  name: 'Behavior / In a form',
  parameters: { controls: { disable: true } },
  render: () => <ReminderForm />,
};

/* Accessibility */
export const Accessibility: Story = {
  name: 'Accessibility / Time picker dialog',
  args: { hint: 'Alt + Arrow Down opens the dialog from the field.' },
  parameters: {
    docs: {
      description: {
        story:
          'The field is a text input named by its label and described by the time format, such as `hh:mm AM/PM`, so the time can be typed; Enter or leaving the field reads it, and Escape gives back the chosen time. The button after the field has `aria-haspopup="dialog"` and `aria-expanded`, and once a time is chosen its name says it, such as "Change time, 2:30 PM". The button, or Alt + Arrow Down in the field, opens a dialog whose columns are listboxes named "Hours", "Minutes", "Seconds" and "AM or PM", each with one option in the Tab order. The arrows choose the next or the previous option at once, Home and End the first and the last, Page Up and Page Down move by five, Left and Right move to the other columns, and typed digits find an option. Enter or Done closes the dialog, Escape closes it and gives back the time it had, and the focus goes back to the button or the field. Options outside the limits have `aria-disabled` and the arrows skip them.',
      },
    },
  },
};
