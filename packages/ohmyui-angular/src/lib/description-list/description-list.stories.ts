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
 * @file description-list.stories.ts
 * @description Storybook stories of DescriptionListComponent: the three
 * layouts, the looks, a grid with wide pairs, templates of the values,
 * pairs without a value, a frame with a title and actions, the narrow list,
 * colors, sizes, a right-to-left page and accessibility.
 */

import type { Meta, StoryObj } from '@storybook/angular-vite';
import { moduleMetadata } from '@storybook/angular-vite';
import {
  LucideBookOpen,
  LucideCalendar,
  LucideGraduationCap,
  LucideMail,
  LucideMapPin,
  LucidePhone,
} from '@lucide/angular';
import { BadgeComponent } from '../badge/badge';
import { ButtonComponent } from '../button/button';
import { LinkComponent } from '../link/link';
import { DescriptionListComponent } from './description-list';
import type {
  DescriptionItem,
  DescriptionListVariant,
} from './description-list';
import { DescriptionValueDirective } from './description-value';

const variants: DescriptionListVariant[] = [
  'primary',
  'secondary',
  'tertiary',
  'success',
  'warning',
  'error',
  'info',
  'neutral',
];

const student: DescriptionItem[] = [
  { term: 'Full name', value: 'Ada Lovelace' },
  { term: 'Student ID', value: 'S-104729' },
  { term: 'Email', value: 'ada.lovelace@example.org' },
  { term: 'Course', value: 'Computer Science, 3rd year' },
  { term: 'Exams passed', value: ['Analysis I', 'Algebra', 'Programming'] },
  { term: 'Phone' },
];

const withIcons: DescriptionItem[] = [
  { term: 'Email', value: 'ada.lovelace@example.org', icon: LucideMail.icon },
  { term: 'Phone', value: '+39 0874 404 111', icon: LucidePhone.icon },
  { term: 'Campus', value: 'Campobasso', icon: LucideMapPin.icon },
  { term: 'Enrolled', value: '1 October 2024', icon: LucideCalendar.icon },
];

const facts: DescriptionItem[] = [
  { term: 'Course', value: 'Computer Science', icon: LucideGraduationCap.icon },
  { term: 'Year', value: '3rd', icon: LucideCalendar.icon },
  { term: 'Credits', value: '132 of 180', icon: LucideBookOpen.icon },
  { term: 'Average', value: '29.4', icon: LucideBookOpen.icon },
  {
    term: 'Thesis',
    value: 'Guarded swarms: a digital twin for robot coordination',
    icon: LucideBookOpen.icon,
    span: 2,
  },
];

const meta: Meta<DescriptionListComponent> = {
  title: 'Components/DescriptionList',
  component: DescriptionListComponent,
  decorators: [
    moduleMetadata({
      imports: [
        BadgeComponent,
        ButtonComponent,
        LinkComponent,
        DescriptionValueDirective,
      ],
    }),
  ],
  argTypes: {
    layout: { control: 'select', options: ['inline', 'stacked', 'grid'] },
    appearance: {
      control: 'select',
      options: ['plain', 'divided', 'striped'],
    },
    variant: { control: 'select', options: variants },
    size: { control: 'select', options: ['sm', 'md', 'lg'] },
  },
  args: {
    items: student,
    layout: 'inline',
    columns: 2,
    appearance: 'divided',
    variant: 'primary',
    size: 'md',
    title: 'Student',
    subtitle: 'Personal details and enrollment.',
    headingLevel: 3,
    framed: false,
    emptyText: '',
    stackBelow: 480,
  },
};
export default meta;
type Story = StoryObj<DescriptionListComponent>;

/* Playground */
export const Playground: Story = {};

/* Layouts */
export const Layouts: Story = {
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          '`inline` puts each value beside its term, `stacked` under it, `grid` under it in up to `columns` columns.',
      },
    },
  },
  render: () => ({
    props: { items: withIcons },
    template: `
      <div style="display: grid; gap: 40px; max-width: 760px">
        <ohmyui-description-list title="Inline" [items]="items" />
        <ohmyui-description-list title="Stacked" layout="stacked" [items]="items" />
        <ohmyui-description-list title="Grid" layout="grid" [columns]="2" [items]="items" />
      </div>
    `,
  }),
};

export const Grid: Story = {
  name: 'Layouts / Grid',
  parameters: {
    docs: {
      description: {
        story:
          'A pair with `span` takes more columns. The grid loses a column every time a column would be narrower than 12em: resize the page to see it.',
      },
    },
  },
  args: {
    items: facts,
    layout: 'grid',
    columns: 4,
    title: 'Career',
    subtitle: '',
  },
};

export const Narrow: Story = {
  name: 'Layouts / Narrow',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Below `stackBelow` pixels of width (480 by default) values beside their term go under it.',
      },
    },
  },
  render: () => ({
    props: { items: student },
    template: `
      <div style="max-width: 360px">
        <ohmyui-description-list title="Student" [items]="items" />
      </div>
    `,
  }),
};

/* Appearances */
export const Appearances: Story = {
  parameters: { controls: { disable: true } },
  render: () => ({
    props: { items: student.slice(0, 4), facts: facts.slice(0, 4) },
    template: `
      <div style="display: grid; gap: 40px; max-width: 760px">
        <ohmyui-description-list title="Plain" appearance="plain" [items]="items" />
        <ohmyui-description-list title="Divided" appearance="divided" [items]="items" />
        <ohmyui-description-list title="Striped" appearance="striped" [items]="items" />
        <ohmyui-description-list title="Striped grid" appearance="striped" layout="grid" [items]="facts" />
      </div>
    `,
  }),
};

/* Content */
export const Framed: Story = {
  name: 'Content / Framed with actions',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          '`framed` draws a frame like a card. The actions projected with `ohmyuiDescriptionListActions` stand beside the title.',
      },
    },
  },
  render: () => ({
    props: { items: student },
    template: `
      <div style="max-width: 760px">
        <ohmyui-description-list
          title="Student"
          subtitle="Personal details and enrollment."
          [framed]="true"
          [items]="items"
        >
          <span ohmyuiDescriptionListActions style="display: inline-block">
            <ohmyui-button size="sm" variant="outline" label="Edit" />
          </span>
        </ohmyui-description-list>
      </div>
    `,
  }),
};

export const Templates: Story = {
  name: 'Content / Value templates',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'An `ng-template` with `ohmyuiDescriptionValue="<key>"` draws the value of the pairs with that `key`, with the pair, the value and the index.',
      },
    },
  },
  render: () => ({
    props: {
      items: [
        { term: 'Full name', value: 'Ada Lovelace' },
        { term: 'Status', value: 'active', key: 'status' },
        { term: 'Website', value: 'https://example.org', key: 'link' },
      ],
    },
    template: `
      <div style="max-width: 760px">
        <ohmyui-description-list [items]="items">
          <ng-template ohmyuiDescriptionValue="status" let-value="value">
            <ohmyui-badge size="sm" variant="success" [label]="value" />
          </ng-template>
          <ng-template ohmyuiDescriptionValue="link" let-value="value">
            <ohmyui-link mode="external" target="_self" [href]="value" [label]="value" />
          </ng-template>
        </ohmyui-description-list>
      </div>
    `,
  }),
};

export const Empty: Story = {
  name: 'Content / Without a value',
  parameters: {
    docs: {
      description: {
        story:
          'A pair without a value shows a dash, read as "Not provided" by screen readers, or `emptyText`.',
      },
    },
  },
  args: {
    items: [
      { term: 'Phone' },
      { term: 'Second email', value: '' },
      { term: 'Notes', value: [] },
    ],
    title: '',
    subtitle: '',
  },
};

export const RightToLeft: Story = {
  name: 'Content / Right to left',
  parameters: { controls: { disable: true } },
  render: () => ({
    props: { items: withIcons },
    template: `
      <div dir="rtl" style="max-width: 760px">
        <ohmyui-description-list title="Student" [framed]="true" [items]="items" />
      </div>
    `,
  }),
};

/* Variants */
export const Variants: Story = {
  parameters: { controls: { disable: true } },
  render: () => ({
    props: { variants, items: withIcons.slice(0, 2) },
    template: `
      <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(320px, 1fr)); gap: 24px">
        @for (variant of variants; track variant) {
          <ohmyui-description-list
            size="sm"
            layout="stacked"
            [framed]="true"
            [title]="variant"
            [variant]="variant"
            [items]="items"
          />
        }
      </div>
    `,
  }),
};

/* Sizes */
export const Sizes: Story = {
  parameters: { controls: { disable: true } },
  render: () => ({
    props: { sizes: ['sm', 'md', 'lg'], items: withIcons.slice(0, 3) },
    template: `
      <div style="display: grid; gap: 40px; max-width: 760px">
        @for (size of sizes; track size) {
          <ohmyui-description-list
            [title]="'Size ' + size"
            [size]="size"
            [framed]="true"
            [items]="items"
          />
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
          'Underneath it is a native `dl`, with each pair in a `div`: screen readers read each term with its values. The title is a heading of level `headingLevel` (3 by default). Icons are hidden from screen readers; a pair without a value is read as "Not provided".',
      },
    },
  },
  args: { items: withIcons, framed: true },
};
