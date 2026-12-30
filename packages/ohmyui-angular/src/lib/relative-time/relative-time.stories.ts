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
 * @file relative-time.stories.ts
 * @description Storybook stories of RelativeTimeComponent: the time passed
 * and left, the three lengths, the date after the threshold, a time inside
 * a sentence, the live update and accessibility. The instants are counted
 * from the moment the story opens.
 */

import type { Meta, StoryObj } from '@storybook/angular-vite';
import { RelativeTimeComponent } from './relative-time';
import type { RelativeTimeFormat } from './relative-time';

const formats: RelativeTimeFormat[] = ['long', 'short', 'narrow'];

const SECOND = 1000;
const MINUTE = 60 * SECOND;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

/** An instant at `offset` milliseconds from now, in ISO 8601. */
function fromNow(offset: number): string {
  return new Date(Date.now() + offset).toISOString();
}

/** Instants of the stories, with what they show. */
const moments = [
  { name: '20 seconds ago', offset: -20 * SECOND },
  { name: '5 minutes ago', offset: -5 * MINUTE },
  { name: '3 hours ago', offset: -3 * HOUR },
  { name: '4 days ago', offset: -4 * DAY },
  { name: '27 days ago', offset: -27 * DAY },
  { name: 'In 10 minutes', offset: 10 * MINUTE },
  { name: 'In 2 days', offset: 2 * DAY },
];

const meta: Meta<RelativeTimeComponent> = {
  title: 'Components/RelativeTime',
  component: RelativeTimeComponent,
  argTypes: {
    format: { control: 'select', options: formats },
    threshold: { control: 'number' },
  },
  args: {
    datetime: fromNow(-5 * MINUTE),
    format: 'long',
    threshold: 30,
    live: true,
  },
  render: (args) => ({
    props: args,
    template: `
      <p style="margin: 0; font-family: var(--ohmyui-font-family-body); color: var(--ohmyui-color-text-default)">
        <ohmyui-relative-time [datetime]="datetime" [format]="format" [threshold]="threshold" [live]="live" />
      </p>
    `,
  }),
};
export default meta;
type Story = StoryObj<RelativeTimeComponent>;

/* Playground */
export const Playground: Story = {};

/* Content */
export const PastAndFuture: Story = {
  name: 'Content / Past and future',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Under 45 seconds the text is "now"; then the time is counted in minutes up to 45, hours up to 22, days up to 26, then months and years, rounded. An instant to come is written as the time left.',
      },
    },
  },
  render: () => ({
    props: {
      rows: moments.map((moment) => ({
        name: moment.name,
        datetime: fromNow(moment.offset),
      })),
    },
    template: `
      <dl style="display: grid; grid-template-columns: max-content 1fr; gap: 8px 24px; margin: 0; font-family: var(--ohmyui-font-family-body); color: var(--ohmyui-color-text-default)">
        @for (row of rows; track row.name) {
          <dt style="color: var(--ohmyui-color-text-muted)">{{ row.name }}</dt>
          <dd style="margin: 0"><ohmyui-relative-time [datetime]="row.datetime" /></dd>
        }
      </dl>
    `,
  }),
};

export const InASentence: Story = {
  name: 'Content / In a sentence',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'The text takes the font and the color of the place where it is written; on hover its title shows the full date and time.',
      },
    },
  },
  render: () => ({
    props: {
      edited: fromNow(-12 * MINUTE),
      deadline: fromNow(3 * DAY),
    },
    template: `
      <div style="display: grid; gap: 8px; font-family: var(--ohmyui-font-family-body); color: var(--ohmyui-color-text-default)">
        <p style="margin: 0">Luca edited the exam schedule <ohmyui-relative-time [datetime]="edited" />.</p>
        <p style="margin: 0; font-size: var(--ohmyui-font-size-sm); color: var(--ohmyui-color-text-subtle)">Submission closes <ohmyui-relative-time [datetime]="deadline" />.</p>
      </div>
    `,
  }),
};

/* Formats */
export const Formats: Story = {
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          '`format` chooses the length of the text, for places with little room such as the rows of a list of conversations.',
      },
    },
  },
  render: () => ({
    props: { formats, datetime: fromNow(-3 * HOUR) },
    template: `
      <dl style="display: grid; grid-template-columns: max-content 1fr; gap: 8px 24px; margin: 0; font-family: var(--ohmyui-font-family-body); color: var(--ohmyui-color-text-default)">
        @for (format of formats; track format) {
          <dt style="color: var(--ohmyui-color-text-muted)">{{ format }}</dt>
          <dd style="margin: 0"><ohmyui-relative-time [datetime]="datetime" [format]="format" /></dd>
        }
      </dl>
    `,
  }),
};

/* Threshold */
export const Threshold: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'After `threshold` days (30 by default) the date is written instead, with the year only when it is not this year. Here the threshold is 7 days and the instant is 12 days ago; with `threshold` set to null the time is always relative.',
      },
    },
  },
  args: { datetime: fromNow(-12 * DAY), threshold: 7 },
};

/* States */
export const Live: Story = {
  name: 'States / Live',
  parameters: {
    docs: {
      description: {
        story:
          'The text updates itself with one clock for the whole page, every 15 seconds and when the page is shown again: this one becomes "1 minute ago" within a few seconds. With `live` set to false it keeps the text it had when its inputs changed.',
      },
    },
  },
  args: { datetime: fromNow(-35 * SECOND) },
};

/* Accessibility */
export const Accessibility: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'A `time` element whose `datetime` is the instant in ISO 8601, read by browsers and search engines, and whose text is read by screen readers. The text is not a live region: a time that updates itself would interrupt every few seconds.',
      },
    },
  },
};
