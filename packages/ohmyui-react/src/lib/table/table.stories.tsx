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
 * @file table.stories.tsx
 * @description Storybook stories of Table: the selection, custom cells,
 * loading, empty, scrolling, rows as cards, a right-to-left page, colors,
 * densities and accessibility.
 */

import type { Meta, StoryObj } from '@storybook/react-vite';
import { action } from 'storybook/actions';
import { OhmyuiBadge, type OhmyuiBadgeVariant } from '../badge/badge.js';
import { OhmyuiButton } from '../button/button.js';
import {
  OhmyuiTable,
  type OhmyuiTableColumn,
  type OhmyuiTableSize,
  type OhmyuiTableVariant,
} from './table.js';

interface Student {
  id: number;
  name: string;
  course: string;
  year: number;
  average: number;
  status: 'active' | 'graduated' | 'suspended';
}

const variants: OhmyuiTableVariant[] = [
  'primary',
  'secondary',
  'tertiary',
  'success',
  'warning',
  'error',
  'info',
  'neutral',
];
const sizes: OhmyuiTableSize[] = ['sm', 'md', 'lg'];

const students: Student[] = [
  {
    id: 1,
    name: 'Ada Lovelace',
    course: 'Computer Science',
    year: 3,
    average: 29.4,
    status: 'active',
  },
  {
    id: 2,
    name: 'Alan Turing',
    course: 'Mathematics',
    year: 2,
    average: 28.1,
    status: 'active',
  },
  {
    id: 3,
    name: 'Grace Hopper',
    course: 'Computer Science',
    year: 5,
    average: 30,
    status: 'graduated',
  },
  {
    id: 4,
    name: 'Linus Torvalds',
    course: 'Software Engineering',
    year: 1,
    average: 26.7,
    status: 'active',
  },
  {
    id: 5,
    name: 'Margaret Hamilton',
    course: 'Aerospace Engineering',
    year: 4,
    average: 29.8,
    status: 'suspended',
  },
];
const manyStudents: Student[] = Array.from({ length: 24 }, (_, index) => {
  const student = students[index % students.length];
  const group = Math.floor(index / students.length) + 1;
  return { ...student, id: index + 1, name: `${student.name} ${group}` };
});

const columns: OhmyuiTableColumn<Student>[] = [
  { key: 'name', label: 'Name', sortable: true },
  { key: 'course', label: 'Course', sortable: true },
  { key: 'year', label: 'Year', sortable: true, align: 'end' },
  {
    key: 'average',
    label: 'Average',
    sortable: true,
    align: 'end',
    format: (_value, { average }) => average.toFixed(1),
  },
  { key: 'status', label: 'Status' },
];
const statusVariants: Record<Student['status'], OhmyuiBadgeVariant> = {
  active: 'success',
  graduated: 'info',
  suspended: 'warning',
};
const customColumns: OhmyuiTableColumn<Student>[] = [
  ...columns.slice(0, 4),
  {
    key: 'status',
    label: 'Status',
    render: (_value, { status }) => (
      <OhmyuiBadge size="sm" variant={statusVariants[status]} label={status} />
    ),
  },
  {
    key: 'actions',
    label: 'Actions',
    labelHidden: true,
    align: 'end',
    render: (_value, { name }) => (
      <OhmyuiButton size="xs" variant="ghost" label={`Open ${name}`} />
    ),
  },
];

const meta: Meta<typeof OhmyuiTable<Student>> = {
  title: 'Components/Table',
  component: OhmyuiTable,
  argTypes: {
    columns: { control: false },
    rows: { control: false },
    rowKey: { control: false },
    sort: { control: false },
    defaultSort: { control: false },
    selection: { control: false },
    defaultSelection: { control: false },
    emptyIcon: { control: false },
    emptyActions: { control: false },
    variant: { control: 'select', options: variants },
    size: { control: 'select', options: sizes },
  },
  args: {
    columns,
    rows: students,
    rowLabel: '',
    caption: 'Students',
    ariaLabel: '',
    manualSort: false,
    selectable: false,
    loading: false,
    loadingRows: 5,
    emptyTitle: '',
    emptyDescription: '',
    variant: 'primary',
    size: 'md',
    striped: false,
    maxHeight: '',
    stackBelow: 640,
    onSortChange: action('onSortChange'),
    onSelectionChange: action('onSelectionChange'),
  },
};
export default meta;
type Story = StoryObj<typeof meta>;

/* Playground */
export const Playground: Story = {};

/* Content */
export const Selection: Story = {
  name: 'Content / Selection',
  parameters: {
    docs: {
      description: {
        story:
          '`selectable` adds a checkbox to each row, named after the first column ("Select Ada Lovelace"), and one in the header that selects or deselects every row shown. The table keeps the keys of the selected rows (`rowKey`, `id` by default), from `defaultSelection`, or the application sets them with `selection` and `onSelectionChange`.',
      },
    },
  },
  args: { selectable: true, defaultSelection: [2, 5] },
};
export const CustomCells: Story = {
  name: 'Content / Custom cells',
  parameters: {
    docs: {
      description: {
        story:
          '`render` of a column draws its cells, from the value, the row and its position. Columns without data, as the actions, have a `label` for screen readers and `labelHidden`.',
      },
    },
  },
  args: { columns: customColumns },
};
export const Loading: Story = {
  name: 'Content / Loading',
  args: { loading: true, selectable: true, loadingRows: 4 },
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
    rows: [],
    emptyTitle: 'No students yet',
    emptyDescription: 'Students appear here after they enroll.',
    emptyActions: <OhmyuiButton size="sm" label="Enroll a student" />,
  },
};
export const Scrolling: Story = {
  name: 'Content / Scrolling',
  parameters: {
    docs: {
      description: {
        story:
          'With `maxHeight` the rows scroll under the headers, which stay on top. A frame that scrolls takes the focus, so that the keyboard can scroll it.',
      },
    },
  },
  args: { rows: manyStudents, maxHeight: '320px', striped: true },
};
export const Stacked: Story = {
  name: 'Content / Rows as cards',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Below `stackBelow` pixels of width (640 by default) each row becomes a card with the label of each value; the sort buttons and the checkbox to select all stay above the cards. Underneath it is still a table for screen readers.',
      },
    },
  },
  render: () => (
    <div style={{ maxWidth: 420 }}>
      <OhmyuiTable
        caption="Students"
        columns={columns}
        rows={students}
        selectable
        defaultSelection={[3]}
      />
    </div>
  ),
};
export const RightToLeft: Story = {
  name: 'Content / Right to left',
  parameters: { controls: { disable: true } },
  render: () => (
    <div dir="rtl">
      <OhmyuiTable
        caption="Students"
        columns={columns}
        rows={students}
        selectable
        defaultSelection={[1]}
        defaultSort={{ key: 'year', direction: 'asc' }}
      />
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
        gridTemplateColumns: 'repeat(auto-fill, minmax(400px, 1fr))',
        gap: 24,
      }}
    >
      {variants.map((variant) => (
        <OhmyuiTable
          key={variant}
          size="sm"
          stackBelow={0}
          caption={variant}
          variant={variant}
          columns={columns.slice(0, 3)}
          rows={students.slice(0, 3)}
          selectable
          defaultSelection={[2]}
          defaultSort={{ key: 'name', direction: 'asc' }}
        />
      ))}
    </div>
  ),
};

/* Sizes */
export const Sizes: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={{ display: 'grid', gap: 24 }}>
      {sizes.map((size) => (
        <OhmyuiTable
          key={size}
          caption={`Density ${size}`}
          size={size}
          columns={columns.slice(0, 3)}
          rows={students.slice(0, 3)}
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
          'Underneath it is a native `table`, named by its caption (or `ariaLabel`): screen readers read the rows, the columns and the header of each cell. Sortable headers are buttons; the sorted column has `aria-sort`, and a live region says the new sort. Each checkbox is named after its row. While loading the table is `aria-busy` and the shimmering rows are hidden from screen readers, which hear "Loading". As cards the rows keep the roles of a table, and the labels shown beside the values are hidden from screen readers, which read the headers.',
      },
    },
  },
  args: {
    selectable: true,
    defaultSort: { key: 'average', direction: 'desc' },
  },
};
