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
 * @file filter.stories.ts
 * @description Storybook stories of FilterComponent: the playground, the
 * colors and the sizes, live mode, an initial state, a search field alone,
 * chips alone and the accessibility notes.
 */

import type { Meta, StoryObj } from '@storybook/angular-vite';
import { fn } from 'storybook/test';
import { FilterComponent } from './filter';
import type {
  FilterChipConfig,
  FilterSelectConfig,
  FilterVariant,
} from './filter';

const selects: FilterSelectConfig[] = [
  {
    key: 'language',
    label: 'Language',
    options: [
      { label: 'TypeScript', value: 'ts' },
      { label: 'Dart', value: 'dart' },
      { label: 'Java', value: 'java' },
    ],
  },
  {
    key: 'year',
    label: 'Last release',
    placeholder: 'Any year',
    options: [
      { label: '2026', value: 2026 },
      { label: '2025', value: 2025 },
      { label: '2024', value: 2024 },
    ],
  },
];

const chips: FilterChipConfig[] = [
  {
    key: 'license',
    label: 'License',
    options: [
      { label: 'MIT', value: 'mit' },
      { label: 'MPL-2.0', value: 'mpl-2.0' },
      { label: 'Apache-2.0', value: 'apache-2.0' },
    ],
  },
  {
    key: 'topics',
    label: 'Topics',
    multiple: true,
    options: [
      { label: 'Design system', value: 'design-system' },
      { label: 'Tooling', value: 'tooling' },
      { label: 'Documentation', value: 'docs' },
      { label: 'Archived', value: 'archived', disabled: true },
    ],
  },
];

const variants: FilterVariant[] = [
  'primary',
  'secondary',
  'tertiary',
  'success',
  'warning',
  'error',
  'info',
];

const meta: Meta<FilterComponent> = {
  title: 'Components/Filter',
  component: FilterComponent,
  argTypes: {
    variant: { control: 'select', options: variants },
    size: { control: 'select', options: ['sm', 'md', 'lg'] },
    searchable: { control: 'boolean' },
    live: { control: 'boolean' },
    showActiveCount: { control: 'boolean' },
    searchPlaceholder: { control: 'text' },
    searchLabel: { control: 'text' },
    resetLabel: { control: 'text' },
    ariaLabel: { control: 'text' },
    searchDebounce: { control: { type: 'number', min: 0, step: 50 } },
    selects: { control: 'object' },
    chips: { control: 'object' },
    initialState: { control: 'object' },
    filterChange: { action: 'filterChange' },
    filterReset: { action: 'filterReset' },
  },
  args: {
    selects,
    chips,
    variant: 'primary',
    size: 'md',
    searchable: true,
    live: false,
    showActiveCount: true,
    searchPlaceholder: '',
    searchLabel: '',
    resetLabel: '',
    ariaLabel: '',
    searchDebounce: 300,
    initialState: null,
    filterChange: fn(),
    filterReset: fn(),
  },
};
export default meta;
type Story = StoryObj<FilterComponent>;

/* Playground */
export const Playground: Story = {};

/* Variants */
export const Variants: Story = {
  parameters: { controls: { disable: true } },
  render: () => ({
    props: {
      variants,
      chips: [chips[1]],
      state: { search: 'ui', chips: { topics: ['design-system', 'tooling'] } },
    },
    template: `
      <div style="display: flex; flex-direction: column; gap: 24px">
        @for (variant of variants; track variant) {
          <ohmyui-filter
            size="sm"
            [variant]="variant"
            [chips]="chips"
            [initialState]="state"
            [ariaLabel]="'Filters, ' + variant"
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
      selects: [selects[0]],
      state: { selects: { language: 'ts' } },
    },
    template: `
      <div style="display: flex; flex-direction: column; gap: 32px">
        @for (size of sizes; track size) {
          <ohmyui-filter
            [size]="size"
            [selects]="selects"
            [initialState]="state"
            [ariaLabel]="'Filters, size ' + size"
          />
        }
      </div>
    `,
  }),
};

/* Behavior */
export const Live: Story = {
  name: 'Behavior / Live',
  args: { live: true },
  parameters: {
    docs: {
      description: {
        story:
          'With `live` every select and chip emits at once and the search text emits after a pause (`searchDebounce`), so there is no search action. Enter emits at once.',
      },
    },
  },
};

export const InitialState: Story = {
  name: 'Behavior / Initial state',
  args: {
    initialState: {
      search: 'angular',
      selects: { year: 2026 },
      chips: { license: ['mpl-2.0'], topics: ['design-system'] },
    },
  },
};

/* Content */
export const SearchOnly: Story = {
  name: 'Content / Search only',
  args: { selects: [], chips: [], searchPlaceholder: 'Search projects…' },
};

export const ChipsOnly: Story = {
  name: 'Content / Chips only',
  args: { selects: [], searchable: false, live: true },
};

/* Accessibility */
export const Accessibility: Story = {
  name: 'Accessibility / Search form and chips',
  parameters: {
    docs: {
      description: {
        story:
          'The filter is a form with `role="search"`, named "Filters", so Enter in the search field searches. Each select has its visible label; each chip group is a `group` named by its label, and each chip is a toggle button with `aria-pressed`. A status region reads the number of active filters when it changes, while the visible counter is hidden from screen readers. After a reset the focus moves to the first field, since the reset action disappears.',
      },
    },
  },
};
