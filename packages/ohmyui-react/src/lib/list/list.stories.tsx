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
 * @file list.stories.tsx
 * @description Storybook stories of List: rows, links, buttons, the choice of
 * one or more rows, custom rows, loading, empty, a right-to-left page, the
 * appearances, colors, sizes and accessibility.
 */

import type { CSSProperties } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { action } from 'storybook/actions';
import {
  Bell,
  BookOpen,
  Calendar,
  FileText,
  GraduationCap,
  Settings,
} from 'lucide-react';
import { OhmyuiBadge } from '../badge/badge.js';
import { OhmyuiButton } from '../button/button.js';
import { OhmyuiRouterProvider } from '../router/router.js';
import { OhmyuiText } from '../text/text.js';
import {
  OhmyuiList,
  type OhmyuiListAppearance,
  type OhmyuiListItem,
  type OhmyuiListSize,
  type OhmyuiListVariant,
} from './list.js';

const variants: OhmyuiListVariant[] = [
  'primary',
  'secondary',
  'tertiary',
  'success',
  'warning',
  'error',
  'info',
  'neutral',
];
const sizes: OhmyuiListSize[] = ['sm', 'md', 'lg'];
const appearances: OhmyuiListAppearance[] = ['plain', 'divided', 'cards'];

const people: OhmyuiListItem[] = [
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
const pages: OhmyuiListItem[] = [
  { id: 'courses', title: 'Courses', icon: <BookOpen />, href: '/courses' },
  { id: 'exams', title: 'Exams', icon: <GraduationCap />, href: '/exams' },
  {
    id: 'calendar',
    title: 'Calendar',
    description: 'Lessons and deadlines',
    icon: <Calendar />,
    href: '/calendar?view=week',
  },
  {
    id: 'documents',
    title: 'Documents',
    icon: <FileText />,
    href: '/documents',
    disabled: true,
  },
];
const settings: OhmyuiListItem[] = [
  {
    id: 'notifications',
    title: 'Notifications',
    description: 'Email, push and digest',
    icon: <Bell />,
  },
  {
    id: 'calendar',
    title: 'Calendar',
    description: 'Week start and time zone',
    icon: <Calendar />,
  },
  {
    id: 'general',
    title: 'General',
    description: 'Language and theme',
    icon: <Settings />,
  },
];
const courses: OhmyuiListItem[] = [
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

/** Grid of lists with a minimum width. */
function gridOf(width: number): CSSProperties {
  return {
    display: 'grid',
    gridTemplateColumns: `repeat(auto-fill, minmax(${width}px, 1fr))`,
    gap: 24,
    alignItems: 'start',
  };
}

const meta: Meta<typeof OhmyuiList> = {
  title: 'Components/List',
  component: OhmyuiList,
  decorators: [
    (Story) => (
      <OhmyuiRouterProvider navigate={action('navigate')}>
        <Story />
      </OhmyuiRouterProvider>
    ),
  ],
  argTypes: {
    items: { control: false },
    selection: { control: false },
    defaultSelection: { control: false },
    current: { control: 'text' },
    emptyIcon: { control: false },
    emptyActions: { control: false },
    appearance: { control: 'select', options: appearances },
    variant: { control: 'select', options: variants },
    size: { control: 'select', options: sizes },
  },
  args: {
    items: people,
    clickable: false,
    selectable: false,
    multiple: false,
    loading: false,
    loadingItems: 3,
    emptyTitle: '',
    emptyDescription: '',
    appearance: 'divided',
    framed: true,
    variant: 'primary',
    size: 'md',
    ariaLabel: 'Messages',
    onClicked: ({ item, index }) => action('onClicked')(item.title, index),
    onSelectionChange: action('onSelectionChange'),
  },
};
export default meta;
type Story = StoryObj<typeof meta>;

/* Playground */
export const Playground: Story = {};

/* Content */
export const Links: Story = {
  name: 'Content / Links',
  parameters: {
    docs: {
      description: {
        story:
          'Rows with `href` are links, with an arrow, which open with the router of OhmyuiRouterProvider; `current` marks the row of the page with `aria-current="page"`, tinted and with the accent bar. A disabled link is not a link.',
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
          'With `clickable` the rows without `href` are buttons that call `onClicked` with the row and its index.',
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
          'With `selectable` the list is a listbox: the arrows, Home, End and typed letters move between the rows, Space, Enter and a click choose one. The chosen row is tinted, with the accent bar and a check. The list keeps the keys of the chosen rows, from `defaultSelection`, or the application sets them with `selection` and `onSelectionChange`.',
      },
    },
  },
  args: {
    items: courses,
    selectable: true,
    defaultSelection: ['physics'],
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
    defaultSelection: ['analysis', 'programming'],
    ariaLabel: 'Courses',
  },
};
export const CustomRows: Story = {
  name: 'Content / Custom rows',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          '`renderItem` draws the content of each row, from the row, its index and whether it is chosen; the link, button or option around it stays.',
      },
    },
  },
  render: () => (
    <OhmyuiList
      ariaLabel="Courses"
      items={courses.slice(0, 4)}
      selectable
      multiple
      framed
      renderItem={(item, _index, selected) => (
        <>
          <OhmyuiText as="span" style={{ flex: 1 }}>
            {item.title}
          </OhmyuiText>
          <OhmyuiBadge
            size="sm"
            variant={selected ? 'primary' : 'neutral'}
            label={item.meta}
          />
        </>
      )}
    />
  ),
};
export const Loading: Story = {
  name: 'Content / Loading',
  args: { loading: true },
};
export const Empty: Story = {
  name: 'Content / Empty',
  parameters: {
    docs: {
      description: {
        story:
          'Without rows an empty state takes their place, with `emptyTitle`, `emptyDescription`, `emptyIcon` and `emptyActions`.',
      },
    },
  },
  args: {
    items: [],
    emptyTitle: 'No messages',
    emptyDescription: 'Messages from students and teachers appear here.',
    emptyActions: <OhmyuiButton size="sm" label="Write a message" />,
  },
};
export const RightToLeft: Story = {
  name: 'Content / Right to left',
  parameters: { controls: { disable: true } },
  render: () => (
    <div dir="rtl" style={{ maxWidth: 480 }}>
      <OhmyuiList ariaLabel="Sections" current="courses" items={pages} framed />
    </div>
  ),
};

/* Appearances */
export const Appearances: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={gridOf(300)}>
      {appearances.map((appearance) => (
        <OhmyuiList
          key={appearance}
          ariaLabel={appearance}
          appearance={appearance}
          framed={appearance === 'divided'}
          items={settings}
          clickable
        />
      ))}
    </div>
  ),
};

/* Variants */
export const Variants: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={gridOf(280)}>
      {variants.map((variant) => (
        <OhmyuiList
          key={variant}
          size="sm"
          ariaLabel={variant}
          variant={variant}
          items={settings.slice(0, 2)}
          selectable
          defaultSelection={['notifications']}
          framed
        />
      ))}
    </div>
  ),
};

/* Sizes */
export const Sizes: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={{ display: 'grid', gap: 24, maxWidth: 520 }}>
      {sizes.map((size) => (
        <OhmyuiList
          key={size}
          ariaLabel={`Size ${size}`}
          size={size}
          items={people.slice(0, 2)}
          framed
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
          'A list of rows is a `ul`; links and buttons are native, and the current row has `aria-current`. A list to choose from is a listbox with options, `aria-selected` and one option in the Tab order: the chosen one, or else the last one used or the first. Avatars and icons are hidden from screen readers, which hear the presence after the title ("Ada Lovelace, online"). While loading the list is `aria-busy` and screen readers hear "Loading".',
      },
    },
  },
  args: { selectable: true, defaultSelection: [2] },
};
