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
 * @file card-stat.stories.tsx
 * @description Storybook stories of CardStat: variants, prefix and suffix, the
 * three trend directions, a dashboard row and the accessibility notes.
 */

import type { Meta, StoryObj } from '@storybook/react-vite';
import { Euro, Heart, User } from 'lucide-react';
import { OhmyuiCardStat } from './card-stat.js';

const meta: Meta<typeof OhmyuiCardStat> = {
  title: 'Components/CardStat',
  component: OhmyuiCardStat,
  argTypes: {
    variant: {
      control: 'select',
      options: [
        'default',
        'primary',
        'secondary',
        'tertiary',
        'success',
        'warning',
        'error',
        'info',
        'neutral',
      ],
    },
    padding: { control: 'select', options: ['none', 'sm', 'md', 'lg'] },
    shadow: { control: 'select', options: ['none', 'sm', 'md', 'lg'] },
    value: { control: 'text' },
    label: { control: 'text' },
    prefix: { control: 'text' },
    suffix: { control: 'text' },
    trend: { control: 'object' },
    bordered: { control: 'boolean' },
    accentBar: { control: 'boolean' },
    stretchHeight: { control: 'boolean' },
    icon: { control: false },
  },
  args: {
    icon: <User />,
    value: '1,284',
    label: 'Active users',
    trend: { direction: 'up', value: '+12% this month' },
  },
  render: (args) => (
    <div style={{ maxWidth: 260 }}>
      <OhmyuiCardStat {...args} />
    </div>
  ),
};
export default meta;
type Story = StoryObj<typeof meta>;

/* Playground */
export const Playground: Story = {};

/* Variants */
export const Default: Story = { args: { variant: 'default' } };
export const Primary: Story = { args: { variant: 'primary' } };
export const Secondary: Story = { args: { variant: 'secondary' } };
export const Tertiary: Story = { args: { variant: 'tertiary' } };
export const Success: Story = { args: { variant: 'success' } };
export const Warning: Story = { args: { variant: 'warning' } };
export const Error: Story = { args: { variant: 'error' } };
export const Info: Story = { args: { variant: 'info' } };
export const Neutral: Story = { args: { variant: 'neutral' } };

/* Figure */
export const PrefixAndSuffix: Story = {
  name: 'Figure / Prefix and suffix',
  args: {
    icon: <Euro />,
    prefix: '€',
    value: '48.2',
    suffix: 'k',
    label: 'Revenue',
    variant: 'success',
  },
};
export const WithoutIcon: Story = {
  name: 'Figure / Without icon',
  args: { icon: null },
};

/* Trend */
export const TrendUp: Story = {
  name: 'Trend / Up',
  args: { trend: { direction: 'up', value: '+12%' } },
};
export const TrendDown: Story = {
  name: 'Trend / Down',
  args: { trend: { direction: 'down', value: '-4%' } },
};
export const TrendNeutral: Story = {
  name: 'Trend / Neutral',
  args: { trend: { direction: 'neutral', value: 'No change' } },
};

/* Layout */
export const DashboardRow: Story = {
  name: 'Layout / Dashboard row',
  render: () => (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(3, 200px)',
        gap: 16,
      }}
    >
      <OhmyuiCardStat
        icon={<User />}
        value="1,284"
        label="Active users"
        trend={{ direction: 'up', value: '+12%' }}
        stretchHeight
      />
      <OhmyuiCardStat
        icon={<Euro />}
        prefix="€"
        value="48.2"
        suffix="k"
        label="Revenue"
        variant="success"
        stretchHeight
      />
      <OhmyuiCardStat
        icon={<Heart />}
        value="312"
        label="Favorites"
        variant="tertiary"
        trend={{ direction: 'down', value: '-4%' }}
        stretchHeight
      />
    </div>
  ),
};

/* Accessibility */
export const AccessibleTrend: Story = {
  name: 'Accessibility / Trend direction is announced',
  args: { trend: { direction: 'down', value: '-4%' } },
  parameters: {
    docs: {
      description: {
        story:
          'The arrow of the trend is decorative and hidden from screen readers. A visually hidden text before the value announces the direction in the current language ("Decrease -4%"), so the meaning does not depend on the color or the arrow.',
      },
    },
  },
};
