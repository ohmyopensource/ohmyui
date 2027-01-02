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
 * @file timeline.stories.tsx
 * @description Storybook stories of Timeline: a process, a history, events on
 * both sides of the line, a row, custom events, a right-to-left page, colors,
 * sizes and accessibility.
 */

import type { CSSProperties } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import {
  BadgeCheck,
  BookOpen,
  ClipboardCheck,
  FileText,
  GraduationCap,
  Package,
  Truck,
} from 'lucide-react';
import { OhmyuiText } from '../text/text.js';
import {
  OhmyuiTimeline,
  type OhmyuiTimelineItem,
  type OhmyuiTimelineSize,
  type OhmyuiTimelineVariant,
} from './timeline.js';

const variants: OhmyuiTimelineVariant[] = [
  'primary',
  'secondary',
  'tertiary',
  'success',
  'warning',
  'error',
  'info',
  'neutral',
];
const sizes: OhmyuiTimelineSize[] = ['sm', 'md', 'lg'];

const order: OhmyuiTimelineItem[] = [
  {
    title: 'Order placed',
    date: '2026-12-01T10:12:00',
    description: 'Payment confirmed.',
    icon: <ClipboardCheck />,
    status: 'done',
  },
  {
    title: 'Packed',
    date: '2026-12-02T08:40:00',
    icon: <Package />,
    status: 'done',
  },
  {
    title: 'Shipped',
    date: '2026-12-03T15:05:00',
    description: 'The courier is bringing the parcel to your city.',
    icon: <Truck />,
    status: 'current',
  },
  {
    title: 'Delivered',
    dateLabel: 'Expected on Saturday',
    icon: <BadgeCheck />,
    status: 'upcoming',
  },
];
const history: OhmyuiTimelineItem[] = [
  {
    title: 'Enrolled in Computer Science',
    date: '2023-09-15',
    description: 'First year of the bachelor degree.',
  },
  {
    title: 'Thesis topic approved',
    date: '2026-03-02',
    description: 'Swarm robotics with a digital twin.',
  },
  { title: 'Thesis submitted', date: '2026-11-20', variant: 'success' },
  {
    title: 'Late fee',
    date: '2026-11-28',
    description: 'Paid with the second installment.',
    variant: 'warning',
  },
];
const exams: OhmyuiTimelineItem[] = [
  { title: 'Algorithms', icon: <BookOpen />, status: 'done' },
  { title: 'Databases', icon: <FileText />, status: 'current' },
  { title: 'Graduation', icon: <GraduationCap />, status: 'upcoming' },
];

/** Box of a custom event. */
const box: CSSProperties = {
  display: 'flex',
  justifyContent: 'space-between',
  gap: 12,
  padding: '10px 14px',
  border: '1px solid var(--ohmyui-color-border-default)',
  borderRadius: 10,
  background: 'var(--ohmyui-color-surface-default)',
};

/** Grid of timelines with a minimum width. */
function gridOf(width: number): CSSProperties {
  return {
    display: 'grid',
    gridTemplateColumns: `repeat(auto-fill, minmax(${width}px, 1fr))`,
    gap: 24,
  };
}

const meta: Meta<typeof OhmyuiTimeline> = {
  title: 'Components/Timeline',
  component: OhmyuiTimeline,
  argTypes: {
    items: { control: false },
    orientation: { control: 'select', options: ['vertical', 'horizontal'] },
    align: { control: 'select', options: ['start', 'alternate'] },
    variant: { control: 'select', options: variants },
    size: { control: 'select', options: sizes },
    ariaLabel: { control: 'text' },
  },
  args: {
    items: order,
    orientation: 'vertical',
    align: 'start',
    variant: 'primary',
    size: 'md',
    ariaLabel: '',
  },
};
export default meta;
type Story = StoryObj<typeof meta>;

/* Playground */
export const Playground: Story = {};

/* Content */
export const History: Story = {
  name: 'Content / History of events',
  parameters: {
    docs: {
      description: {
        story:
          'Without `status` every event looks the same, as in a history. `variant` on an event gives it its own color. Dates as `YYYY-MM-DD` are written in the language of the page.',
      },
    },
  },
  args: { items: history, ariaLabel: 'Career' },
};
export const Alternate: Story = {
  name: 'Content / Both sides',
  parameters: {
    docs: {
      description: {
        story:
          'With `align="alternate"` the events go on both sides of the line in turn, with the date on the other side. Below 30em of width the timeline keeps one side.',
      },
    },
  },
  args: { align: 'alternate', items: history, ariaLabel: 'Career' },
};
export const Horizontal: Story = {
  name: 'Content / Row',
  parameters: {
    docs: {
      description: {
        story:
          'A horizontal timeline puts the events in a row. When they do not fit it scrolls, and it takes the focus so that the arrow keys can scroll it.',
      },
    },
  },
  args: { orientation: 'horizontal' },
};
export const CustomEvents: Story = {
  name: 'Content / Custom events',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          '`renderItem` replaces the title, date and text of each event with any content; the marker, the line and the state stay.',
      },
    },
  },
  render: () => (
    <OhmyuiTimeline
      ariaLabel="Exams"
      variant="tertiary"
      items={exams}
      renderItem={(item, index) => (
        <div style={box}>
          <OhmyuiText as="strong">{item.title}</OhmyuiText>
          <OhmyuiText as="span" color="muted">
            {`Exam ${index + 1} of ${exams.length}`}
          </OhmyuiText>
        </div>
      )}
    />
  ),
};
export const RightToLeft: Story = {
  name: 'Content / Right to left',
  parameters: { controls: { disable: true } },
  render: () => (
    <div dir="rtl" style={{ display: 'grid', gap: 32 }}>
      <OhmyuiTimeline ariaLabel="Right to left order" items={order} />
      <OhmyuiTimeline
        ariaLabel="Right to left career"
        align="alternate"
        items={history}
      />
    </div>
  ),
};

/* Variants */
export const Variants: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={gridOf(260)}>
      {variants.map((variant) => (
        <OhmyuiTimeline
          key={variant}
          size="sm"
          ariaLabel={`${variant} order`}
          variant={variant}
          items={order}
        />
      ))}
    </div>
  ),
};

/* Sizes */
export const Sizes: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={gridOf(300)}>
      {sizes.map((size) => (
        <OhmyuiTimeline
          key={size}
          ariaLabel={`Order, ${size}`}
          size={size}
          items={order}
        />
      ))}
    </div>
  ),
};

/* Accessibility */
export const Accessibility: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'The events are an ordered list named "Timeline" (or `ariaLabel`), so screen readers say how many there are and in which order. Markers and lines are hidden from screen readers; the state of each event is read after it ("Completed", "In progress", "Upcoming") and the event in progress is the current one (`aria-current="step"`). Dates are `time` elements with a `datetime` that machines can read.',
      },
    },
  },
};
