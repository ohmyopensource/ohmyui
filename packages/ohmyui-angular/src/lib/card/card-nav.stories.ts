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
 * @file card-nav.stories.ts
 * @description Storybook stories of CardNavComponent: variants, the card
 * without icon or subtitle, a navigation list, the three modes and the
 * accessibility notes.
 */

import {
  applicationConfig,
  type Meta,
  type StoryObj,
} from '@storybook/angular';
import { provideRouter, withDisabledInitialNavigation } from '@angular/router';
import { fn } from 'storybook/test';
import {
  LucideHouse,
  LucideMail,
  LucideSettings,
  LucideUser,
} from '@lucide/angular';
import { CardNavComponent } from './card-nav';

const meta: Meta<CardNavComponent> = {
  title: 'Components/CardNav',
  component: CardNavComponent,
  decorators: [
    applicationConfig({
      providers: [provideRouter([], withDisabledInitialNavigation())],
    }),
  ],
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
    clicked: { action: 'clicked' },
  },
  args: {
    icon: LucideSettings.icon,
    title: 'Settings',
    subtitle: 'Account, privacy and notifications',
    variant: 'default',
    padding: 'md',
    shadow: 'md',
    bordered: true,
    stretchHeight: false,
    mode: 'default',
    href: '',
    target: '_self',
    ariaLabel: '',
    clicked: fn(),
  },
  render: (args) => ({
    props: args,
    template: `
      <div style="max-width: 360px">
        <ohmyui-card-nav
          [icon]="icon" [title]="title" [subtitle]="subtitle" [variant]="variant"
          [padding]="padding" [shadow]="shadow" [bordered]="bordered"
          [stretchHeight]="stretchHeight" [mode]="mode" [href]="href"
          [target]="target" [ariaLabel]="ariaLabel" (clicked)="clicked($event)"
        ></ohmyui-card-nav>
      </div>
    `,
  }),
};
export default meta;
type Story = StoryObj<CardNavComponent>;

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
  render: () => ({
    props: {
      house: LucideHouse.icon,
      user: LucideUser.icon,
      mail: LucideMail.icon,
    },
    template: `
      <div style="display: grid; gap: 8px; max-width: 360px">
        <ohmyui-card-nav [icon]="house" title="Home" mode="link-internal" href="/" shadow="sm" />
        <ohmyui-card-nav [icon]="user" title="Profile" subtitle="Your details" mode="link-internal" href="/profile" variant="secondary" shadow="sm" />
        <ohmyui-card-nav [icon]="mail" title="Messages" subtitle="3 unread" mode="link-internal" href="/messages" variant="info" shadow="sm" />
      </div>
    `,
  }),
};

/* Modes */
export const InternalLink: Story = {
  name: 'Mode / Internal link',
  args: { mode: 'link-internal', href: '/settings?tab=privacy' },
};
export const ExternalLink: Story = {
  name: 'Mode / External link',
  args: {
    icon: LucideMail.icon,
    title: 'Help center',
    subtitle: 'Guides and answers',
    mode: 'link-external',
    href: 'https://github.com/ohmyopensource',
    target: '_blank',
    ariaLabel: 'Help center, opens in a new tab',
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
