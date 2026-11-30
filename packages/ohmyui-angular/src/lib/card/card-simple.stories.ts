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
 * @file card-simple.stories.ts
 * @description Storybook stories of CardSimpleComponent: variants, the card
 * without icon, projected content, stretched height, click and link modes.
 */

import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { fn } from 'storybook/test';
import { LucideBell, LucideSettings, LucideStar } from '@lucide/angular';
import { CardSimpleComponent } from './card-simple';
import { ButtonComponent } from '../button/button';

const meta: Meta<CardSimpleComponent> = {
  title: 'Components/CardSimple',
  component: CardSimpleComponent,
  decorators: [moduleMetadata({ imports: [ButtonComponent] })],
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
    clicked: { action: 'clicked' },
  },
  args: {
    icon: LucideBell.icon,
    title: 'Notifications',
    body: 'Choose which updates reach you by email and which stay in the app.',
    variant: 'default',
    padding: 'md',
    shadow: 'md',
    bordered: true,
    accentBar: false,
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
        <ohmyui-card-simple
          [icon]="icon" [title]="title" [body]="body" [variant]="variant"
          [padding]="padding" [shadow]="shadow" [bordered]="bordered"
          [accentBar]="accentBar" [stretchHeight]="stretchHeight"
          [hoverable]="hoverable" [clickable]="clickable" [mode]="mode"
          [href]="href" [target]="target" [ariaLabel]="ariaLabel"
          (clicked)="clicked($event)"
        ></ohmyui-card-simple>
      </div>
    `,
  }),
};
export default meta;
type Story = StoryObj<CardSimpleComponent>;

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
  args: { icon: LucideSettings.icon, title: 'Workspace settings' },
  render: (args) => ({
    props: args,
    template: `
      <div style="max-width: 320px">
        <ohmyui-card-simple [icon]="icon" [title]="title" [body]="body">
          <ohmyui-button label="Open settings" size="sm" />
        </ohmyui-card-simple>
      </div>
    `,
  }),
};
export const StretchHeight: Story = {
  name: 'Content / Stretch height',
  render: (args) => ({
    props: args,
    template: `
      <div style="display: grid; grid-template-columns: repeat(2, 240px); gap: 16px">
        <ohmyui-card-simple [icon]="icon" [title]="title" [body]="body" [stretchHeight]="true" />
        <ohmyui-card-simple [icon]="icon" title="Short" [stretchHeight]="true" />
      </div>
    `,
  }),
};

/* Interaction */
export const Clickable: Story = {
  name: 'Interaction / Clickable',
  args: {
    variant: 'primary',
    icon: LucideStar.icon,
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
    ariaLabel: 'Notifications guide, opens in a new tab',
  },
};
