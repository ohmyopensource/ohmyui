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
 * @file date-picker.stories.ts
 * @description Storybook stories of DatePickerComponent: the playground, the
 * appearances, the colors, the sizes, the states, a range of days, limits
 * and disabled days, a reactive form and the accessibility notes.
 */

import type { Meta, StoryObj } from '@storybook/angular-vite';
import { moduleMetadata } from '@storybook/angular-vite';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { fn } from 'storybook/test';
import { DatePickerComponent } from './date-picker';
import type { DatePickerValue, DatePickerVariant } from './date-picker';
import { addDays, todayDate, weekday } from '@ohmyopensource/ohmyui-core-js';
import type { CalendarDate } from '@ohmyopensource/ohmyui-core-js';

/** Days counted from today, so that the stories always show the current month. */
const today = todayDate();
const inDays = (days: number): CalendarDate => addDays(today, days);

/** Saturdays and Sundays cannot be chosen. */
const isWeekend = (date: CalendarDate): boolean =>
  weekday(date) === 0 || weekday(date) === 6;

const variants: DatePickerVariant[] = [
  'primary',
  'secondary',
  'tertiary',
  'success',
  'warning',
  'error',
  'info',
];

const meta: Meta<DatePickerComponent> = {
  title: 'Components/DatePicker',
  component: DatePickerComponent,
  argTypes: {
    variant: { control: 'select', options: variants },
    appearance: {
      control: 'select',
      options: ['outline', 'filled', 'ghost'],
    },
    size: { control: 'select', options: ['xs', 'sm', 'md', 'lg', 'xl'] },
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
    value: { control: 'object' },
    isDateDisabled: { control: false },
    valueChange: { action: 'valueChange' },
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
    range: false,
    showWeekNumbers: false,
    clearable: true,
    disabled: false,
    required: false,
    min: null,
    max: null,
    defaultMonth: null,
    value: null,
    isDateDisabled: null,
    valueChange: fn(),
  },
  render: (args) => ({
    props: args,
    template: `
      <div style="max-width: 320px">
        <ohmyui-date-picker
          [label]="label" [ariaLabel]="ariaLabel" [placeholder]="placeholder"
          [hint]="hint" [errorMessage]="errorMessage"
          [successMessage]="successMessage" [variant]="variant"
          [appearance]="appearance" [size]="size"
          [firstDayOfWeek]="firstDayOfWeek" [range]="range"
          [showWeekNumbers]="showWeekNumbers" [clearable]="clearable"
          [disabled]="disabled" [required]="required" [min]="min" [max]="max"
          [defaultMonth]="defaultMonth" [value]="value"
          [isDateDisabled]="isDateDisabled"
          (valueChange)="valueChange($event)"
        />
      </div>
    `,
  }),
};
export default meta;
type Story = StoryObj<DatePickerComponent>;

/* Playground */
export const Playground: Story = {};

/* Appearances */
export const Appearances: Story = {
  parameters: { controls: { disable: true } },
  render: () => ({
    props: { value: inDays(2) },
    template: `
      <div style="display: grid; gap: 24px; max-width: 320px">
        <ohmyui-date-picker label="Outline" appearance="outline" [value]="value" />
        <ohmyui-date-picker label="Filled" appearance="filled" [value]="value" />
        <ohmyui-date-picker label="Ghost" appearance="ghost" [value]="value" />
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
          'The color shows on the border and the ring of the focused field, on the button while the calendar is open and on the chosen days of the calendar.',
      },
    },
  },
  render: () => ({
    props: { variants, value: inDays(2) },
    template: `
      <div style="display: grid; gap: 16px; max-width: 320px">
        @for (variant of variants; track variant) {
          <ohmyui-date-picker [label]="variant" [variant]="variant" [value]="value" />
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
          'The calendar follows the field: small days for `xs` and `sm`, medium for `md` and `lg`, large for `xl`.',
      },
    },
  },
  render: () => ({
    props: { sizes: ['xs', 'sm', 'md', 'lg', 'xl'], value: inDays(2) },
    template: `
      <div style="display: grid; gap: 16px; max-width: 320px">
        @for (size of sizes; track size) {
          <ohmyui-date-picker [label]="'Size ' + size" [size]="size" [value]="value" />
        }
      </div>
    `,
  }),
};

/* States */
export const States: Story = {
  parameters: { controls: { disable: true } },
  render: () => ({
    props: { value: inDays(2) },
    template: `
      <div style="display: grid; gap: 20px; max-width: 320px">
        <ohmyui-date-picker label="Hint" hint="Type the date or open the calendar." />
        <ohmyui-date-picker label="Error" errorMessage="The office is closed on this day." [value]="value" />
        <ohmyui-date-picker label="Success" successMessage="The day is available." [value]="value" />
        <ohmyui-date-picker label="Required" [required]="true" />
        <ohmyui-date-picker label="Disabled" [disabled]="true" [value]="value" />
      </div>
    `,
  }),
};

/* Behavior */
export const Range: Story = {
  name: 'Behavior / Range of days',
  args: {
    label: 'Stay',
    range: true,
    value: { start: inDays(3), end: inDays(9) },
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

export const ReactiveForm: Story = {
  name: 'Behavior / Reactive form',
  decorators: [moduleMetadata({ imports: [ReactiveFormsModule] })],
  parameters: { controls: { disable: true } },
  render: () => ({
    props: {
      control: new FormControl<DatePickerValue>(null, [Validators.required]),
    },
    template: `
      <div style="display: grid; gap: 12px; max-width: 320px">
        <ohmyui-date-picker
          label="Date of birth"
          [required]="true"
          [formControl]="control"
          [errorMessage]="control.touched && control.invalid ? 'Choose a date.' : ''"
        />
        <code>value: {{ control.value ?? 'null' }}</code>
      </div>
    `,
  }),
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
