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
 * @file card-status.stories.ts
 * @description Storybook stories of CardStatusComponent: the five states with
 * their default icons, a custom icon, projected content and a clickable card.
 */

import {
  moduleMetadata,
  type Meta,
  type StoryObj,
} from '@storybook/angular-vite';
import { fn } from 'storybook/test';
import { LucideBell } from '@lucide/angular';
import { CardStatusComponent } from './card-status';
import { ButtonComponent } from '../button/button';

const meta: Meta<CardStatusComponent> = {
  title: 'Components/CardStatus',
  component: CardStatusComponent,
  decorators: [moduleMetadata({ imports: [ButtonComponent] })],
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
    clicked: { action: 'clicked' },
  },
  args: {
    variant: 'success',
    title: 'Payment received',
    description: 'The invoice of November is paid.',
    icon: null,
    padding: 'md',
    shadow: 'md',
    bordered: true,
    stretchHeight: false,
    hoverable: false,
    clickable: false,
    ariaLabel: '',
    clicked: fn(),
  },
  render: (args) => ({
    props: args,
    template: `
      <div style="max-width: 360px">
        <ohmyui-card-status
          [variant]="variant" [icon]="icon" [title]="title"
          [description]="description" [padding]="padding" [shadow]="shadow"
          [bordered]="bordered" [stretchHeight]="stretchHeight"
          [hoverable]="hoverable" [clickable]="clickable"
          [ariaLabel]="ariaLabel" (clicked)="clicked($event)"
        ></ohmyui-card-status>
      </div>
    `,
  }),
};
export default meta;
type Story = StoryObj<CardStatusComponent>;

/* Playground */
export const Playground: Story = {};

/* States */
export const Success: Story = {
  args: {
    variant: 'success',
    title: 'Payment received',
    description: 'The invoice of November is paid.',
  },
};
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
    icon: LucideBell.icon,
    title: 'Reminder',
    description: 'The meeting starts in 15 minutes.',
  },
};
export const ProjectedContent: Story = {
  name: 'Content / Projected content',
  render: () => ({
    template: `
      <div style="max-width: 360px">
        <ohmyui-card-status
          variant="error"
          title="Sync failed"
          description="The server did not respond."
        >
          <div style="margin-top: 8px">
            <ohmyui-button label="Try again" size="sm" variant="error" />
          </div>
        </ohmyui-card-status>
      </div>
    `,
  }),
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
