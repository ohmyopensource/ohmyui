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
 * @file list.stories.ts
 * @description Storybook stories of ListComponent: rows with avatars,
 * icons, texts and badges, links with the current page, buttons, a listbox
 * to choose one or more rows, a row template, loading, empty state, looks,
 * colors, sizes, a right-to-left page and accessibility.
 */

import type { Meta, StoryObj } from '@storybook/angular-vite';
import { applicationConfig, moduleMetadata } from '@storybook/angular-vite';
import {
  provideRouter,
  withDisabledInitialNavigation,
  withHashLocation,
} from '@angular/router';
import {
  LucideBell,
  LucideBookOpen,
  LucideCalendar,
  LucideFileText,
  LucideGraduationCap,
  LucideSettings,
} from '@lucide/angular';
import { fn } from 'storybook/test';
import { BadgeComponent } from '../badge/badge';
import { ButtonComponent } from '../button/button';
import { ListComponent } from './list';
import type { ListItem, ListVariant } from './list';

const variants: ListVariant[] = [
  'primary',
  'secondary',
  'tertiary',
  'success',
  'warning',
  'error',
  'info',
  'neutral',
];

const people: ListItem[] = [
  {
    id: 1,
    title: 'Ada Lovelace',
    description: 'Can you share the notes of the last lesson?',
    meta: '10:24',
    avatar: { name: 'Ada Lovelace', status: 'online' },
    badge: 2,
  },
  {
    id: 2,
    title: 'Alan Turing',
    description: 'The exam is moved to Thursday at 9.',
    meta: '09:02',
    avatar: { name: 'Alan Turing', status: 'away' },
  },
  {
    id: 3,
    title: 'Grace Hopper',
    description: 'Thanks, see you tomorrow!',
    meta: 'Yesterday',
    avatar: { name: 'Grace Hopper', status: 'offline' },
  },
  {
    id: 4,
    title: 'Linus Torvalds',
    description: 'I pushed the fix to the lab repository.',
    meta: 'Mon',
    avatar: { name: 'Linus Torvalds', status: 'busy' },
    badge: 'New',
    badgeVariant: 'success',
  },
];

const pages: ListItem[] = [
  {
    id: 'courses',
    title: 'Courses',
    icon: LucideBookOpen.icon,
    href: '/courses',
  },
  {
    id: 'exams',
    title: 'Exams',
    icon: LucideGraduationCap.icon,
    href: '/exams',
  },
  {
    id: 'calendar',
    title: 'Calendar',
    description: 'Lessons and deadlines',
    icon: LucideCalendar.icon,
    href: '/calendar?view=week',
  },
  {
    id: 'documents',
    title: 'Documents',
    icon: LucideFileText.icon,
    href: '/documents',
    disabled: true,
  },
];

const settings: ListItem[] = [
  {
    id: 'notifications',
    title: 'Notifications',
    description: 'Email, push and digest',
    icon: LucideBell.icon,
  },
  {
    id: 'calendar',
    title: 'Calendar',
    description: 'Week start and time zone',
    icon: LucideCalendar.icon,
  },
  {
    id: 'general',
    title: 'General',
    description: 'Language and theme',
    icon: LucideSettings.icon,
  },
];

const courses: ListItem[] = [
  {
    id: 'analysis',
    title: 'Analysis I',
    description: '9 credits',
    meta: 'Fall',
  },
  {
    id: 'algebra',
    title: 'Linear algebra',
    description: '6 credits',
    meta: 'Fall',
  },
  { id: 'physics', title: 'Physics', description: '9 credits', meta: 'Spring' },
  {
    id: 'programming',
    title: 'Programming',
    description: '12 credits',
    meta: 'Spring',
  },
  {
    id: 'databases',
    title: 'Databases',
    description: 'Full',
    meta: 'Spring',
    disabled: true,
  },
];

const meta: Meta<ListComponent> = {
  title: 'Components/List',
  component: ListComponent,
  decorators: [
    applicationConfig({
      providers: [
        provideRouter(
          [{ path: '**', children: [] }],
          withHashLocation(),
          withDisabledInitialNavigation(),
        ),
      ],
    }),
    moduleMetadata({ imports: [BadgeComponent, ButtonComponent] }),
  ],
  argTypes: {
    appearance: { control: 'select', options: ['plain', 'divided', 'cards'] },
    variant: { control: 'select', options: variants },
    size: { control: 'select', options: ['sm', 'md', 'lg'] },
    clicked: { action: 'clicked' },
    selectionChange: { action: 'selectionChange' },
  },
  args: {
    items: people,
    clickable: false,
    selectable: false,
    multiple: false,
    selection: [],
    current: null,
    loading: false,
    loadingItems: 3,
    emptyTitle: '',
    emptyDescription: '',
    appearance: 'divided',
    framed: true,
    variant: 'primary',
    size: 'md',
    itemTemplate: null,
    ariaLabel: 'Messages',
    clicked: fn(),
    selectionChange: fn(),
  },
};
export default meta;
type Story = StoryObj<ListComponent>;

/* Playground */
export const Playground: Story = {};

/* Content */
export const Links: Story = {
  name: 'Content / Links',
  parameters: {
    docs: {
      description: {
        story:
          'Rows with `href` are router links, with an arrow; `current` marks the row of the page with `aria-current="page"`, tinted and with the accent bar. A disabled link is not a link.',
      },
    },
  },
  args: { items: pages, current: 'exams', ariaLabel: 'Sections' },
};

export const Buttons: Story = {
  name: 'Content / Buttons',
  parameters: {
    docs: {
      description: {
        story:
          'With `clickable` the rows without `href` are buttons that emit `clicked` with the row and its index.',
      },
    },
  },
  args: { items: settings, clickable: true, ariaLabel: 'Settings' },
};

export const ChooseOne: Story = {
  name: 'Content / Choose one',
  parameters: {
    docs: {
      description: {
        story:
          'With `selectable` the list is a listbox: the arrows, Home, End and typed letters move between the rows, Space, Enter and a click choose one. The chosen row is tinted, with the accent bar and a check; `selectionChange` emits the keys.',
      },
    },
  },
  args: {
    items: courses,
    selectable: true,
    selection: ['physics'],
    ariaLabel: 'Courses',
  },
};

export const ChooseMany: Story = {
  name: 'Content / Choose many',
  parameters: {
    docs: {
      description: {
        story:
          'With `multiple` Space, Enter and a click add or remove a row, and Ctrl+A (Cmd+A) chooses them all, or none when all are chosen.',
      },
    },
  },
  args: {
    items: courses,
    selectable: true,
    multiple: true,
    selection: ['analysis', 'programming'],
    ariaLabel: 'Courses',
  },
};

export const Template: Story = {
  name: 'Content / Row template',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          '`itemTemplate` draws the content of each row, with the row, its index and whether it is chosen; the link, button or option around it stays.',
      },
    },
  },
  render: () => ({
    props: { items: courses.slice(0, 4) },
    template: `
      <ng-template #row let-item let-selected="selected">
        <span style="flex: 1">{{ item.title }}</span>
        <ohmyui-badge size="sm" [variant]="selected ? 'primary' : 'neutral'" [label]="item.meta" />
      </ng-template>
      <ohmyui-list
        ariaLabel="Courses"
        [items]="items"
        [selectable]="true"
        [multiple]="true"
        [framed]="true"
        [itemTemplate]="row"
      />
    `,
  }),
};

export const Loading: Story = {
  name: 'Content / Loading',
  args: { loading: true },
};

export const Empty: Story = {
  name: 'Content / Empty',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Without rows an empty state takes their place, with `emptyTitle`, `emptyDescription`, `emptyIcon` and the actions projected with `ohmyuiListEmptyActions`.',
      },
    },
  },
  render: () => ({
    template: `
      <ohmyui-list
        emptyTitle="No messages"
        emptyDescription="Messages from students and teachers appear here."
        [items]="[]"
        [framed]="true"
      >
        <span ohmyuiListEmptyActions style="display: inline-block">
          <ohmyui-button size="sm" label="Write a message" />
        </span>
      </ohmyui-list>
    `,
  }),
};

export const RightToLeft: Story = {
  name: 'Content / Right to left',
  parameters: { controls: { disable: true } },
  render: () => ({
    props: { items: pages },
    template: `
      <div dir="rtl" style="max-width: 480px">
        <ohmyui-list ariaLabel="Sections" current="courses" [items]="items" [framed]="true" />
      </div>
    `,
  }),
};

/* Appearances */
export const Appearances: Story = {
  parameters: { controls: { disable: true } },
  render: () => ({
    props: { items: settings },
    template: `
      <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 24px; align-items: start">
        <ohmyui-list ariaLabel="Plain" appearance="plain" [items]="items" [clickable]="true" />
        <ohmyui-list ariaLabel="Divided" appearance="divided" [items]="items" [clickable]="true" [framed]="true" />
        <ohmyui-list ariaLabel="Cards" appearance="cards" [items]="items" [clickable]="true" />
      </div>
    `,
  }),
};

/* Variants */
export const Variants: Story = {
  parameters: { controls: { disable: true } },
  render: () => ({
    props: { variants, items: settings.slice(0, 2) },
    template: `
      <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 24px">
        @for (variant of variants; track variant) {
          <ohmyui-list
            size="sm"
            [ariaLabel]="variant"
            [variant]="variant"
            [items]="items"
            [selectable]="true"
            [selection]="['notifications']"
            [framed]="true"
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
    props: { sizes: ['sm', 'md', 'lg'], items: people.slice(0, 2) },
    template: `
      <div style="display: grid; gap: 24px; max-width: 520px">
        @for (size of sizes; track size) {
          <ohmyui-list [ariaLabel]="'Size ' + size" [size]="size" [items]="items" [framed]="true" />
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
          'A list of rows is a `ul`; links and buttons are native, and the current row has `aria-current`. A list to choose from is a listbox with options, `aria-selected` and one option in the Tab order, the chosen one or the first. Avatars and icons are hidden from screen readers, which hear the presence after the title ("Ada Lovelace, online"). While loading the list is `aria-busy` and screen readers hear "Loading".',
      },
    },
  },
  args: {
    selectable: true,
    selection: [2],
  },
};
