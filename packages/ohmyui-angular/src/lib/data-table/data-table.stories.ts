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
 * @file data-table.stories.ts
 * @description Storybook stories of DataTableComponent: search, select and
 * chip filters, sort over every page, pages, selection, templates of the
 * cells, loading, empty data and accessibility.
 */

import type { Meta, StoryObj } from '@storybook/angular-vite';
import { moduleMetadata } from '@storybook/angular-vite';
import { BadgeComponent } from '../badge/badge';
import { ButtonComponent } from '../button/button';
import type { FilterChipConfig, FilterSelectConfig } from '../filter/filter';
import type { TableColumn } from '../table/table';
import { TableCellDirective } from '../table/table-cell';
import { DataTableComponent } from './data-table';
import type { DataTableVariant } from './data-table';

interface Exam {
  id: number;
  student: string;
  course: string;
  date: string;
  grade: number;
  outcome: 'passed' | 'failed' | 'withdrawn';
}

const variants: DataTableVariant[] = [
  'primary',
  'secondary',
  'tertiary',
  'success',
  'warning',
  'error',
  'info',
  'neutral',
];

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

const exams: Exam[] = Array.from({ length: 42 }, (_, i) => {
  const outcome = outcomes[(i * 7) % 4];
  return {
    id: i + 1,
    student: studentNames[i % studentNames.length],
    course: courses[(i * 3) % courses.length],
    date: `2026-${String((i % 11) + 1).padStart(2, '0')}-${String(
      ((i * 5) % 27) + 1,
    ).padStart(2, '0')}`,
    grade: outcome === 'passed' ? 18 + ((i * 11) % 13) : 0,
    outcome,
  };
});

const columns: TableColumn<Exam>[] = [
  { key: 'student', label: 'Student', sortable: true },
  { key: 'course', label: 'Course', sortable: true },
  { key: 'date', label: 'Date', sortable: true },
  {
    key: 'grade',
    label: 'Grade',
    sortable: true,
    align: 'end',
    format: (value) => ((value as number) > 0 ? String(value) : '—'),
  },
  { key: 'outcome', label: 'Outcome' },
];

const selects: FilterSelectConfig[] = [
  {
    key: 'course',
    label: 'Course',
    placeholder: 'All courses',
    options: courses.map((c) => ({ label: c, value: c })),
  },
];

const chips: FilterChipConfig[] = [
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

const outcomeVariant: Record<Exam['outcome'], string> = {
  passed: 'success',
  failed: 'error',
  withdrawn: 'warning',
};

const meta: Meta<DataTableComponent<Exam>> = {
  title: 'Components/DataTable',
  component: DataTableComponent,
  decorators: [
    moduleMetadata({
      imports: [BadgeComponent, ButtonComponent, TableCellDirective],
    }),
  ],
  argTypes: {
    variant: { control: 'select', options: variants },
    size: { control: 'select', options: ['sm', 'md', 'lg'] },
    filterChange: { action: 'filterChange' },
    sortChange: { action: 'sortChange' },
    pageChange: { action: 'pageChange' },
    selectionChange: { action: 'selectionChange' },
  },
  args: {
    columns,
    rows: exams,
    rowKey: 'id',
    rowLabel: '',
    caption: 'Exams',
    ariaLabel: '',
    searchable: true,
    searchPlaceholder: 'Search students or courses',
    searchKeys: [],
    selects,
    chips,
    sort: { key: 'date', direction: 'desc' },
    pageSize: 10,
    pageSizeOptions: [10, 25, 50],
    selectable: false,
    selection: [],
    loading: false,
    loadingRows: 5,
    emptyTitle: '',
    emptyDescription: '',
    variant: 'primary',
    size: 'md',
    striped: false,
    maxHeight: '',
    stackBelow: 640,
  },
};
export default meta;
type Story = StoryObj<DataTableComponent<Exam>>;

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
  args: { selectable: true, selection: [1, 2], striped: true },
};

export const Templates: Story = {
  name: 'Content / Cell templates',
  parameters: { controls: { disable: true } },
  render: () => ({
    props: { columns, rows: exams, selects, chips, outcomeVariant },
    template: `
      <ohmyui-data-table
        caption="Exams"
        [columns]="columns"
        [rows]="rows"
        [selects]="selects"
        [chips]="chips"
        [pageSize]="10"
      >
        <ng-template ohmyuiTableCell="outcome" let-value="value">
          <ohmyui-badge size="sm" [variant]="outcomeVariant[value]" [label]="value" />
        </ng-template>
      </ohmyui-data-table>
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
          'Without rows the empty state shows its texts and the actions projected with `ohmyuiTableEmptyActions`. When the filters leave no rows, it says "No results" instead, without the actions.',
      },
    },
  },
  render: () => ({
    props: { columns },
    template: `
      <ohmyui-data-table
        caption="Exams"
        emptyTitle="No exams yet"
        emptyDescription="Exams appear here after the first session."
        [columns]="columns"
        [rows]="[]"
      >
        <span ohmyuiTableEmptyActions style="display: inline-block">
          <ohmyui-button size="sm" label="Plan a session" />
        </span>
      </ohmyui-data-table>
    `,
  }),
};

export const Narrow: Story = {
  name: 'Content / Narrow',
  parameters: { controls: { disable: true } },
  render: () => ({
    props: { columns, rows: exams, chips },
    template: `
      <div style="max-width: 420px">
        <ohmyui-data-table
          caption="Exams"
          size="sm"
          [columns]="columns"
          [rows]="rows"
          [chips]="chips"
          [pageSize]="5"
          [pageSizeOptions]="[5, 10]"
        />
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
          'The filters are a search landmark named after the table ("Search in Exams"); after each change a live region says how many rows are left ("12 results"). The table is the one of `ohmyui-table`, and the pages are a navigation named after the table ("Pages of Exams"), so that more data tables in a page keep different names.',
      },
    },
  },
};
