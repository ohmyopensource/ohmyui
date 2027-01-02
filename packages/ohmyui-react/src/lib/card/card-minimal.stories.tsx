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
 * @file card-minimal.stories.tsx
 * @description Storybook stories of CardMinimal: variants, the card without
 * icon, a dense list and the click and link modes.
 */

import type { Meta, StoryObj } from '@storybook/react-vite';
import { Download, Mail, User } from 'lucide-react';
import { action } from 'storybook/actions';
import { OhmyuiCardMinimal } from './card-minimal.js';

const meta: Meta<typeof OhmyuiCardMinimal> = {
  title: 'Components/CardMinimal',
  component: OhmyuiCardMinimal,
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
    mode: {
      control: 'select',
      options: ['default', 'link-internal', 'link-external'],
    },
    target: { control: 'select', options: ['_self', '_blank'] },
    title: { control: 'text' },
    subtitle: { control: 'text' },
    href: { control: 'text' },
    ariaLabel: { control: 'text' },
    bordered: { control: 'boolean' },
    stretchHeight: { control: 'boolean' },
    hoverable: { control: 'boolean' },
    clickable: { control: 'boolean' },
    icon: { control: false },
    children: { control: false },
  },
  args: {
    icon: <Mail />,
    title: 'Messages',
    subtitle: '3 unread',
    onClicked: action('onClicked'),
  },
  render: (args) => (
    <div style={{ maxWidth: 320 }}>
      <OhmyuiCardMinimal {...args} />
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

/* Content */
export const WithoutIcon: Story = {
  name: 'Content / Without icon',
  args: { icon: null },
};
export const DenseList: Story = {
  name: 'Content / Dense list',
  render: () => (
    <div style={{ display: 'grid', gap: 8, maxWidth: 320 }}>
      <OhmyuiCardMinimal
        icon={<Mail />}
        title="Messages"
        subtitle="3 unread"
        padding="sm"
        shadow="sm"
      />
      <OhmyuiCardMinimal
        icon={<User />}
        title="Profile"
        subtitle="Complete your details"
        variant="secondary"
        padding="sm"
        shadow="sm"
      />
      <OhmyuiCardMinimal
        icon={<Download />}
        title="Exports"
        subtitle="Ready to download"
        variant="success"
        padding="sm"
        shadow="sm"
      />
    </div>
  ),
};

/* Interaction */
export const Clickable: Story = {
  name: 'Interaction / Clickable',
  args: { variant: 'primary', clickable: true },
};
export const ExternalLink: Story = {
  name: 'Interaction / External link',
  args: {
    variant: 'info',
    mode: 'link-external',
    href: 'https://github.com/ohmyopensource',
    target: '_blank',
  },
};
