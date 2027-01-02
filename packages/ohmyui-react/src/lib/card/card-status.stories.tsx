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
 * @file card-status.stories.tsx
 * @description Storybook stories of CardStatus: the five states with their
 * default icons, a custom icon, more content and a clickable card.
 */

import type { Meta, StoryObj } from '@storybook/react-vite';
import { Bell } from 'lucide-react';
import { action } from 'storybook/actions';
import { OhmyuiButton } from '../button/button.js';
import { OhmyuiCardStatus } from './card-status.js';

const meta: Meta<typeof OhmyuiCardStatus> = {
  title: 'Components/CardStatus',
  component: OhmyuiCardStatus,
  argTypes: {
    variant: {
      control: 'select',
      options: ['success', 'warning', 'error', 'info', 'neutral'],
    },
    padding: { control: 'select', options: ['none', 'sm', 'md', 'lg'] },
    shadow: { control: 'select', options: ['none', 'sm', 'md', 'lg'] },
    title: { control: 'text' },
    description: { control: 'text' },
    ariaLabel: { control: 'text' },
    bordered: { control: 'boolean' },
    stretchHeight: { control: 'boolean' },
    hoverable: { control: 'boolean' },
    clickable: { control: 'boolean' },
    icon: { control: false },
    children: { control: false },
  },
  args: {
    title: 'Payment received',
    description: 'The invoice of November is paid.',
    onClicked: action('onClicked'),
  },
  render: (args) => (
    <div style={{ maxWidth: 360 }}>
      <OhmyuiCardStatus {...args} />
    </div>
  ),
};
export default meta;
type Story = StoryObj<typeof meta>;

/* Playground */
export const Playground: Story = {};

/* States */
export const Success: Story = { args: { variant: 'success' } };
export const Warning: Story = {
  args: {
    variant: 'warning',
    title: 'Storage almost full',
    description: '92% of the space is in use.',
  },
};
export const Error: Story = {
  args: {
    variant: 'error',
    title: 'Sync failed',
    description: 'The server did not respond. Try again later.',
  },
};
export const Info: Story = {
  args: {
    variant: 'info',
    title: 'New version available',
    description: 'Version 2.4 brings offline mode.',
  },
};
export const Neutral: Story = {
  args: {
    variant: 'neutral',
    title: 'No activity',
    description: 'Nothing happened in the last 7 days.',
  },
};

/* Content */
export const CustomIcon: Story = {
  name: 'Content / Custom icon',
  args: {
    variant: 'info',
    icon: <Bell />,
    title: 'Reminder',
    description: 'The meeting starts in 15 minutes.',
  },
};
export const ProjectedContent: Story = {
  name: 'Content / Projected content',
  args: {
    variant: 'error',
    title: 'Sync failed',
    description: 'The server did not respond.',
    children: (
      <div style={{ marginTop: 8 }}>
        <OhmyuiButton label="Try again" size="sm" variant="error" />
      </div>
    ),
  },
};

/* Interaction */
export const Clickable: Story = {
  name: 'Interaction / Clickable',
  args: {
    variant: 'warning',
    title: 'Storage almost full',
    description: 'Open the storage settings.',
    clickable: true,
  },
};
