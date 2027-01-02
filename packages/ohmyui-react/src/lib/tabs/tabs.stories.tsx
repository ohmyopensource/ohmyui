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
 * @file tabs.stories.tsx
 * @description Storybook stories of Tabs: styles, variants, sizes, icons and
 * badges, full width, vertical layout, a disabled tab and the accessibility
 * notes. Each story controls `activeTab` and updates it from `onTabChange`.
 */

import type { Meta, StoryObj } from '@storybook/react-vite';
import { Bell, House, Settings, User } from 'lucide-react';
import { action } from 'storybook/actions';
import { useArgs } from 'storybook/preview-api';
import {
  OhmyuiTabs,
  type OhmyuiTabItem,
  type OhmyuiTabsProps,
} from './tabs.js';

const tabChange = action('onTabChange');

const basicTabs: OhmyuiTabItem[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'activity', label: 'Activity' },
  { id: 'settings', label: 'Settings' },
];

const iconTabs: OhmyuiTabItem[] = [
  { id: 'home', label: 'Home', icon: <House /> },
  {
    id: 'notifications',
    label: 'Notifications',
    icon: <Bell />,
    badge: 3,
  },
  { id: 'profile', label: 'Profile', icon: <User /> },
  { id: 'settings', label: 'Settings', icon: <Settings /> },
];

const withDisabled: OhmyuiTabItem[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'activity', label: 'Activity', disabled: true },
  { id: 'settings', label: 'Settings' },
];

const meta: Meta<typeof OhmyuiTabs> = {
  title: 'Components/Tabs',
  component: OhmyuiTabs,
  argTypes: {
    tabStyle: {
      control: 'select',
      options: ['line', 'pill', 'card', 'underline'],
    },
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
    size: { control: 'select', options: ['sm', 'md', 'lg'] },
    fullWidth: { control: 'boolean' },
    vertical: { control: 'boolean' },
    ariaLabel: { control: 'text' },
    tabs: { control: false },
  },
  render: function Render(args) {
    const [, updateArgs] = useArgs<OhmyuiTabsProps>();
    return (
      <OhmyuiTabs
        {...args}
        onTabChange={(id) => {
          tabChange(id);
          updateArgs({ activeTab: id });
        }}
      />
    );
  },
};
export default meta;
type Story = StoryObj<typeof meta>;

/* Playground */
export const Playground: Story = {
  args: { tabs: basicTabs, activeTab: 'overview', tabStyle: 'line' },
};

/* Styles */
export const StyleLine: Story = {
  name: 'Style / Line',
  args: { tabs: basicTabs, activeTab: 'overview', tabStyle: 'line' },
};
export const StylePill: Story = {
  name: 'Style / Pill',
  args: { tabs: basicTabs, activeTab: 'overview', tabStyle: 'pill' },
};
export const StyleCard: Story = {
  name: 'Style / Card',
  args: { tabs: basicTabs, activeTab: 'overview', tabStyle: 'card' },
};
export const StyleUnderline: Story = {
  name: 'Style / Underline',
  args: { tabs: basicTabs, activeTab: 'overview', tabStyle: 'underline' },
};

/* Variants */
export const Success: Story = {
  args: {
    tabs: basicTabs,
    activeTab: 'overview',
    tabStyle: 'line',
    variant: 'success',
  },
};
export const Error: Story = {
  args: {
    tabs: basicTabs,
    activeTab: 'overview',
    tabStyle: 'pill',
    variant: 'error',
  },
};

/* Sizes */
export const SizeSm: Story = {
  name: 'Size / SM',
  args: { tabs: basicTabs, activeTab: 'overview', size: 'sm' },
};
export const SizeLg: Story = {
  name: 'Size / LG',
  args: { tabs: basicTabs, activeTab: 'overview', size: 'lg' },
};

/* Features */
export const WithIconsAndBadge: Story = {
  name: 'With icons and badge',
  args: { tabs: iconTabs, activeTab: 'home', tabStyle: 'pill' },
};
export const FullWidth: Story = {
  args: { tabs: basicTabs, activeTab: 'overview', fullWidth: true },
};
export const Vertical: Story = {
  args: { tabs: iconTabs, activeTab: 'home', vertical: true, tabStyle: 'pill' },
};
export const WithDisabledTab: Story = {
  name: 'With a disabled tab',
  args: { tabs: withDisabled, activeTab: 'overview' },
};

/* Accessibility */
export const AccessibleKeyboardNav: Story = {
  name: 'Accessibility / Arrow key navigation',
  args: { tabs: basicTabs, activeTab: 'overview' },
  parameters: {
    docs: {
      description: {
        story:
          'With the focus on a tab, the right and left arrows move to the next and previous tab (down and up when `vertical`), Home and End to the first and last enabled tab. Disabled tabs are skipped. Moving the focus also selects the tab, with no Enter needed, as in the WAI-ARIA tabs pattern with automatic activation.',
      },
    },
  },
};
export const AccessibleRovingTabindex: Story = {
  name: 'Accessibility / Roving tabindex',
  args: { tabs: basicTabs, activeTab: 'activity' },
  parameters: {
    docs: {
      description: {
        story:
          'Only the active tab is reached with the Tab key from outside the list; the arrow keys reach the others, as in the WAI-ARIA tabs pattern. Without an active tab, the first enabled tab takes its place, so the list is always reachable from the keyboard.',
      },
    },
  },
};
