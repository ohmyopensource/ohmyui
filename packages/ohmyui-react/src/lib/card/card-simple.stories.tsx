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
 * @file card-simple.stories.tsx
 * @description Storybook stories of CardSimple: variants, the card without
 * icon, more content, stretched height, click and link modes.
 */

import type { Meta, StoryObj } from '@storybook/react-vite';
import { Bell, Settings, Star } from 'lucide-react';
import { action } from 'storybook/actions';
import { OhmyuiButton } from '../button/button.js';
import { OhmyuiCardSimple } from './card-simple.js';

const meta: Meta<typeof OhmyuiCardSimple> = {
  title: 'Components/CardSimple',
  component: OhmyuiCardSimple,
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
    body: { control: 'text' },
    href: { control: 'text' },
    ariaLabel: { control: 'text' },
    bordered: { control: 'boolean' },
    accentBar: { control: 'boolean' },
    stretchHeight: { control: 'boolean' },
    hoverable: { control: 'boolean' },
    clickable: { control: 'boolean' },
    icon: { control: false },
    children: { control: false },
  },
  args: {
    icon: <Bell />,
    title: 'Notifications',
    body: 'Choose which updates reach you by email and which stay in the app.',
    onClicked: action('onClicked'),
  },
  render: (args) => (
    <div style={{ maxWidth: 320 }}>
      <OhmyuiCardSimple {...args} />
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
export const ProjectedContent: Story = {
  name: 'Content / Projected content',
  args: {
    icon: <Settings />,
    title: 'Workspace settings',
    children: <OhmyuiButton label="Open settings" size="sm" />,
  },
};
export const StretchHeight: Story = {
  name: 'Content / Stretch height',
  render: ({ icon, title, body }) => (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(2, 240px)',
        gap: 16,
      }}
    >
      <OhmyuiCardSimple icon={icon} title={title} body={body} stretchHeight />
      <OhmyuiCardSimple icon={icon} title="Short" stretchHeight />
    </div>
  ),
};

/* Interaction */
export const Clickable: Story = {
  name: 'Interaction / Clickable',
  args: {
    variant: 'primary',
    icon: <Star />,
    title: 'Favorites',
    body: 'Open the list of saved items.',
    clickable: true,
  },
};
export const ExternalLink: Story = {
  name: 'Interaction / External link',
  args: {
    variant: 'secondary',
    mode: 'link-external',
    href: 'https://github.com/ohmyopensource',
    target: '_blank',
  },
};
