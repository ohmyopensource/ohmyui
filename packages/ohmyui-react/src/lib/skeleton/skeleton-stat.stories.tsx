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
 * @file skeleton-stat.stories.tsx
 * @description Storybook stories of SkeletonStat: the placeholder and a
 * loading statistic next to a loaded one.
 */

import type { Meta, StoryObj } from '@storybook/react-vite';
import { User } from 'lucide-react';
import { OhmyuiCardStat } from '../card/card-stat.js';
import { OhmyuiSkeletonStat } from './skeleton-stat.js';

const meta: Meta<typeof OhmyuiSkeletonStat> = {
  title: 'Components/SkeletonStat',
  component: OhmyuiSkeletonStat,
  argTypes: {
    padding: { control: 'select', options: ['none', 'sm', 'md', 'lg'] },
    shadow: { control: 'select', options: ['none', 'sm', 'md', 'lg'] },
    bordered: { control: 'boolean' },
    ariaLabel: { control: 'text' },
  },
  args: {
    padding: 'md',
    shadow: 'md',
    bordered: true,
    ariaLabel: '',
  },
  render: (args) => (
    <div style={{ maxWidth: 240 }}>
      <OhmyuiSkeletonStat {...args} />
    </div>
  ),
};
export default meta;
type Story = StoryObj<typeof meta>;

/* Playground */
export const Playground: Story = {};

/* Layout */
export const NextToTheCard: Story = {
  name: 'Layout / Next to the card',
  render: () => (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(2, 220px)',
        gap: 16,
      }}
    >
      <OhmyuiSkeletonStat />
      <OhmyuiCardStat icon={<User />} value="1,284" label="Active users" />
    </div>
  ),
};
