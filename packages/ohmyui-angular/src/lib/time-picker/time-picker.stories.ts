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
 * @file time-picker.stories.ts
 * @description Storybook stories of TimePickerComponent: the playground, the
 * appearances, the colors, the sizes, the states, the 12-hour and 24-hour
 * clocks with seconds, steps and limits, a reactive form and the
 * accessibility notes.
 */

import type { Meta, StoryObj } from '@storybook/angular-vite';
import { moduleMetadata } from '@storybook/angular-vite';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { fn } from 'storybook/test';
import { TimePickerComponent } from './time-picker';
import type { TimePickerValue, TimePickerVariant } from './time-picker';

const variants: TimePickerVariant[] = [
  'primary',
  'secondary',
  'tertiary',
  'success',
  'warning',
  'error',
  'info',
];

const meta: Meta<TimePickerComponent> = {
  title: 'Components/TimePicker',
  component: TimePickerComponent,
  argTypes: {
    variant: { control: 'select', options: variants },
    appearance: {
      control: 'select',
      options: ['outline', 'filled', 'ghost'],
    },
    size: { control: 'select', options: ['xs', 'sm', 'md', 'lg', 'xl'] },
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
    value: { control: 'text' },
    valueChange: { action: 'valueChange' },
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
    value: null,
    valueChange: fn(),
  },
  render: (args) => ({
    props: args,
    template: `
      <div style="max-width: 320px">
        <ohmyui-time-picker
          [label]="label" [ariaLabel]="ariaLabel" [placeholder]="placeholder"
          [hint]="hint" [errorMessage]="errorMessage"
          [successMessage]="successMessage" [variant]="variant"
          [appearance]="appearance" [size]="size" [hourCycle]="hourCycle"
          [showSeconds]="showSeconds" [minuteStep]="minuteStep"
          [secondStep]="secondStep" [clearable]="clearable"
          [disabled]="disabled" [required]="required" [min]="min" [max]="max"
          [defaultTime]="defaultTime" [value]="value"
          (valueChange)="valueChange($event)"
        />
      </div>
    `,
  }),
};
export default meta;
type Story = StoryObj<TimePickerComponent>;

/* Playground */
export const Playground: Story = {};

/* Appearances */
export const Appearances: Story = {
  parameters: { controls: { disable: true } },
  render: () => ({
    template: `
      <div style="display: grid; gap: 24px; max-width: 320px">
        <ohmyui-time-picker label="Outline" appearance="outline" value="09:30" />
        <ohmyui-time-picker label="Filled" appearance="filled" value="09:30" />
        <ohmyui-time-picker label="Ghost" appearance="ghost" value="09:30" />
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
          'The color shows on the border and the ring of the focused field, on the button while the dialog is open, on the chosen options and on the Done button.',
      },
    },
  },
  render: () => ({
    props: { variants },
    template: `
      <div style="display: grid; gap: 16px; max-width: 320px">
        @for (variant of variants; track variant) {
          <ohmyui-time-picker [label]="variant" [variant]="variant" value="14:45" />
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
          'The columns follow the field: small options for `xs` and `sm`, medium for `md` and `lg`, large for `xl`.',
      },
    },
  },
  render: () => ({
    props: { sizes: ['xs', 'sm', 'md', 'lg', 'xl'] },
    template: `
      <div style="display: grid; gap: 16px; max-width: 320px">
        @for (size of sizes; track size) {
          <ohmyui-time-picker [label]="'Size ' + size" [size]="size" value="08:15" [clearable]="true" />
        }
      </div>
    `,
  }),
};

/* States */
export const States: Story = {
  parameters: { controls: { disable: true } },
  render: () => ({
    template: `
      <div style="display: grid; gap: 20px; max-width: 320px">
        <ohmyui-time-picker label="Hint" hint="Type the time or open the dialog." />
        <ohmyui-time-picker label="Error" errorMessage="The office opens at 9:00 AM." value="07:30" />
        <ohmyui-time-picker label="Success" successMessage="The slot is free." value="10:00" />
        <ohmyui-time-picker label="Required" [required]="true" />
        <ohmyui-time-picker label="Disabled" [disabled]="true" value="10:00" />
      </div>
    `,
  }),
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
  render: () => ({
    template: `
      <div style="display: grid; gap: 20px; max-width: 320px">
        <ohmyui-time-picker label="12 hours" [hourCycle]="12" value="18:20" />
        <ohmyui-time-picker label="24 hours" [hourCycle]="24" value="18:20" />
        <ohmyui-time-picker label="With seconds" [hourCycle]="24" [showSeconds]="true" [secondStep]="5" value="18:20:35" />
      </div>
    `,
  }),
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

export const ReactiveForm: Story = {
  name: 'Behavior / Reactive form',
  decorators: [moduleMetadata({ imports: [ReactiveFormsModule] })],
  parameters: { controls: { disable: true } },
  render: () => ({
    props: {
      control: new FormControl<TimePickerValue>(null, [Validators.required]),
    },
    template: `
      <div style="display: grid; gap: 12px; max-width: 320px">
        <ohmyui-time-picker
          label="Reminder"
          [required]="true"
          [formControl]="control"
          [errorMessage]="control.touched && control.invalid ? 'Choose a time.' : ''"
        />
        <code>value: {{ control.value ?? 'null' }}</code>
      </div>
    `,
  }),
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
