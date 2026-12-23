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
 * @file card-stat.stories.ts
 * @description Storybook stories of CardStatComponent: variants, prefix and
 * suffix, the three trend directions, a dashboard row and the accessibility
 * notes.
 */

import type { Meta, StoryObj } from '@storybook/angular-vite';
import { LucideEuro, LucideHeart, LucideUser } from '@lucide/angular';
import { CardStatComponent } from './card-stat';

const meta: Meta<CardStatComponent> = {
  title: 'Components/CardStat',
  component: CardStatComponent,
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
  },
  args: {
    icon: LucideUser.icon,
    value: '1,284',
    label: 'Active users',
    trend: { direction: 'up', value: '+12% this month' },
    prefix: '',
    suffix: '',
    variant: 'default',
    padding: 'md',
    shadow: 'md',
    bordered: true,
    accentBar: false,
    stretchHeight: false,
  },
  render: (args) => ({
    props: args,
    template: `
      <div style="max-width: 260px">
        <ohmyui-card-stat
          [icon]="icon" [value]="value" [label]="label" [prefix]="prefix"
          [suffix]="suffix" [trend]="trend" [variant]="variant"
          [padding]="padding" [shadow]="shadow" [bordered]="bordered"
          [accentBar]="accentBar" [stretchHeight]="stretchHeight"
        ></ohmyui-card-stat>
      </div>
    `,
  }),
};
export default meta;
type Story = StoryObj<CardStatComponent>;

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
    icon: LucideEuro.icon,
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
  render: () => ({
    props: {
      user: LucideUser.icon,
      euro: LucideEuro.icon,
      heart: LucideHeart.icon,
      up: { direction: 'up', value: '+12%' },
      down: { direction: 'down', value: '-4%' },
    },
    template: `
      <div style="display: grid; grid-template-columns: repeat(3, 200px); gap: 16px">
        <ohmyui-card-stat [icon]="user" value="1,284" label="Active users" [trend]="up" [stretchHeight]="true" />
        <ohmyui-card-stat [icon]="euro" prefix="€" value="48.2" suffix="k" label="Revenue" variant="success" [stretchHeight]="true" />
        <ohmyui-card-stat [icon]="heart" value="312" label="Favorites" variant="tertiary" [trend]="down" [stretchHeight]="true" />
      </div>
    `,
  }),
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
