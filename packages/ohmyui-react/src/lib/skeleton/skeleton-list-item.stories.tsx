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
 * @file skeleton-list-item.stories.tsx
 * @description Storybook stories of SkeletonListItem: the placeholder in three
 * avatar sizes and a loading list.
 */

import type { Meta, StoryObj } from '@storybook/react-vite';
import { OhmyuiSkeletonListItem } from './skeleton-list-item.js';

const meta: Meta<typeof OhmyuiSkeletonListItem> = {
  title: 'Components/SkeletonListItem',
  component: OhmyuiSkeletonListItem,
  argTypes: {
    avatarSize: { control: 'select', options: ['sm', 'md', 'lg'] },
    ariaLabel: { control: 'text' },
  },
  args: {
    avatarSize: 'md',
    ariaLabel: '',
  },
  render: (args) => (
    <div style={{ maxWidth: 360 }}>
      <OhmyuiSkeletonListItem {...args} />
    </div>
  ),
};
export default meta;
type Story = StoryObj<typeof meta>;

/* Playground */
export const Playground: Story = {};

/* Sizes */
export const AvatarSizes: Story = {
  name: 'Sizes / Avatar',
  render: () => (
    <div style={{ display: 'grid', gap: 20, maxWidth: 360 }}>
      <OhmyuiSkeletonListItem avatarSize="sm" />
      <OhmyuiSkeletonListItem avatarSize="md" />
      <OhmyuiSkeletonListItem avatarSize="lg" />
    </div>
  ),
};

/* Layout */
export const List: Story = {
  name: 'Layout / List',
  render: () => (
    <div role="list" style={{ display: 'grid', gap: 16, maxWidth: 360 }}>
      {[1, 2, 3, 4].map((row) => (
        <div key={row} role="listitem">
          <OhmyuiSkeletonListItem />
        </div>
      ))}
    </div>
  ),
};
