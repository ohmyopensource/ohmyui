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
 * @file calendar.stories.tsx
 * @description Storybook stories of Calendar: the playground, the colors, the
 * sizes, a range of days, limits and disabled days, week numbers, a form and
 * the accessibility notes.
 */

import { useState, type CSSProperties } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { addDays, todayDate, weekday } from '@ohmyopensource/ohmyui-core-js';
import { action } from 'storybook/actions';
import { OhmyuiButton } from '../button/button.js';
import {
  OhmyuiCalendar,
  type OhmyuiCalendarDate,
  type OhmyuiCalendarSize,
  type OhmyuiCalendarVariant,
} from './calendar.js';

/** Days counted from today, so that the stories always show the current month. */
const today = todayDate();
const inDays = (days: number): OhmyuiCalendarDate => addDays(today, days);

/** Saturdays and Sundays cannot be chosen. */
const isWeekend = (date: OhmyuiCalendarDate): boolean =>
  weekday(date) === 0 || weekday(date) === 6;

const variants: OhmyuiCalendarVariant[] = [
  'primary',
  'secondary',
  'tertiary',
  'success',
  'warning',
  'error',
  'info',
];
const sizes: OhmyuiCalendarSize[] = ['sm', 'md', 'lg'];

/** Row of calendars. */
const row: CSSProperties = {
  display: 'flex',
  flexWrap: 'wrap',
  gap: 16,
  alignItems: 'flex-start',
};

/** Form that sends the chosen day. */
function StartForm() {
  const [sent, setSent] = useState('nothing yet');
  return (
    <form
      style={{ display: 'grid', gap: 12, justifyItems: 'start' }}
      action={(data) => {
        setSent(String(data.get('start') ?? 'no day'));
      }}
    >
      <OhmyuiCalendar
        ariaLabel="Start date"
        name="start"
        bordered
        defaultValue={inDays(2)}
      />
      <OhmyuiButton type="submit" label="Continue" size="sm" />
      <code>sent: {sent}</code>
    </form>
  );
}

const meta: Meta<typeof OhmyuiCalendar> = {
  title: 'Components/Calendar',
  component: OhmyuiCalendar,
  argTypes: {
    variant: { control: 'select', options: variants },
    size: { control: 'select', options: sizes },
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
    isDateDisabled: { control: false },
  },
  args: {
    ariaLabel: 'Delivery date',
    variant: 'primary',
    size: 'md',
    firstDayOfWeek: null,
    showWeekNumbers: false,
    bordered: true,
    disabled: false,
    min: null,
    max: null,
    defaultMonth: null,
    onValueChange: action('onValueChange'),
    onMonthChange: action('onMonthChange'),
  },
};
export default meta;
type Story = StoryObj<typeof OhmyuiCalendar>;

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
  render: () => (
    <div style={row}>
      {variants.map((variant) => (
        <OhmyuiCalendar
          key={variant}
          size="sm"
          bordered
          ariaLabel={variant}
          variant={variant}
          defaultValue={inDays(2)}
        />
      ))}
    </div>
  ),
};

/* Sizes */
export const Sizes: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={row}>
      {sizes.map((size) => (
        <OhmyuiCalendar
          key={size}
          bordered
          ariaLabel={`Size ${size}`}
          size={size}
          defaultValue={inDays(2)}
        />
      ))}
    </div>
  ),
};

/* Behavior */
export const Range: Story = {
  name: 'Behavior / Range of days',
  args: {
    ariaLabel: 'Stay',
    range: true,
    defaultValue: { start: inDays(3), end: inDays(9) },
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
export const InAForm: Story = {
  name: 'Behavior / In a form',
  parameters: { controls: { disable: true } },
  render: () => <StartForm />,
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
