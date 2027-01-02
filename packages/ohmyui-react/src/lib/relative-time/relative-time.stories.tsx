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
 * @file relative-time.stories.tsx
 * @description Storybook stories of RelativeTime: the time passed and left, the
 * three lengths, the date after the threshold, a time inside a sentence, the
 * live update and accessibility. The instants are counted from the moment the
 * story opens.
 */

import { Fragment, useState, type CSSProperties } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import {
  OhmyuiRelativeTime,
  type OhmyuiRelativeTimeFormat,
  type OhmyuiRelativeTimeProps,
} from './relative-time.js';

const formats: OhmyuiRelativeTimeFormat[] = ['long', 'short', 'narrow'];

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

const text: CSSProperties = {
  margin: 0,
  fontFamily: 'var(--ohmyui-font-family-body)',
  color: 'var(--ohmyui-color-text-default)',
};
const table: CSSProperties = {
  ...text,
  display: 'grid',
  gridTemplateColumns: 'max-content 1fr',
  gap: '8px 24px',
};
const muted: CSSProperties = { color: 'var(--ohmyui-color-text-muted)' };

/** A time that starts 35 seconds before the story opens. */
function RecentTime(props: OhmyuiRelativeTimeProps) {
  const [start] = useState(() => fromNow(-35 * SECOND));
  return <OhmyuiRelativeTime {...props} datetime={start} />;
}

const meta: Meta<typeof OhmyuiRelativeTime> = {
  title: 'Components/RelativeTime',
  component: OhmyuiRelativeTime,
  argTypes: {
    datetime: { control: 'text' },
    format: { control: 'select', options: formats },
    threshold: { control: 'number' },
  },
  args: {
    datetime: fromNow(-5 * MINUTE),
    format: 'long',
    threshold: 30,
    live: true,
  },
  render: (args) => (
    <p style={text}>
      <OhmyuiRelativeTime {...args} />
    </p>
  ),
};
export default meta;
type Story = StoryObj<typeof meta>;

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
  render: () => (
    <dl style={table}>
      {moments.map(({ name, offset }) => (
        <Fragment key={name}>
          <dt style={muted}>{name}</dt>
          <dd style={{ margin: 0 }}>
            <OhmyuiRelativeTime datetime={fromNow(offset)} />
          </dd>
        </Fragment>
      ))}
    </dl>
  ),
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
  render: () => (
    <div style={{ ...text, display: 'grid', gap: 8 }}>
      <p style={{ margin: 0 }}>
        Luca edited the exam schedule{' '}
        <OhmyuiRelativeTime datetime={fromNow(-12 * MINUTE)} />.
      </p>
      <p
        style={{
          margin: 0,
          fontSize: 'var(--ohmyui-font-size-sm)',
          color: 'var(--ohmyui-color-text-subtle)',
        }}
      >
        Submission closes <OhmyuiRelativeTime datetime={fromNow(3 * DAY)} />.
      </p>
    </div>
  ),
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
  render: () => (
    <dl style={table}>
      {formats.map((format) => (
        <Fragment key={format}>
          <dt style={muted}>{format}</dt>
          <dd style={{ margin: 0 }}>
            <OhmyuiRelativeTime datetime={fromNow(-3 * HOUR)} format={format} />
          </dd>
        </Fragment>
      ))}
    </dl>
  ),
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
          'The text updates itself with one clock for the whole page, every 15 seconds and when the page is shown again: this one becomes "1 minute ago" within a few seconds. With `live` set to false it keeps the text it had when its props changed.',
      },
    },
  },
  argTypes: { datetime: { control: false } },
  render: (args) => (
    <p style={text}>
      <RecentTime {...args} />
    </p>
  ),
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
