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
 * @file skeleton-card.stories.tsx
 * @description Storybook stories of SkeletonCard: the placeholder with and
 * without the icon tile, and next to the card it stands for.
 */

import type { Meta, StoryObj } from '@storybook/react-vite';
import { Bell } from 'lucide-react';
import { OhmyuiCardSimple } from '../card/card-simple.js';
import { OhmyuiSkeletonCard } from './skeleton-card.js';

const meta: Meta<typeof OhmyuiSkeletonCard> = {
  title: 'Components/SkeletonCard',
  component: OhmyuiSkeletonCard,
  argTypes: {
    padding: { control: 'select', options: ['none', 'sm', 'md', 'lg'] },
    shadow: { control: 'select', options: ['none', 'sm', 'md', 'lg'] },
    withIcon: { control: 'boolean' },
    bordered: { control: 'boolean' },
    ariaLabel: { control: 'text' },
  },
  args: {
    withIcon: true,
    padding: 'md',
    shadow: 'md',
    bordered: true,
    ariaLabel: '',
  },
  render: (args) => (
    <div style={{ maxWidth: 320 }}>
      <OhmyuiSkeletonCard {...args} />
    </div>
  ),
};
export default meta;
type Story = StoryObj<typeof meta>;

/* Playground */
export const Playground: Story = {};

/* Content */
export const WithoutIcon: Story = {
  name: 'Content / Without icon',
  args: { withIcon: false },
};

/* Layout */
export const NextToTheCard: Story = {
  name: 'Layout / Next to the card',
  render: () => (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(2, 260px)',
        gap: 16,
      }}
    >
      <OhmyuiSkeletonCard />
      <OhmyuiCardSimple
        icon={<Bell />}
        title="Notifications"
        body="Alerts for new messages, grades and deadlines."
      />
    </div>
  ),
};
