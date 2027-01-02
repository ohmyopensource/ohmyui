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
 * @file data-table.stories.tsx
 * @description Storybook stories of DataTable: search, select and chip
 * filters, sort over every page, pages, selection, custom cells, loading, empty
 * data, a narrow space and accessibility.
 */

import type { Meta, StoryObj } from '@storybook/react-vite';
import { action } from 'storybook/actions';
import { OhmyuiBadge, type OhmyuiBadgeVariant } from '../badge/badge.js';
import { OhmyuiButton } from '../button/button.js';
import type {
  OhmyuiFilterChipConfig,
  OhmyuiFilterSelectConfig,
} from '../filter/filter.js';
import type { OhmyuiTableColumn } from '../table/table.js';
import {
  OhmyuiDataTable,
  type OhmyuiDataTableSize,
  type OhmyuiDataTableVariant,
} from './data-table.js';

interface Exam {
  id: number;
  student: string;
  course: string;
  date: string;
  grade: number;
  outcome: 'passed' | 'failed' | 'withdrawn';
}

const variants: OhmyuiDataTableVariant[] = [
  'primary',
  'secondary',
  'tertiary',
  'success',
  'warning',
  'error',
  'info',
  'neutral',
];
const sizes: OhmyuiDataTableSize[] = ['sm', 'md', 'lg'];

const studentNames = [
  'Ada Lovelace',
  'Alan Turing',
  'Grace Hopper',
  'Linus Torvalds',
  'Margaret Hamilton',
  'Niklaus Wirth',
  'Barbara Liskov',
];
const courses = ['Algorithms', 'Databases', 'Networks', 'Compilers'];
const outcomes: Exam['outcome'][] = ['passed', 'passed', 'failed', 'withdrawn'];

/** Number with two digits, for a date. */
const twoDigits = (value: number) => String(value).padStart(2, '0');

const exams: Exam[] = Array.from({ length: 42 }, (_, i) => {
  const outcome = outcomes[(i * 7) % 4];
  return {
    id: i + 1,
    student: studentNames[i % studentNames.length],
    course: courses[(i * 3) % courses.length],
    date: `2026-${twoDigits((i % 11) + 1)}-${twoDigits(((i * 5) % 27) + 1)}`,
    grade: outcome === 'passed' ? 18 + ((i * 11) % 13) : 0,
    outcome,
  };
});

const columns: OhmyuiTableColumn<Exam>[] = [
  { key: 'student', label: 'Student', sortable: true },
  { key: 'course', label: 'Course', sortable: true },
  { key: 'date', label: 'Date', sortable: true },
  {
    key: 'grade',
    label: 'Grade',
    sortable: true,
    align: 'end',
    format: (_value, { grade }) => (grade > 0 ? String(grade) : '—'),
  },
  { key: 'outcome', label: 'Outcome' },
];
const outcomeVariants: Record<Exam['outcome'], OhmyuiBadgeVariant> = {
  passed: 'success',
  failed: 'error',
  withdrawn: 'warning',
};
const customColumns: OhmyuiTableColumn<Exam>[] = [
  ...columns.slice(0, 4),
  {
    key: 'outcome',
    label: 'Outcome',
    render: (_value, { outcome }) => (
      <OhmyuiBadge
        size="sm"
        variant={outcomeVariants[outcome]}
        label={outcome}
      />
    ),
  },
];

const selects: OhmyuiFilterSelectConfig[] = [
  {
    key: 'course',
    label: 'Course',
    placeholder: 'All courses',
    options: courses.map((course) => ({ label: course, value: course })),
  },
];
const chips: OhmyuiFilterChipConfig[] = [
  {
    key: 'outcome',
    label: 'Outcome',
    multiple: true,
    options: [
      { label: 'Passed', value: 'passed' },
      { label: 'Failed', value: 'failed' },
      { label: 'Withdrawn', value: 'withdrawn' },
    ],
  },
];

const meta: Meta<typeof OhmyuiDataTable<Exam>> = {
  title: 'Components/DataTable',
  component: OhmyuiDataTable,
  argTypes: {
    columns: { control: false },
    rows: { control: false },
    rowKey: { control: false },
    sort: { control: false },
    defaultSort: { control: false },
    pageSize: { control: false },
    defaultPageSize: { control: false },
    selection: { control: false },
    defaultSelection: { control: false },
    emptyIcon: { control: false },
    emptyActions: { control: false },
    variant: { control: 'select', options: variants },
    size: { control: 'select', options: sizes },
  },
  args: {
    columns,
    rows: exams,
    rowLabel: '',
    caption: 'Exams',
    ariaLabel: '',
    searchable: true,
    searchPlaceholder: 'Search students or courses',
    searchKeys: [],
    selects,
    chips,
    defaultSort: { key: 'date', direction: 'desc' },
    pageSizeOptions: [10, 25, 50],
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
    onFilterChange: action('onFilterChange'),
    onSortChange: action('onSortChange'),
    onPageChange: action('onPageChange'),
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
          'The checkbox in the header selects the rows of the page shown; the selection stays when the page, the filters or the sort change.',
      },
    },
  },
  args: { selectable: true, defaultSelection: [1, 2], striped: true },
};
export const CustomCells: Story = {
  name: 'Content / Custom cells',
  parameters: {
    docs: {
      description: {
        story:
          '`render` of a column draws its cells, as in Table; the search reads the value of the cell, or the text of `format`.',
      },
    },
  },
  args: { columns: customColumns },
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
          'Without rows the empty state shows its texts and the `emptyActions`. When the filters leave no rows, it says "No results" instead, without the actions.',
      },
    },
  },
  args: {
    rows: [],
    selects: [],
    chips: [],
    emptyTitle: 'No exams yet',
    emptyDescription: 'Exams appear here after the first session.',
    emptyActions: <OhmyuiButton size="sm" label="Plan a session" />,
  },
};
export const Narrow: Story = {
  name: 'Content / Narrow',
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={{ maxWidth: 420 }}>
      <OhmyuiDataTable
        caption="Exams"
        size="sm"
        columns={columns}
        rows={exams}
        chips={chips}
        defaultPageSize={5}
        pageSizeOptions={[5, 10]}
      />
    </div>
  ),
};

/* Accessibility */
export const Accessibility: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'The filters are a search landmark named after the table ("Search in Exams"); after each change a live region says how many rows are left ("12 results"). The table is the one of Table, and the pages are a navigation named after the table ("Pages of Exams"), so that more data tables in a page keep different names.',
      },
    },
  },
};
