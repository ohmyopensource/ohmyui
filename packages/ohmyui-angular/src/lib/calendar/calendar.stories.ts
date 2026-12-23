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
 * @file calendar.stories.ts
 * @description Storybook stories of CalendarComponent: the playground, the
 * colors, the sizes, a range of days, limits and disabled days, week
 * numbers, a reactive form and the accessibility notes.
 */

import type { Meta, StoryObj } from '@storybook/angular-vite';
import { moduleMetadata } from '@storybook/angular-vite';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { fn } from 'storybook/test';
import { CalendarComponent } from './calendar';
import type { CalendarValue, CalendarVariant } from './calendar';
import { addDays, todayDate, weekday } from '@ohmyopensource/ohmyui-core-js';
import type { CalendarDate } from '@ohmyopensource/ohmyui-core-js';

/** Days counted from today, so that the stories always show the current month. */
const today = todayDate();
const inDays = (days: number): CalendarDate => addDays(today, days);

/** Saturdays and Sundays cannot be chosen. */
const isWeekend = (date: CalendarDate): boolean =>
  weekday(date) === 0 || weekday(date) === 6;

const variants: CalendarVariant[] = [
  'primary',
  'secondary',
  'tertiary',
  'success',
  'warning',
  'error',
  'info',
];

const meta: Meta<CalendarComponent> = {
  title: 'Components/Calendar',
  component: CalendarComponent,
  argTypes: {
    variant: { control: 'select', options: variants },
    size: { control: 'select', options: ['sm', 'md', 'lg'] },
    firstDayOfWeek: {
      control: 'select',
      options: [null, 0, 1, 2, 3, 4, 5, 6],
    },
    range: { control: 'boolean' },
    showWeekNumbers: { control: 'boolean' },
    bordered: { control: 'boolean' },
    disabled: { control: 'boolean' },
    ariaLabel: { control: 'text' },
    min: { control: 'text' },
    max: { control: 'text' },
    defaultMonth: { control: 'text' },
    value: { control: 'object' },
    isDateDisabled: { control: false },
    valueChange: { action: 'valueChange' },
    monthChange: { action: 'monthChange' },
  },
  args: {
    ariaLabel: 'Delivery date',
    variant: 'primary',
    size: 'md',
    firstDayOfWeek: null,
    range: false,
    showWeekNumbers: false,
    bordered: true,
    disabled: false,
    min: null,
    max: null,
    defaultMonth: null,
    value: null,
    isDateDisabled: null,
    valueChange: fn(),
    monthChange: fn(),
  },
  render: (args) => ({
    props: args,
    template: `
      <ohmyui-calendar
        [ariaLabel]="ariaLabel" [variant]="variant" [size]="size"
        [firstDayOfWeek]="firstDayOfWeek" [range]="range"
        [showWeekNumbers]="showWeekNumbers" [bordered]="bordered"
        [disabled]="disabled" [min]="min" [max]="max"
        [defaultMonth]="defaultMonth" [value]="value"
        [isDateDisabled]="isDateDisabled"
        (valueChange)="valueChange($event)" (monthChange)="monthChange($event)"
      />
    `,
  }),
};
export default meta;
type Story = StoryObj<CalendarComponent>;

/* Playground */
export const Playground: Story = {};

/* Variants */
export const Variants: Story = {
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'The color fills the chosen day and draws the ring of today and of the focused day.',
      },
    },
  },
  render: () => ({
    props: { variants, value: inDays(2) },
    template: `
      <div style="display: flex; flex-wrap: wrap; gap: 16px">
        @for (variant of variants; track variant) {
          <ohmyui-calendar size="sm" [bordered]="true" [ariaLabel]="variant" [variant]="variant" [value]="value" />
        }
      </div>
    `,
  }),
};

/* Sizes */
export const Sizes: Story = {
  parameters: { controls: { disable: true } },
  render: () => ({
    props: { sizes: ['sm', 'md', 'lg'], value: inDays(2) },
    template: `
      <div style="display: flex; flex-wrap: wrap; gap: 16px; align-items: flex-start">
        @for (size of sizes; track size) {
          <ohmyui-calendar [bordered]="true" [ariaLabel]="'Size ' + size" [size]="size" [value]="value" />
        }
      </div>
    `,
  }),
};

/* Behavior */
export const Range: Story = {
  name: 'Behavior / Range of days',
  args: {
    ariaLabel: 'Stay',
    range: true,
    value: { start: inDays(3), end: inDays(9) },
  },
  parameters: {
    docs: {
      description: {
        story:
          'With `range` the first click chooses the first day and the second click the last one; a day before the first one swaps them. Until the last day is chosen, the band follows the pointer or the focused day. The value is `{ start, end }`, with `end` null after the first click.',
      },
    },
  },
};

export const Limits: Story = {
  name: 'Behavior / Limits and disabled days',
  args: {
    ariaLabel: 'Appointment',
    min: today,
    max: inDays(60),
    isDateDisabled: isWeekend,
  },
  parameters: {
    docs: {
      description: {
        story:
          '`min` and `max` limit the days, the months and the years that can be chosen, and the buttons stop at their pages. `isDateDisabled` is a function that receives a `YYYY-MM-DD` day and returns true for the days that cannot be chosen, here Saturdays and Sundays. Those days keep the focus with the arrows, as the pattern asks, but a click or Enter does not choose them.',
      },
    },
  },
};

export const WeekNumbers: Story = {
  name: 'Behavior / Week numbers',
  args: {
    ariaLabel: 'Sprint start',
    showWeekNumbers: true,
    firstDayOfWeek: 1,
  },
  parameters: {
    docs: {
      description: {
        story:
          'The week numbers follow ISO 8601: the first week of the year is the one with its first Thursday. `firstDayOfWeek` sets the first column, from 0 for Sunday; without it the calendar uses the day of the current language, Sunday in English and Monday in Italian.',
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
      control: new FormControl<CalendarValue>(null, [Validators.required]),
    },
    template: `
      <div style="display: grid; gap: 12px; justify-items: start">
        <ohmyui-calendar ariaLabel="Start date" [bordered]="true" [formControl]="control" />
        <code>value: {{ control.value ?? 'null' }}</code>
      </div>
    `,
  }),
};

/* Accessibility */
export const Accessibility: Story = {
  name: 'Accessibility / Date grid',
  parameters: {
    docs: {
      description: {
        story:
          'The calendar follows the grid of the WAI-ARIA date picker. The days are a table with `role="grid"`, named by the month in the title; the columns have the short name of the day and the full one in `abbr`. Only one day is in the Tab order: the chosen day, otherwise today. The arrows move by day and by week, Home and End to the first and the last day of the week, Page Up and Page Down by month and with Shift by year; the grid follows the focus into the other months. Enter or Space chooses the day. Each day is a button named by its full date, with `aria-current="date"` for today, `aria-selected` on the chosen cells and `aria-disabled` on the days that cannot be chosen. The title opens the months, then the years, with the same keys; a polite live region reads the new month or year. Names of months and days, the labels and the first day of the week follow the language of the library.',
      },
    },
  },
};
