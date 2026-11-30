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
 * @file card-minimal.stories.ts
 * @description Storybook stories of CardMinimalComponent: variants, the card
 * without icon, a dense list and the click and link modes.
 */

import type { Meta, StoryObj } from '@storybook/angular';
import { fn } from 'storybook/test';
import { LucideDownload, LucideMail, LucideUser } from '@lucide/angular';
import { CardMinimalComponent } from './card-minimal';

const meta: Meta<CardMinimalComponent> = {
  title: 'Components/CardMinimal',
  component: CardMinimalComponent,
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
    clicked: { action: 'clicked' },
  },
  args: {
    icon: LucideMail.icon,
    title: 'Messages',
    subtitle: '3 unread',
    variant: 'default',
    padding: 'md',
    shadow: 'md',
    bordered: true,
    stretchHeight: false,
    hoverable: false,
    clickable: false,
    mode: 'default',
    href: '',
    target: '_self',
    ariaLabel: '',
    clicked: fn(),
  },
  render: (args) => ({
    props: args,
    template: `
      <div style="max-width: 320px">
        <ohmyui-card-minimal
          [icon]="icon" [title]="title" [subtitle]="subtitle" [variant]="variant"
          [padding]="padding" [shadow]="shadow" [bordered]="bordered"
          [stretchHeight]="stretchHeight" [hoverable]="hoverable"
          [clickable]="clickable" [mode]="mode" [href]="href" [target]="target"
          [ariaLabel]="ariaLabel" (clicked)="clicked($event)"
        ></ohmyui-card-minimal>
      </div>
    `,
  }),
};
export default meta;
type Story = StoryObj<CardMinimalComponent>;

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
  render: () => ({
    props: {
      mail: LucideMail.icon,
      user: LucideUser.icon,
      download: LucideDownload.icon,
    },
    template: `
      <div style="display: grid; gap: 8px; max-width: 320px">
        <ohmyui-card-minimal [icon]="mail" title="Messages" subtitle="3 unread" padding="sm" shadow="sm" />
        <ohmyui-card-minimal [icon]="user" title="Profile" subtitle="Complete your details" variant="secondary" padding="sm" shadow="sm" />
        <ohmyui-card-minimal [icon]="download" title="Exports" subtitle="Ready to download" variant="success" padding="sm" shadow="sm" />
      </div>
    `,
  }),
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
    ariaLabel: 'Messages, opens in a new tab',
  },
};
