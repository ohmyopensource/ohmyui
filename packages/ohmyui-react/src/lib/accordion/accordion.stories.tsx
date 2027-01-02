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
 * @file accordion.stories.tsx
 * @description Storybook stories of Accordion: the accent colors, the sizes
 * and radii, multiple open items, disabled items and badges, panels with other
 * components and the accessibility notes.
 */

import type { Meta, StoryObj } from '@storybook/react-vite';
import { action } from 'storybook/actions';
import { OhmyuiButton } from '../button/button.js';
import {
  OhmyuiAccordion,
  type OhmyuiAccordionItem,
  type OhmyuiAccordionVariant,
} from './accordion.js';

const variants: OhmyuiAccordionVariant[] = [
  'primary',
  'secondary',
  'tertiary',
  'success',
  'warning',
  'error',
  'info',
  'neutral',
];

const faq: OhmyuiAccordionItem[] = [
  {
    title: 'What is OhMyUI!?',
    content:
      'The design system of OhMyOpenSource: design tokens and components for Angular and React, with Flutter to follow.',
  },
  {
    title: 'Is it free to use?',
    content:
      'Yes. It is open source under the Mozilla Public License 2.0, also in commercial projects.',
  },
  {
    title: 'Does it support a dark theme?',
    content:
      'Yes. The dark-theme class on an ancestor switches every component to the dark tokens.',
  },
  {
    title: 'How are the tokens customized?',
    content:
      'Every token is a CSS custom property with the --ohmyui- prefix, so a stylesheet can redefine it.',
  },
];

const withExtras: OhmyuiAccordionItem[] = [
  {
    title: 'Profile',
    content: 'Name, photo and contact details.',
    badge: 'Complete',
    badgeVariant: 'success',
  },
  {
    title: 'Billing',
    content: 'This section opens after the first payment.',
    disabled: true,
  },
  {
    title: 'Notifications',
    content: 'Emails and push notifications for new messages.',
    badge: '3 new',
    badgeVariant: 'info',
  },
];

/** Date of an exam with the button that books it. */
function ExamDate({ date }: { date: string }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
      <span style={{ flex: 1 }}>{date}</span>
      <div style={{ display: 'inline-flex' }}>
        <OhmyuiButton label="Book" size="sm" />
      </div>
    </div>
  );
}

const meta: Meta<typeof OhmyuiAccordion> = {
  title: 'Components/Accordion',
  component: OhmyuiAccordion,
  argTypes: {
    variant: { control: 'select', options: variants },
    size: { control: 'select', options: ['sm', 'md', 'lg'] },
    radius: { control: 'select', options: ['sm', 'md', 'lg'] },
    items: { control: 'object' },
    defaultOpenIndex: { control: false },
    multiple: { control: 'boolean' },
    headingLevel: { control: { type: 'number', min: 2, max: 6 } },
  },
  args: {
    items: faq,
    defaultOpenIndex: 0,
    variant: 'primary',
    size: 'md',
    radius: 'md',
    multiple: false,
    headingLevel: 3,
    onToggled: action('onToggled'),
  },
  render: (args) => (
    <div style={{ maxWidth: 560 }}>
      <OhmyuiAccordion {...args} />
    </div>
  ),
};
export default meta;
type Story = StoryObj<typeof meta>;

/* Playground */
export const Playground: Story = {};

/* Variants */
export const Variants: Story = {
  render: () => (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(2, 280px)',
        gap: 16,
      }}
    >
      {variants.map((variant) => (
        <OhmyuiAccordion
          key={variant}
          items={[
            {
              title: variant.charAt(0).toUpperCase() + variant.slice(1),
              content: 'The accent of the variant.',
            },
          ]}
          defaultOpenIndex={0}
          variant={variant}
          size="sm"
        />
      ))}
    </div>
  ),
};

/* Sizes */
export const Sizes: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 24, maxWidth: 560 }}>
      <OhmyuiAccordion items={faq.slice(0, 2)} size="sm" />
      <OhmyuiAccordion items={faq.slice(0, 2)} size="md" />
      <OhmyuiAccordion items={faq.slice(0, 2)} size="lg" />
    </div>
  ),
};

/* Radii */
export const Radii: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 24, maxWidth: 560 }}>
      <OhmyuiAccordion items={faq.slice(0, 2)} radius="sm" />
      <OhmyuiAccordion items={faq.slice(0, 2)} radius="md" />
      <OhmyuiAccordion items={faq.slice(0, 2)} radius="lg" />
    </div>
  ),
};

/* Behavior */
export const Multiple: Story = {
  name: 'Behavior / Multiple open items',
  args: { multiple: true, defaultOpenIndex: [0, 2] },
};
export const DisabledAndBadges: Story = {
  name: 'Behavior / Disabled items and badges',
  args: { items: withExtras, defaultOpenIndex: -1, variant: 'secondary' },
};

/* Content */
export const OtherComponents: Story = {
  name: 'Content / Other components',
  args: {
    items: [
      {
        title: 'Exam session',
        content: <ExamDate date="12 January, 9:00" />,
      },
      { title: 'Thesis', content: <ExamDate date="3 March, 15:00" /> },
    ],
  },
  argTypes: { items: { control: false } },
};

/* Accessibility */
export const Accessibility: Story = {
  name: 'Accessibility / Headings and keyboard',
  parameters: {
    docs: {
      description: {
        story:
          'Each header is a button inside a heading (`role="heading"` with `headingLevel`, 3 by default), with `aria-expanded` and `aria-controls`. Its panel is a region labeled by the button, and a closed panel is `inert`, so its content is out of the tab order. Enter and Space open and close an item; the arrow keys, Home and End move between the headers, skipping disabled items.',
      },
    },
  },
};
