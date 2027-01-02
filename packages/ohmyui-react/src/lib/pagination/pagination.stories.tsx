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
 * @file pagination.stories.tsx
 * @description Storybook stories of Pagination: variants, emphasis, sizes,
 * ellipses, jump-to-page, optional controls, states and the accessibility
 * notes. Each story controls the page and the page size and updates them
 * from the callbacks.
 */

import type { Meta, StoryObj } from '@storybook/react-vite';
import { action } from 'storybook/actions';
import { useArgs } from 'storybook/preview-api';
import { OhmyuiPagination, type OhmyuiPaginationProps } from './pagination.js';

const pageChange = action('onPageChange');
const pageSizeChange = action('onPageSizeChange');

const meta: Meta<typeof OhmyuiPagination> = {
  title: 'Components/Pagination',
  component: OhmyuiPagination,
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
      ],
    },
    emphasis: { control: 'select', options: ['filled', 'soft', 'minimal'] },
    size: { control: 'select', options: ['xs', 'sm', 'md', 'lg'] },
    totalItems: { control: 'number' },
    pageSize: { control: 'number' },
    currentPage: { control: 'number' },
    maxVisiblePages: { control: 'number' },
    showPageSizeSelector: { control: 'boolean' },
    showInfo: { control: 'boolean' },
    showFirstLast: { control: 'boolean' },
    showJumpToPage: { control: 'boolean' },
    disabled: { control: 'boolean' },
    showFirstLastOnMobile: { control: 'boolean' },
  },
  render: function Render(args) {
    const [, updateArgs] = useArgs<OhmyuiPaginationProps>();
    return (
      <OhmyuiPagination
        {...args}
        onPageChange={(page) => {
          pageChange(page);
          updateArgs({ currentPage: page });
        }}
        onPageSizeChange={(size) => {
          pageSizeChange(size);
          updateArgs({ pageSize: size, currentPage: 1 });
        }}
      />
    );
  },
};
export default meta;
type Story = StoryObj<typeof meta>;

/* Playground */
export const Playground: Story = {
  args: { totalItems: 237, pageSize: 10, currentPage: 4 },
};

/* Variants */
export const Primary: Story = {
  args: { totalItems: 237, currentPage: 4, variant: 'primary' },
};
export const Secondary: Story = {
  args: { totalItems: 237, currentPage: 4, variant: 'secondary' },
};
export const Success: Story = {
  args: { totalItems: 237, currentPage: 4, variant: 'success' },
};
export const Error: Story = {
  args: { totalItems: 237, currentPage: 4, variant: 'error' },
};

/* Emphasis */
export const EmphasisFilled: Story = {
  name: 'Emphasis / Filled',
  args: { totalItems: 237, currentPage: 4, emphasis: 'filled' },
};
export const EmphasisSoft: Story = {
  name: 'Emphasis / Soft',
  args: { totalItems: 237, currentPage: 4, emphasis: 'soft' },
};
export const EmphasisMinimal: Story = {
  name: 'Emphasis / Minimal',
  args: { totalItems: 237, currentPage: 4, emphasis: 'minimal' },
};

/* Sizes */
export const SizeXs: Story = {
  name: 'Size / XS',
  args: { totalItems: 237, currentPage: 4, size: 'xs' },
};
export const SizeLg: Story = {
  name: 'Size / LG',
  args: { totalItems: 237, currentPage: 4, size: 'lg' },
};

/* Ellipsis */
export const ManyPages: Story = {
  name: 'Many pages (ellipsis in the middle)',
  args: {
    totalItems: 5000,
    pageSize: 10,
    currentPage: 250,
    maxVisiblePages: 7,
  },
};
export const NearStart: Story = {
  name: 'Near start (ellipsis only on the right)',
  args: { totalItems: 5000, pageSize: 10, currentPage: 2, maxVisiblePages: 7 },
};
export const NearEnd: Story = {
  name: 'Near end (ellipsis only on the left)',
  args: {
    totalItems: 5000,
    pageSize: 10,
    currentPage: 499,
    maxVisiblePages: 7,
  },
};
export const FewPages: Story = {
  name: 'Few pages (no ellipsis needed)',
  args: { totalItems: 35, pageSize: 10, currentPage: 2 },
};

/* Features */
export const WithJumpToPage: Story = {
  name: 'With jump-to-page',
  args: {
    totalItems: 5000,
    pageSize: 10,
    currentPage: 250,
    showJumpToPage: true,
  },
};
export const NoPageSizeSelector: Story = {
  name: 'Without page size selector',
  args: { totalItems: 237, currentPage: 4, showPageSizeSelector: false },
};
export const NoFirstLast: Story = {
  name: 'Without first/last buttons',
  args: { totalItems: 237, currentPage: 4, showFirstLast: false },
};

/* States */
export const Disabled: Story = {
  args: { totalItems: 237, currentPage: 4, disabled: true },
};
export const EmptyResults: Story = {
  name: 'Empty results',
  args: { totalItems: 0, currentPage: 1 },
};

/* Accessibility */
export const AccessibleCurrentPage: Story = {
  name: 'Accessibility / Current page is announced',
  args: { totalItems: 237, currentPage: 4 },
  parameters: {
    docs: {
      description: {
        story:
          'The button of the current page has `aria-current="page"`, so screen readers announce the current page without relying on its look. The controls form a `role="group"` with its own `aria-label`, the page buttons are items of a `role="list"`, and every icon button has an `aria-label` that names its action.',
      },
    },
  },
};
