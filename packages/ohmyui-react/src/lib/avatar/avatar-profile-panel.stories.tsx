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
 * @file avatar-profile-panel.stories.tsx
 * @description Storybook stories of AvatarProfilePanel: the panel below, above
 * and beside the avatar, aligned at the start, at the center or at the end,
 * the move to the opposite side, custom actions, a single account and the
 * accessibility notes. Each story controls `visible` and updates it from
 * `onVisibleChange`, so the Controls open and close the panel too.
 */

import type { CSSProperties, ReactElement } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { CreditCard, KeyRound } from 'lucide-react';
import { action } from 'storybook/actions';
import { useArgs } from 'storybook/preview-api';
import {
  OhmyuiAvatarProfilePanel,
  type OhmyuiAvatarProfilePanelProps,
  type OhmyuiProfileAccount,
  type OhmyuiProfilePanelAction,
} from './avatar-profile-panel.js';

const visibleChange = action('onVisibleChange');

const accounts: OhmyuiProfileAccount[] = [
  {
    id: 'ada',
    name: 'Ada Lovelace',
    email: 'ada@ohmyopensource.org',
    description: 'Lead engineer',
    caption: 'OhMyOpenSource',
    variant: 'success',
    presence: 'online',
    badge: 'Admin',
    badgeVariant: 'primary',
    current: true,
  },
  {
    id: 'grace',
    name: 'Grace Hopper',
    email: 'grace@example.com',
    description: 'Compiler team',
    caption: 'Example Corp',
    variant: 'warning',
    presence: 'away',
    badge: 'Owner',
    badgeVariant: 'warning',
  },
  {
    id: 'alan',
    name: 'Alan Turing',
    email: 'alan@example.org',
    description: 'Research',
    variant: 'info',
    badge: 'Guest',
  },
];

const customActions: OhmyuiProfilePanelAction[] = [
  { id: 'billing', label: 'Billing', icon: <CreditCard /> },
  { id: 'security', label: 'Security', icon: <KeyRound /> },
];

/**
 * Places the avatar in a stage, like in a navigation bar or a sidebar.
 *
 * @param justifyContent Horizontal place of the avatar.
 * @param alignItems Vertical place of the avatar.
 */
function stage(
  justifyContent: CSSProperties['justifyContent'],
  alignItems: CSSProperties['alignItems'],
): (args: OhmyuiAvatarProfilePanelProps) => ReactElement {
  return function Render(args) {
    const [, updateArgs] = useArgs<OhmyuiAvatarProfilePanelProps>();
    return (
      <div
        style={{
          boxSizing: 'border-box',
          display: 'flex',
          justifyContent,
          alignItems,
          height: 560,
          padding: 24,
        }}
      >
        <OhmyuiAvatarProfilePanel
          {...args}
          onVisibleChange={(visible) => {
            visibleChange(visible);
            updateArgs({ visible });
          }}
        />
      </div>
    );
  };
}

const meta: Meta<typeof OhmyuiAvatarProfilePanel> = {
  title: 'Components/AvatarProfilePanel',
  component: OhmyuiAvatarProfilePanel,
  parameters: {
    layout: 'fullscreen',
    docs: { story: { inline: false, iframeHeight: 560 } },
  },
  argTypes: {
    side: { control: 'select', options: ['bottom', 'top', 'right', 'left'] },
    align: { control: 'select', options: ['start', 'center', 'end'] },
    contentAlign: {
      control: 'select',
      options: ['auto', 'start', 'center', 'end'],
    },
    animation: {
      control: 'select',
      options: ['ios', 'gmail', 'fade', 'scale'],
    },
    panelWidth: { control: 'text' },
    visible: { control: 'boolean' },
    flip: { control: 'boolean' },
    currentAccountClickable: { control: 'boolean' },
    showAddAccount: { control: 'boolean' },
    showSettings: { control: 'boolean' },
    showLogout: { control: 'boolean' },
    accounts: { control: 'object' },
    actions: { control: false },
  },
  args: {
    accounts,
    actions: [],
    visible: true,
    side: 'bottom',
    align: 'start',
    flip: true,
    contentAlign: 'auto',
    animation: 'ios',
    panelWidth: 300,
    currentAccountClickable: true,
    showAddAccount: true,
    showSettings: true,
    showLogout: true,
    onOpened: action('onOpened'),
    onClosed: action('onClosed'),
    onAccountSelected: action('onAccountSelected'),
    onCurrentAccountClicked: action('onCurrentAccountClicked'),
    onActionClicked: action('onActionClicked'),
    onAddAccountClicked: action('onAddAccountClicked'),
    onSettingsClicked: action('onSettingsClicked'),
    onLogoutClicked: action('onLogoutClicked'),
  },
  render: stage('center', 'flex-start'),
};
export default meta;
type Story = StoryObj<typeof meta>;

/* Playground */
export const Playground: Story = {};

/* Placement */
export const BelowEnd: Story = {
  name: 'Placement / Below, aligned to the end',
  args: { side: 'bottom', align: 'end' },
  render: stage('flex-end', 'flex-start'),
  parameters: {
    docs: {
      description: {
        story:
          'For an avatar at the right end of a navigation bar. The panel grows to the left, so its rows align to the right, toward the avatar.',
      },
    },
  },
};
export const Above: Story = {
  name: 'Placement / Above',
  args: { side: 'top', align: 'start' },
  render: stage('flex-start', 'flex-end'),
  parameters: {
    docs: {
      description: {
        story:
          'For an avatar at the bottom of the page. The panel grows upward, so the current account sits at its bottom, next to the avatar, and the other accounts and the actions follow toward the top.',
      },
    },
  },
};
export const BesideUpward: Story = {
  name: 'Placement / Beside, growing upward',
  args: { side: 'right', align: 'end' },
  render: stage('flex-start', 'flex-end'),
  parameters: {
    docs: {
      description: {
        story:
          'For an avatar at the bottom of a sidebar. The panel opens to the right, aligned with the bottom of the avatar, with the current account at the bottom.',
      },
    },
  },
};
export const LeftSide: Story = {
  name: 'Placement / Left side',
  args: { side: 'left', align: 'start' },
  render: stage('flex-end', 'center'),
  parameters: {
    docs: {
      description: {
        story:
          'The panel opens to the left of the avatar, so its rows align to the right.',
      },
    },
  },
};
export const Centered: Story = {
  name: 'Placement / Centered',
  args: { side: 'bottom', align: 'center' },
  parameters: {
    docs: {
      description: {
        story:
          'Centered under the avatar, the current account is shown as a column with the avatar on top.',
      },
    },
  },
};

/* Behavior */
export const Flip: Story = {
  name: 'Behavior / Opposite side when it does not fit',
  args: { side: 'bottom', align: 'start' },
  render: stage('flex-start', 'flex-end'),
  parameters: {
    docs: {
      description: {
        story:
          'The panel is asked below the avatar, but there is no room: it opens above, and its content follows the new direction. With `flip` off it stays on the requested side.',
      },
    },
  },
};

/* Content */
export const CustomActions: Story = {
  name: 'Content / Custom actions',
  args: { actions: customActions, showAddAccount: false },
};
export const SingleAccount: Story = {
  name: 'Content / Single account',
  args: {
    accounts: [accounts[0]],
    currentAccountClickable: false,
    showAddAccount: false,
  },
};

/* Accessibility */
export const Accessibility: Story = {
  name: 'Accessibility / Button, panel and keyboard',
  parameters: {
    docs: {
      description: {
        story:
          'The avatar is a button with `aria-haspopup="dialog"`, `aria-expanded` and `aria-controls`, named after the current account. The panel is a non-modal dialog named "Account menu": it takes the focus when it opens, the arrow keys, Home and End move between its rows, and Escape closes it and gives the focus back to the avatar. The arrow keys on the avatar open the panel on the first or the last row. The rows read "Current account" or "Switch to" before the name, and the avatars inside are hidden from screen readers. The content is always in the order in which it is shown.',
      },
    },
  },
};
