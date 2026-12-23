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
 * @file avatar.stories.ts
 * @description Storybook stories of AvatarComponent: image, initials and icon,
 * the fallback when the image fails, sizes, shapes, variants, rings, presence
 * dots, the clickable avatar and the accessibility notes.
 */

import type { Meta, StoryObj } from '@storybook/angular-vite';
import { fn } from 'storybook/test';
import { AvatarComponent } from './avatar';

const portrait =
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 80 80'><rect width='80' height='80' fill='%23cfe3ef'/><circle cx='40' cy='32' r='14' fill='%235ba8d4'/><path d='M14 80c2-16 13-26 26-26s24 10 26 26z' fill='%235ba8d4'/></svg>";

const meta: Meta<AvatarComponent> = {
  title: 'Components/Avatar',
  component: AvatarComponent,
  argTypes: {
    size: {
      control: 'select',
      options: ['xs', 'sm', 'md', 'lg', 'xl', '2xl'],
    },
    shape: { control: 'select', options: ['circle', 'rounded', 'square'] },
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
        'neutral',
      ],
    },
    dotStatus: {
      control: 'select',
      options: ['none', 'online', 'offline', 'busy', 'away'],
    },
    ringSize: { control: 'select', options: ['sm', 'md', 'lg'] },
    src: { control: 'text' },
    alt: { control: 'text' },
    name: { control: 'text' },
    ringColor: { control: 'color' },
    ariaLabel: { control: 'text' },
    showRing: { control: 'boolean' },
    ringGap: { control: 'boolean' },
    clickable: { control: 'boolean' },
    clicked: { action: 'clicked' },
  },
  args: {
    src: '',
    alt: '',
    name: 'Ada Lovelace',
    size: 'md',
    shape: 'circle',
    variant: 'primary',
    showRing: false,
    ringSize: 'md',
    ringColor: '',
    ringGap: true,
    dotStatus: 'none',
    clickable: false,
    ariaLabel: '',
    clicked: fn(),
  },
  render: (args) => ({
    props: args,
    template: `
      <ohmyui-avatar
        [src]="src" [alt]="alt" [name]="name" [size]="size" [shape]="shape"
        [variant]="variant" [showRing]="showRing" [ringSize]="ringSize"
        [ringColor]="ringColor" [ringGap]="ringGap" [dotStatus]="dotStatus"
        [clickable]="clickable" [ariaLabel]="ariaLabel"
        (clicked)="clicked($event)"
      ></ohmyui-avatar>
    `,
  }),
};
export default meta;
type Story = StoryObj<AvatarComponent>;

/* Playground */
export const Playground: Story = {};

/* Content */
export const Image: Story = {
  name: 'Content / Image',
  args: { src: portrait, size: 'lg' },
};
export const Initials: Story = {
  name: 'Content / Initials',
  args: { size: 'lg' },
};
export const Icon: Story = {
  name: 'Content / Icon',
  args: { name: '', size: 'lg' },
};
export const ImageFallback: Story = {
  name: 'Content / Initials when the image fails',
  args: { src: 'https://invalid.example/missing.png', size: 'lg' },
};

/* Sizes */
export const Sizes: Story = {
  render: (args) => ({
    props: args,
    template: `
      <div style="display: flex; align-items: center; gap: 16px">
        <ohmyui-avatar [name]="name" size="xs" />
        <ohmyui-avatar [name]="name" size="sm" />
        <ohmyui-avatar [name]="name" size="md" />
        <ohmyui-avatar [name]="name" size="lg" />
        <ohmyui-avatar [name]="name" size="xl" />
        <ohmyui-avatar [name]="name" size="2xl" />
      </div>
    `,
  }),
};

/* Shapes */
export const Shapes: Story = {
  render: (args) => ({
    props: args,
    template: `
      <div style="display: flex; align-items: center; gap: 16px">
        <ohmyui-avatar [name]="name" size="lg" shape="circle" />
        <ohmyui-avatar [name]="name" size="lg" shape="rounded" />
        <ohmyui-avatar [name]="name" size="lg" shape="square" />
      </div>
    `,
  }),
};

/* Variants */
export const Variants: Story = {
  render: (args) => ({
    props: args,
    template: `
      <div style="display: flex; align-items: center; gap: 12px">
        <ohmyui-avatar [name]="name" variant="primary" />
        <ohmyui-avatar [name]="name" variant="secondary" />
        <ohmyui-avatar [name]="name" variant="tertiary" />
        <ohmyui-avatar [name]="name" variant="success" />
        <ohmyui-avatar [name]="name" variant="warning" />
        <ohmyui-avatar [name]="name" variant="error" />
        <ohmyui-avatar [name]="name" variant="info" />
        <ohmyui-avatar [name]="name" variant="neutral" />
      </div>
    `,
  }),
};

/* Ring */
export const RingSizes: Story = {
  name: 'Ring / Sizes',
  render: (args) => ({
    props: args,
    template: `
      <div style="display: flex; align-items: center; gap: 16px">
        <ohmyui-avatar [name]="name" size="lg" [showRing]="true" ringSize="sm" />
        <ohmyui-avatar [name]="name" size="lg" [showRing]="true" ringSize="md" />
        <ohmyui-avatar [name]="name" size="lg" [showRing]="true" ringSize="lg" />
        <ohmyui-avatar [name]="name" size="lg" shape="rounded" [showRing]="true" />
      </div>
    `,
  }),
};
export const RingCustomColor: Story = {
  name: 'Ring / Custom color',
  args: { size: 'lg', showRing: true, ringColor: '#e8a838' },
};
export const RingWithoutGap: Story = {
  name: 'Ring / Without gap',
  args: { size: 'lg', showRing: true, ringGap: false, variant: 'success' },
};

/* Presence */
export const Presence: Story = {
  render: (args) => ({
    props: args,
    template: `
      <div style="display: flex; align-items: center; gap: 16px">
        <ohmyui-avatar [name]="name" size="lg" dotStatus="online" />
        <ohmyui-avatar [name]="name" size="lg" dotStatus="away" />
        <ohmyui-avatar [name]="name" size="lg" dotStatus="busy" />
        <ohmyui-avatar [name]="name" size="lg" dotStatus="offline" />
      </div>
    `,
  }),
};

/* Interaction */
export const Clickable: Story = {
  name: 'Interaction / Clickable',
  args: {
    size: 'lg',
    clickable: true,
    ariaLabel: 'Open the profile of Ada Lovelace',
  },
};

/* Accessibility */
export const AccessibleLabel: Story = {
  name: 'Accessibility / Label with presence',
  args: { size: 'lg', dotStatus: 'online' },
  parameters: {
    docs: {
      description: {
        story:
          'The avatar is an image (`role="img"`) labeled with `ariaLabel`, `alt` or `name`, in this order, followed by the presence in the current language ("Ada Lovelace, online"). The picture, the initials and the dot are hidden from screen readers, so the label is read once. A clickable avatar is a button, activated with Enter or Space.',
      },
    },
  },
};
