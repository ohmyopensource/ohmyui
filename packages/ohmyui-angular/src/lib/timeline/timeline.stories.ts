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
 * @file timeline.stories.ts
 * @description Storybook stories of TimelineComponent: a process with its
 * states, a history of events, both sides of the line, a row, colors, sizes,
 * a template for the events, a right-to-left page and accessibility.
 */

import type { Meta, StoryObj } from '@storybook/angular-vite';
import {
  LucideBadgeCheck,
  LucideBookOpen,
  LucideClipboardCheck,
  LucideFileText,
  LucideGraduationCap,
  LucidePackage,
  LucideTruck,
} from '@lucide/angular';
import { TimelineComponent } from './timeline';
import type { TimelineItem, TimelineVariant } from './timeline';

const variants: TimelineVariant[] = [
  'primary',
  'secondary',
  'tertiary',
  'success',
  'warning',
  'error',
  'info',
  'neutral',
];

const order: TimelineItem[] = [
  {
    title: 'Order placed',
    date: '2026-12-01T10:12:00',
    description: 'Payment confirmed.',
    icon: LucideClipboardCheck.icon,
    status: 'done',
  },
  {
    title: 'Packed',
    date: '2026-12-02T08:40:00',
    icon: LucidePackage.icon,
    status: 'done',
  },
  {
    title: 'Shipped',
    date: '2026-12-03T15:05:00',
    description: 'The courier is bringing the parcel to your city.',
    icon: LucideTruck.icon,
    status: 'current',
  },
  {
    title: 'Delivered',
    dateLabel: 'Expected on Saturday',
    icon: LucideBadgeCheck.icon,
    status: 'upcoming',
  },
];

const history: TimelineItem[] = [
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

const meta: Meta<TimelineComponent> = {
  title: 'Components/Timeline',
  component: TimelineComponent,
  argTypes: {
    orientation: { control: 'select', options: ['vertical', 'horizontal'] },
    align: { control: 'select', options: ['start', 'alternate'] },
    variant: { control: 'select', options: variants },
    size: { control: 'select', options: ['sm', 'md', 'lg'] },
    ariaLabel: { control: 'text' },
    items: { control: 'object' },
  },
  args: {
    items: order,
    orientation: 'vertical',
    align: 'start',
    variant: 'primary',
    size: 'md',
    itemTemplate: null,
    ariaLabel: '',
  },
};
export default meta;
type Story = StoryObj<TimelineComponent>;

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

export const Template: Story = {
  name: 'Content / Template',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          '`itemTemplate` replaces the title, date and text of each event with any content; the marker, the line and the state stay.',
      },
    },
  },
  render: () => ({
    props: {
      items: [
        { title: 'Algorithms', icon: LucideBookOpen.icon, status: 'done' },
        { title: 'Databases', icon: LucideFileText.icon, status: 'current' },
        {
          title: 'Graduation',
          icon: LucideGraduationCap.icon,
          status: 'upcoming',
        },
      ],
    },
    template: `
      <ng-template #exam let-item let-index="index">
        <div style="display: flex; justify-content: space-between; gap: 12px; padding: 10px 14px; border: 1px solid var(--ohmyui-color-border-default); border-radius: 10px; background: var(--ohmyui-color-surface-default)">
          <strong style="font-family: var(--ohmyui-font-family-heading)">{{ item.title }}</strong>
          <span style="color: var(--ohmyui-color-text-subtle)">Exam {{ index + 1 }} of 3</span>
        </div>
      </ng-template>
      <ohmyui-timeline ariaLabel="Exams" variant="tertiary" [items]="items" [itemTemplate]="exam" />
    `,
  }),
};

export const RightToLeft: Story = {
  name: 'Content / Right to left',
  parameters: { controls: { disable: true } },
  render: () => ({
    props: { order, history },
    template: `
      <div dir="rtl" style="display: grid; gap: 32px">
        <ohmyui-timeline ariaLabel="Right to left order" [items]="order" />
        <ohmyui-timeline ariaLabel="Right to left career" align="alternate" [items]="history" />
      </div>
    `,
  }),
};

/* Variants */
export const Variants: Story = {
  parameters: { controls: { disable: true } },
  render: () => ({
    props: { variants, order },
    template: `
      <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 24px">
        @for (variant of variants; track variant) {
          <ohmyui-timeline size="sm" [ariaLabel]="variant + ' order'" [variant]="variant" [items]="order" />
        }
      </div>
    `,
  }),
};

/* Sizes */
export const Sizes: Story = {
  parameters: { controls: { disable: true } },
  render: () => ({
    props: { sizes: ['sm', 'md', 'lg'], order },
    template: `
      <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 24px">
        @for (size of sizes; track size) {
          <ohmyui-timeline [ariaLabel]="'Order, ' + size" [size]="size" [items]="order" />
        }
      </div>
    `,
  }),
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
