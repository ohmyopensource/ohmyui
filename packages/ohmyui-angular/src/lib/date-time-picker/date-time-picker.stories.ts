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
 * @file date-time-picker.stories.ts
 * @description Storybook stories of DateTimePickerComponent: the playground,
 * the appearances, the colors, the sizes, the states, the 24-hour clock with
 * seconds, limits and steps, a reactive form and the accessibility notes.
 * The days are counted from today.
 */

import type { Meta, StoryObj } from '@storybook/angular-vite';
import { moduleMetadata } from '@storybook/angular-vite';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { fn } from 'storybook/test';
import { DateTimePickerComponent } from './date-time-picker';
import type {
  DateTimePickerValue,
  DateTimePickerVariant,
} from './date-time-picker';
import { addDays, todayDate, weekday } from '@ohmyopensource/ohmyui-core-js';
import type { CalendarDate } from '@ohmyopensource/ohmyui-core-js';

/** Days counted from today, so that the stories always show the current month. */
const today = todayDate();
const inDays = (days: number): CalendarDate => addDays(today, days);

/** Saturdays and Sundays cannot be chosen. */
const isWeekend = (date: CalendarDate): boolean =>
  weekday(date) === 0 || weekday(date) === 6;

const variants: DateTimePickerVariant[] = [
  'primary',
  'secondary',
  'tertiary',
  'success',
  'warning',
  'error',
  'info',
];

const meta: Meta<DateTimePickerComponent> = {
  title: 'Components/DateTimePicker',
  component: DateTimePickerComponent,
  argTypes: {
    variant: { control: 'select', options: variants },
    appearance: {
      control: 'select',
      options: ['outline', 'filled', 'ghost'],
    },
    size: { control: 'select', options: ['xs', 'sm', 'md', 'lg', 'xl'] },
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
    value: { control: 'text' },
    isDateDisabled: { control: false },
    valueChange: { action: 'valueChange' },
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
    value: null,
    isDateDisabled: null,
    valueChange: fn(),
  },
  render: (args) => ({
    props: args,
    template: `
      <div style="max-width: 360px">
        <ohmyui-date-time-picker
          [label]="label" [ariaLabel]="ariaLabel" [placeholder]="placeholder"
          [hint]="hint" [errorMessage]="errorMessage"
          [successMessage]="successMessage" [variant]="variant"
          [appearance]="appearance" [size]="size" [hourCycle]="hourCycle"
          [firstDayOfWeek]="firstDayOfWeek" [showSeconds]="showSeconds"
          [minuteStep]="minuteStep" [secondStep]="secondStep"
          [showWeekNumbers]="showWeekNumbers" [clearable]="clearable"
          [disabled]="disabled" [required]="required" [min]="min" [max]="max"
          [defaultMonth]="defaultMonth" [defaultTime]="defaultTime"
          [value]="value" [isDateDisabled]="isDateDisabled"
          (valueChange)="valueChange($event)"
        />
      </div>
    `,
  }),
};
export default meta;
type Story = StoryObj<DateTimePickerComponent>;

/* Playground */
export const Playground: Story = {};

/* Appearances */
export const Appearances: Story = {
  parameters: { controls: { disable: true } },
  render: () => ({
    props: { value: `${inDays(2)}T09:30` },
    template: `
      <div style="display: grid; gap: 24px; max-width: 360px">
        <ohmyui-date-time-picker label="Outline" appearance="outline" [value]="value" />
        <ohmyui-date-time-picker label="Filled" appearance="filled" [value]="value" />
        <ohmyui-date-time-picker label="Ghost" appearance="ghost" [value]="value" />
      </div>
    `,
  }),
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
  render: () => ({
    props: { variants, value: `${inDays(2)}T14:45` },
    template: `
      <div style="display: grid; gap: 16px; max-width: 360px">
        @for (variant of variants; track variant) {
          <ohmyui-date-time-picker [label]="variant" [variant]="variant" [value]="value" />
        }
      </div>
    `,
  }),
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
  render: () => ({
    props: {
      sizes: ['xs', 'sm', 'md', 'lg', 'xl'],
      value: `${inDays(2)}T08:15`,
    },
    template: `
      <div style="display: grid; gap: 16px; max-width: 360px">
        @for (size of sizes; track size) {
          <ohmyui-date-time-picker [label]="'Size ' + size" [size]="size" [value]="value" [clearable]="true" />
        }
      </div>
    `,
  }),
};

/* States */
export const States: Story = {
  parameters: { controls: { disable: true } },
  render: () => ({
    props: { value: `${inDays(2)}T10:00` },
    template: `
      <div style="display: grid; gap: 20px; max-width: 360px">
        <ohmyui-date-time-picker label="Hint" hint="Type the day and the time, or open the dialog." />
        <ohmyui-date-time-picker label="Error" errorMessage="The room is booked at this time." [value]="value" />
        <ohmyui-date-time-picker label="Success" successMessage="The room is free." [value]="value" />
        <ohmyui-date-time-picker label="Required" [required]="true" />
        <ohmyui-date-time-picker label="Disabled" [disabled]="true" [value]="value" />
      </div>
    `,
  }),
};

/* Behavior */
export const Clock24: Story = {
  name: 'Behavior / 24-hour clock with seconds',
  args: {
    label: 'Start of the recording',
    hourCycle: 24,
    showSeconds: true,
    secondStep: 5,
    value: `${today}T18:20:35`,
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

export const ReactiveForm: Story = {
  name: 'Behavior / Reactive form',
  decorators: [moduleMetadata({ imports: [ReactiveFormsModule] })],
  parameters: { controls: { disable: true } },
  render: () => ({
    props: {
      control: new FormControl<DateTimePickerValue>(null, [
        Validators.required,
      ]),
    },
    template: `
      <div style="display: grid; gap: 12px; max-width: 360px">
        <ohmyui-date-time-picker
          label="Deadline"
          [required]="true"
          [formControl]="control"
          [errorMessage]="control.touched && control.invalid ? 'Choose a day and a time.' : ''"
        />
        <code>value: {{ control.value ?? 'null' }}</code>
      </div>
    `,
  }),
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
