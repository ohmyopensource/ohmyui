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
 * @file description-list.stories.tsx
 * @description Storybook stories of DescriptionList: the layouts and the
 * appearances, a frame with actions, elements as values, pairs without a
 * value, a right-to-left page, colors, sizes and accessibility.
 */

import type { CSSProperties } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import {
  BookOpen,
  Calendar,
  GraduationCap,
  Mail,
  MapPin,
  Phone,
} from 'lucide-react';
import { OhmyuiBadge } from '../badge/badge.js';
import { OhmyuiButton } from '../button/button.js';
import { OhmyuiLink } from '../link/link.js';
import {
  OhmyuiDescriptionList,
  type OhmyuiDescriptionItem,
  type OhmyuiDescriptionListAppearance,
  type OhmyuiDescriptionListLayout,
  type OhmyuiDescriptionListSize,
  type OhmyuiDescriptionListVariant,
} from './description-list.js';

const variants: OhmyuiDescriptionListVariant[] = [
  'primary',
  'secondary',
  'tertiary',
  'success',
  'warning',
  'error',
  'info',
  'neutral',
];
const sizes: OhmyuiDescriptionListSize[] = ['sm', 'md', 'lg'];
const layouts: OhmyuiDescriptionListLayout[] = ['inline', 'stacked', 'grid'];
const appearances: OhmyuiDescriptionListAppearance[] = [
  'plain',
  'divided',
  'striped',
];

const student: OhmyuiDescriptionItem[] = [
  { term: 'Full name', value: 'Ada Lovelace' },
  { term: 'Student ID', value: 'S-104729' },
  { term: 'Email', value: 'ada.lovelace@example.org' },
  { term: 'Course', value: 'Computer Science, 3rd year' },
  { term: 'Exams passed', value: ['Analysis I', 'Algebra', 'Programming'] },
  { term: 'Phone' },
];
const withIcons: OhmyuiDescriptionItem[] = [
  { term: 'Email', value: 'ada.lovelace@example.org', icon: <Mail /> },
  { term: 'Phone', value: '+39 0874 404 111', icon: <Phone /> },
  { term: 'Campus', value: 'Campobasso', icon: <MapPin /> },
  { term: 'Enrolled', value: '1 October 2024', icon: <Calendar /> },
];
const facts: OhmyuiDescriptionItem[] = [
  { term: 'Course', value: 'Computer Science', icon: <GraduationCap /> },
  { term: 'Year', value: '3rd', icon: <Calendar /> },
  { term: 'Credits', value: '132 of 180', icon: <BookOpen /> },
  { term: 'Average', value: '29.4', icon: <BookOpen /> },
  {
    term: 'Thesis',
    value: 'Guarded swarms: a digital twin for robot coordination',
    icon: <BookOpen />,
    span: 2,
  },
];
const withElements: OhmyuiDescriptionItem[] = [
  { term: 'Full name', value: 'Ada Lovelace' },
  {
    term: 'Status',
    content: <OhmyuiBadge size="sm" variant="success" label="active" />,
  },
  {
    term: 'Website',
    content: (
      <OhmyuiLink
        mode="external"
        target="_self"
        href="https://example.org"
        label="example.org"
      />
    ),
  },
];

/** Column of lists. */
const column: CSSProperties = { display: 'grid', gap: 40, maxWidth: 760 };

const meta: Meta<typeof OhmyuiDescriptionList> = {
  title: 'Components/DescriptionList',
  component: OhmyuiDescriptionList,
  argTypes: {
    items: { control: false },
    actions: { control: false },
    layout: { control: 'select', options: layouts },
    appearance: { control: 'select', options: appearances },
    variant: { control: 'select', options: variants },
    size: { control: 'select', options: sizes },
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
type Story = StoryObj<typeof meta>;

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
  render: () => (
    <div style={column}>
      {layouts.map((layout) => (
        <OhmyuiDescriptionList
          key={layout}
          title={layout}
          layout={layout}
          items={withIcons}
        />
      ))}
    </div>
  ),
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
  render: () => (
    <div style={{ maxWidth: 360 }}>
      <OhmyuiDescriptionList title="Student" items={student} />
    </div>
  ),
};

/* Appearances */
export const Appearances: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={column}>
      {appearances.map((appearance) => (
        <OhmyuiDescriptionList
          key={appearance}
          title={appearance}
          appearance={appearance}
          items={student.slice(0, 4)}
        />
      ))}
      <OhmyuiDescriptionList
        title="striped grid"
        appearance="striped"
        layout="grid"
        items={facts.slice(0, 4)}
      />
    </div>
  ),
};

/* Content */
export const Framed: Story = {
  name: 'Content / Framed with actions',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          '`framed` draws a frame like a card. The `actions` stand beside the title.',
      },
    },
  },
  render: () => (
    <div style={{ maxWidth: 760 }}>
      <OhmyuiDescriptionList
        title="Student"
        subtitle="Personal details and enrollment."
        framed
        items={student}
        actions={<OhmyuiButton size="sm" variant="outline" label="Edit" />}
      />
    </div>
  ),
};
export const Elements: Story = {
  name: 'Content / Elements as values',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          '`content` of a pair shows elements in place of its value, such as a Badge or a Link.',
      },
    },
  },
  render: () => (
    <div style={{ maxWidth: 760 }}>
      <OhmyuiDescriptionList items={withElements} />
    </div>
  ),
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
  render: () => (
    <div dir="rtl" style={{ maxWidth: 760 }}>
      <OhmyuiDescriptionList title="Student" framed items={withIcons} />
    </div>
  ),
};

/* Variants */
export const Variants: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
        gap: 24,
      }}
    >
      {variants.map((variant) => (
        <OhmyuiDescriptionList
          key={variant}
          size="sm"
          layout="stacked"
          framed
          title={variant}
          variant={variant}
          items={withIcons.slice(0, 2)}
        />
      ))}
    </div>
  ),
};

/* Sizes */
export const Sizes: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={column}>
      {sizes.map((size) => (
        <OhmyuiDescriptionList
          key={size}
          title={`Size ${size}`}
          size={size}
          framed
          items={withIcons.slice(0, 3)}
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
          'Underneath it is a native `dl`, with each pair in a `div`: screen readers read each term with its values. The title is a heading of level `headingLevel` (3 by default). Icons are hidden from screen readers; a pair without a value is read as "Not provided".',
      },
    },
  },
  args: { items: withIcons, framed: true },
};
