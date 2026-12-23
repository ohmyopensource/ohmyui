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
 * @file accordion.stories.ts
 * @description Storybook stories of AccordionComponent: the accent colors, the
 * sizes and radii, multiple open items, disabled items and badges, a panel
 * template and the accessibility notes.
 */

import {
  moduleMetadata,
  type Meta,
  type StoryObj,
} from '@storybook/angular-vite';
import { fn } from 'storybook/test';
import { AccordionComponent } from './accordion';
import type { AccordionItem } from './accordion';
import { ButtonComponent } from '../button/button';

const faq: AccordionItem[] = [
  {
    title: 'What is OhMyUI!?',
    content:
      'The design system of OhMyOpenSource: design tokens and components for Angular, with Flutter and React to follow.',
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

const withExtras: AccordionItem[] = [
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

const meta: Meta<AccordionComponent> = {
  title: 'Components/Accordion',
  component: AccordionComponent,
  decorators: [moduleMetadata({ imports: [ButtonComponent] })],
  argTypes: {
    variant: {
      control: 'select',
      options: [
        'primary',
        'secondary',
        'tertiary',
        'success',
        'warning',
        'error',
        'info',
        'neutral',
      ],
    },
    size: { control: 'select', options: ['sm', 'md', 'lg'] },
    radius: { control: 'select', options: ['sm', 'md', 'lg'] },
    items: { control: 'object' },
    defaultOpenIndex: { control: 'object' },
    multiple: { control: 'boolean' },
    headingLevel: { control: { type: 'number', min: 2, max: 6 } },
    toggled: { action: 'toggled' },
  },
  args: {
    items: faq,
    defaultOpenIndex: 0,
    variant: 'primary',
    size: 'md',
    radius: 'md',
    multiple: false,
    headingLevel: 3,
    toggled: fn(),
  },
  render: (args) => ({
    props: args,
    template: `
      <div style="max-width: 560px">
        <ohmyui-accordion
          [items]="items" [defaultOpenIndex]="defaultOpenIndex"
          [variant]="variant" [size]="size" [radius]="radius"
          [multiple]="multiple" [headingLevel]="headingLevel"
          (toggled)="toggled($event)"
        ></ohmyui-accordion>
      </div>
    `,
  }),
};
export default meta;
type Story = StoryObj<AccordionComponent>;

/* Playground */
export const Playground: Story = {};

/* Variants */
export const Variants: Story = {
  render: () => ({
    props: {
      accordions: [
        'primary',
        'secondary',
        'tertiary',
        'success',
        'warning',
        'error',
        'info',
        'neutral',
      ].map((variant) => ({
        variant,
        items: [
          {
            title: variant.charAt(0).toUpperCase() + variant.slice(1),
            content: 'The accent of the variant.',
          },
        ],
      })),
    },
    template: `
      <div style="display: grid; grid-template-columns: repeat(2, 280px); gap: 16px">
        @for (accordion of accordions; track accordion.variant) {
          <ohmyui-accordion [items]="accordion.items" [defaultOpenIndex]="0" [variant]="accordion.variant" size="sm" />
        }
      </div>
    `,
  }),
};

/* Sizes */
export const Sizes: Story = {
  render: () => ({
    props: { items: faq.slice(0, 2) },
    template: `
      <div style="display: grid; gap: 24px; max-width: 560px">
        <ohmyui-accordion [items]="items" size="sm" />
        <ohmyui-accordion [items]="items" size="md" />
        <ohmyui-accordion [items]="items" size="lg" />
      </div>
    `,
  }),
};

/* Radii */
export const Radii: Story = {
  render: () => ({
    props: { items: faq.slice(0, 2) },
    template: `
      <div style="display: grid; gap: 24px; max-width: 560px">
        <ohmyui-accordion [items]="items" radius="sm" />
        <ohmyui-accordion [items]="items" radius="md" />
        <ohmyui-accordion [items]="items" radius="lg" />
      </div>
    `,
  }),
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
export const PanelTemplate: Story = {
  name: 'Content / Panel template',
  render: () => ({
    props: {
      items: [
        { title: 'Exam session', content: '' },
        { title: 'Thesis', content: '' },
      ],
      dates: ['12 January, 9:00', '3 March, 15:00'],
    },
    template: `
      <div style="max-width: 560px">
        <ohmyui-accordion [items]="items" [defaultOpenIndex]="0" [contentTemplate]="panel" />
        <ng-template #panel let-item let-index="index">
          <div style="display: flex; align-items: center; gap: 16px">
            <span style="flex: 1">{{ item.title }}: {{ dates[index] }}</span>
            <div style="display: inline-flex">
              <ohmyui-button label="Book" size="sm" />
            </div>
          </div>
        </ng-template>
      </div>
    `,
  }),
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
