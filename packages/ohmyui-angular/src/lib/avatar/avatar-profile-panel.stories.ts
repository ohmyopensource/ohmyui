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
 * @file avatar-profile-panel.stories.ts
 * @description Storybook stories of AvatarProfilePanelComponent: the panel
 * below, above and beside the avatar, aligned at the start, at the center or
 * at the end, the move to the opposite side, custom actions, a single account
 * and the accessibility notes.
 */

import type { Meta, StoryObj } from '@storybook/angular-vite';
import { fn } from 'storybook/test';
import { LucideCreditCard, LucideKeyRound } from '@lucide/angular';
import { AvatarProfilePanelComponent } from './avatar-profile-panel';
import type {
  ProfileAccount,
  ProfilePanelAction,
} from './avatar-profile-panel';

const accounts: ProfileAccount[] = [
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

const customActions: ProfilePanelAction[] = [
  { id: 'billing', label: 'Billing', icon: LucideCreditCard.icon },
  { id: 'security', label: 'Security', icon: LucideKeyRound.icon },
];

const panelInputs = `
  [accounts]="accounts" [actions]="actions" [side]="side" [align]="align"
  [flip]="flip" [contentAlign]="contentAlign" [animation]="animation"
  [panelWidth]="panelWidth"
  [currentAccountClickable]="currentAccountClickable"
  [showAddAccount]="showAddAccount" [showSettings]="showSettings"
  [showLogout]="showLogout"
  [visible]="visible" (visibleChange)="visible = $event; visibleChange($event)"
  (opened)="opened()" (closed)="closed()"
  (accountSelected)="accountSelected($event)"
  (currentAccountClicked)="currentAccountClicked($event)"
  (actionClicked)="actionClicked($event)"
  (addAccountClicked)="addAccountClicked()"
  (settingsClicked)="settingsClicked()" (logoutClicked)="logoutClicked()"
`;

/** Places the avatar in a stage, like in a navigation bar or a sidebar. */
function stage(
  justify: string,
  alignItems: string,
): StoryObj<AvatarProfilePanelComponent>['render'] {
  return (args) => ({
    props: args,
    template: `
      <div style="box-sizing: border-box; display: flex; justify-content: ${justify}; align-items: ${alignItems}; height: 560px; padding: 24px">
        <ohmyui-avatar-profile-panel ${panelInputs} />
      </div>
    `,
  });
}

const meta: Meta<AvatarProfilePanelComponent> = {
  title: 'Components/AvatarProfilePanel',
  component: AvatarProfilePanelComponent,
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
    visibleChange: { action: 'visibleChange' },
    opened: { action: 'opened' },
    closed: { action: 'closed' },
    accountSelected: { action: 'accountSelected' },
    currentAccountClicked: { action: 'currentAccountClicked' },
    actionClicked: { action: 'actionClicked' },
    addAccountClicked: { action: 'addAccountClicked' },
    settingsClicked: { action: 'settingsClicked' },
    logoutClicked: { action: 'logoutClicked' },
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
    visibleChange: fn(),
    opened: fn(),
    closed: fn(),
    accountSelected: fn(),
    currentAccountClicked: fn(),
    actionClicked: fn(),
    addAccountClicked: fn(),
    settingsClicked: fn(),
    logoutClicked: fn(),
  },
  render: stage('center', 'flex-start'),
};
export default meta;
type Story = StoryObj<AvatarProfilePanelComponent>;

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
