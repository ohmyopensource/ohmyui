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
 * @file card-nav.stories.tsx
 * @description Storybook stories of CardNav: variants, the card without icon
 * or subtitle, a navigation list, the three modes and the accessibility
 * notes. Internal links open with a router that logs the path in the Actions
 * panel.
 */

import type { Meta, StoryObj } from '@storybook/react-vite';
import { House, Mail, Settings, User } from 'lucide-react';
import { action } from 'storybook/actions';
import { OhmyuiRouterProvider } from '../router/router.js';
import { OhmyuiCardNav } from './card-nav.js';

/** Router of the stories: it logs the path instead of opening it. */
const navigate = action('navigate');

const meta: Meta<typeof OhmyuiCardNav> = {
  title: 'Components/CardNav',
  component: OhmyuiCardNav,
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
    icon: { control: false },
  },
  args: {
    icon: <Settings />,
    title: 'Settings',
    subtitle: 'Account, privacy and notifications',
    onClicked: action('onClicked'),
  },
  render: (args) => (
    <OhmyuiRouterProvider navigate={navigate}>
      <div style={{ maxWidth: 360 }}>
        <OhmyuiCardNav {...args} />
      </div>
    </OhmyuiRouterProvider>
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
export const WithoutSubtitle: Story = {
  name: 'Content / Without subtitle',
  args: { subtitle: '' },
};
export const NavigationList: Story = {
  name: 'Content / Navigation list',
  render: () => (
    <OhmyuiRouterProvider navigate={navigate}>
      <div style={{ display: 'grid', gap: 8, maxWidth: 360 }}>
        <OhmyuiCardNav
          icon={<House />}
          title="Home"
          mode="link-internal"
          href="/"
          shadow="sm"
        />
        <OhmyuiCardNav
          icon={<User />}
          title="Profile"
          subtitle="Your details"
          mode="link-internal"
          href="/profile"
          variant="secondary"
          shadow="sm"
        />
        <OhmyuiCardNav
          icon={<Mail />}
          title="Messages"
          subtitle="3 unread"
          mode="link-internal"
          href="/messages"
          variant="info"
          shadow="sm"
        />
      </div>
    </OhmyuiRouterProvider>
  ),
};

/* Modes */
export const InternalLink: Story = {
  name: 'Mode / Internal link',
  args: { mode: 'link-internal', href: '/settings?tab=privacy' },
};
export const ExternalLink: Story = {
  name: 'Mode / External link',
  args: {
    icon: <Mail />,
    title: 'Help center',
    subtitle: 'Guides and answers',
    mode: 'link-external',
    href: 'https://github.com/ohmyopensource',
    target: '_blank',
  },
};

/* Accessibility */
export const AccessibleName: Story = {
  name: 'Accessibility / Title names the card',
  parameters: {
    docs: {
      description: {
        story:
          'In `default` mode the card is a button; in the link modes it is an `<a>`. Without `ariaLabel`, its accessible name is the title followed by the subtitle. The icon tile and the arrow are decorative and hidden from screen readers. The arrow also moves when the card has the keyboard focus.',
      },
    },
  },
};
