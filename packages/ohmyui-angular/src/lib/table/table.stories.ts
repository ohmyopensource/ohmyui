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
 * @file table.stories.ts
 * @description Storybook stories of TableComponent: sort, selection,
 * templates of the cells, loading, empty state, densities, stripes,
 * scrolling under the headers, rows as cards, colors, a right-to-left page
 * and accessibility.
 */

import type { Meta, StoryObj } from '@storybook/angular-vite';
import { moduleMetadata } from '@storybook/angular-vite';
import { BadgeComponent } from '../badge/badge';
import { ButtonComponent } from '../button/button';
import { TableComponent } from './table';
import type { TableColumn, TableVariant } from './table';
import { TableCellDirective } from './table-cell';

interface Student {
  id: number;
  name: string;
  course: string;
  year: number;
  average: number;
  status: 'active' | 'graduated' | 'suspended';
}

const variants: TableVariant[] = [
  'primary',
  'secondary',
  'tertiary',
  'success',
  'warning',
  'error',
  'info',
  'neutral',
];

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

const columns: TableColumn<Student>[] = [
  { key: 'name', label: 'Name', sortable: true },
  { key: 'course', label: 'Course', sortable: true },
  { key: 'year', label: 'Year', sortable: true, align: 'end' },
  {
    key: 'average',
    label: 'Average',
    sortable: true,
    align: 'end',
    format: (value) => (value as number).toFixed(1),
  },
  { key: 'status', label: 'Status' },
];

const manyStudents: Student[] = Array.from({ length: 24 }, (_, i) => ({
  ...students[i % students.length],
  id: i + 1,
  name: `${students[i % students.length].name} ${Math.floor(i / 5) + 1}`,
}));

const statusVariant: Record<Student['status'], string> = {
  active: 'success',
  graduated: 'info',
  suspended: 'warning',
};

const meta: Meta<TableComponent<Student>> = {
  title: 'Components/Table',
  component: TableComponent,
  decorators: [
    moduleMetadata({
      imports: [BadgeComponent, ButtonComponent, TableCellDirective],
    }),
  ],
  argTypes: {
    variant: { control: 'select', options: variants },
    size: { control: 'select', options: ['sm', 'md', 'lg'] },
    sortChange: { action: 'sortChange' },
    selectionChange: { action: 'selectionChange' },
  },
  args: {
    columns,
    rows: students,
    rowKey: 'id',
    rowLabel: '',
    caption: 'Students',
    ariaLabel: '',
    sort: null,
    manualSort: false,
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
type Story = StoryObj<TableComponent<Student>>;

/* Playground */
export const Playground: Story = {};

/* Content */
export const Selection: Story = {
  name: 'Content / Selection',
  parameters: {
    docs: {
      description: {
        story:
          '`selectable` adds a checkbox to each row, named after the first column ("Select Ada Lovelace"), and one in the header that selects or deselects every row shown. `selection` holds the keys of the selected rows (`rowKey`, `id` by default).',
      },
    },
  },
  args: { selectable: true, selection: [2, 5] },
};

export const Templates: Story = {
  name: 'Content / Cell templates',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'An `ng-template` with `ohmyuiTableCell="<key>"` draws the cells of a column, with the row, the value and the index. Columns without data, as the actions, have a `label` for screen readers and `labelHidden`.',
      },
    },
  },
  render: () => ({
    props: {
      rows: students,
      statusVariant,
      columns: [
        ...columns,
        { key: 'actions', label: 'Actions', labelHidden: true, align: 'end' },
      ],
    },
    template: `
      <ohmyui-table caption="Students" [columns]="columns" [rows]="rows">
        <ng-template ohmyuiTableCell="status" let-value="value">
          <ohmyui-badge size="sm" [variant]="statusVariant[value]" [label]="value" />
        </ng-template>
        <ng-template ohmyuiTableCell="actions" let-row>
          <span style="display: inline-block">
            <ohmyui-button size="xs" variant="ghost" [label]="'Open ' + row.name" />
          </span>
        </ng-template>
      </ohmyui-table>
    `,
  }),
};

export const Loading: Story = {
  name: 'Content / Loading',
  args: { loading: true, selectable: true, loadingRows: 4 },
};

export const Empty: Story = {
  name: 'Content / Empty',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Without rows an empty state takes their place, with `emptyTitle`, `emptyDescription`, `emptyIcon` and the actions projected with `ohmyuiTableEmptyActions`.',
      },
    },
  },
  render: () => ({
    props: { columns },
    template: `
      <ohmyui-table
        caption="Students"
        emptyTitle="No students yet"
        emptyDescription="Students appear here after they enroll."
        [columns]="columns"
        [rows]="[]"
      >
        <span ohmyuiTableEmptyActions style="display: inline-block">
          <ohmyui-button size="sm" label="Enroll a student" />
        </span>
      </ohmyui-table>
    `,
  }),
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
  render: () => ({
    props: { columns, rows: students },
    template: `
      <div style="max-width: 420px">
        <ohmyui-table
          caption="Students"
          [columns]="columns"
          [rows]="rows"
          [selectable]="true"
          [selection]="[3]"
        />
      </div>
    `,
  }),
};

export const RightToLeft: Story = {
  name: 'Content / Right to left',
  parameters: { controls: { disable: true } },
  render: () => ({
    props: { columns, rows: students },
    template: `
      <div dir="rtl">
        <ohmyui-table
          caption="Students"
          [columns]="columns"
          [rows]="rows"
          [selectable]="true"
          [selection]="[1]"
          [sort]="{ key: 'year', direction: 'asc' }"
        />
      </div>
    `,
  }),
};

/* Variants */
export const Variants: Story = {
  parameters: { controls: { disable: true } },
  render: () => ({
    props: {
      variants,
      columns: columns.slice(0, 3),
      rows: students.slice(0, 3),
    },
    template: `
      <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(400px, 1fr)); gap: 24px">
        @for (variant of variants; track variant) {
          <ohmyui-table
            size="sm"
            [stackBelow]="0"
            [caption]="variant"
            [variant]="variant"
            [columns]="columns"
            [rows]="rows"
            [selectable]="true"
            [selection]="[2]"
            [sort]="{ key: 'name', direction: 'asc' }"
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
    props: {
      sizes: ['sm', 'md', 'lg'],
      columns: columns.slice(0, 3),
      rows: students.slice(0, 3),
    },
    template: `
      <div style="display: grid; gap: 24px">
        @for (size of sizes; track size) {
          <ohmyui-table
            [caption]="'Density ' + size"
            [size]="size"
            [columns]="columns"
            [rows]="rows"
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
          'Underneath it is a native `table`, named by its caption (or `ariaLabel`): screen readers read the rows, the columns and the header of each cell. Sortable headers are buttons; the sorted column has `aria-sort`, and a live region says the new sort. Each checkbox is named after its row. While loading the table is `aria-busy` and the shimmering rows are hidden from screen readers, which hear "Loading". As cards the rows keep the roles of a table, and the labels shown beside the values are hidden from screen readers, which read the headers.',
      },
    },
  },
  args: { selectable: true, sort: { key: 'average', direction: 'desc' } },
};
