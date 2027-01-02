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
 * @file avatar.stories.tsx
 * @description Storybook stories of Avatar: image, initials and icon, the
 * fallback when the image fails, sizes, shapes, variants, rings, presence
 * dots, the clickable avatar and the accessibility notes.
 */

import type { CSSProperties } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { action } from 'storybook/actions';
import { OhmyuiAvatar } from './avatar.js';

const portrait =
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 80 80'><rect width='80' height='80' fill='%23cfe3ef'/><circle cx='40' cy='32' r='14' fill='%235ba8d4'/><path d='M14 80c2-16 13-26 26-26s24 10 26 26z' fill='%235ba8d4'/></svg>";

/** Row of avatars. */
const row: CSSProperties = { display: 'flex', alignItems: 'center', gap: 16 };

const meta: Meta<typeof OhmyuiAvatar> = {
  title: 'Components/Avatar',
  component: OhmyuiAvatar,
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
    ariaHidden: { control: 'boolean' },
    showRing: { control: 'boolean' },
    ringGap: { control: 'boolean' },
    clickable: { control: 'boolean' },
  },
  args: { name: 'Ada Lovelace', onClicked: action('onClicked') },
};
export default meta;
type Story = StoryObj<typeof meta>;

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
  render: ({ name }) => (
    <div style={row}>
      <OhmyuiAvatar name={name} size="xs" />
      <OhmyuiAvatar name={name} size="sm" />
      <OhmyuiAvatar name={name} size="md" />
      <OhmyuiAvatar name={name} size="lg" />
      <OhmyuiAvatar name={name} size="xl" />
      <OhmyuiAvatar name={name} size="2xl" />
    </div>
  ),
};

/* Shapes */
export const Shapes: Story = {
  render: ({ name }) => (
    <div style={row}>
      <OhmyuiAvatar name={name} size="lg" shape="circle" />
      <OhmyuiAvatar name={name} size="lg" shape="rounded" />
      <OhmyuiAvatar name={name} size="lg" shape="square" />
    </div>
  ),
};

/* Variants */
export const Variants: Story = {
  render: ({ name }) => (
    <div style={{ ...row, gap: 12 }}>
      <OhmyuiAvatar name={name} variant="primary" />
      <OhmyuiAvatar name={name} variant="secondary" />
      <OhmyuiAvatar name={name} variant="tertiary" />
      <OhmyuiAvatar name={name} variant="success" />
      <OhmyuiAvatar name={name} variant="warning" />
      <OhmyuiAvatar name={name} variant="error" />
      <OhmyuiAvatar name={name} variant="info" />
      <OhmyuiAvatar name={name} variant="neutral" />
    </div>
  ),
};

/* Ring */
export const RingSizes: Story = {
  name: 'Ring / Sizes',
  render: ({ name }) => (
    <div style={row}>
      <OhmyuiAvatar name={name} size="lg" showRing ringSize="sm" />
      <OhmyuiAvatar name={name} size="lg" showRing ringSize="md" />
      <OhmyuiAvatar name={name} size="lg" showRing ringSize="lg" />
      <OhmyuiAvatar name={name} size="lg" shape="rounded" showRing />
    </div>
  ),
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
  render: ({ name }) => (
    <div style={row}>
      <OhmyuiAvatar name={name} size="lg" dotStatus="online" />
      <OhmyuiAvatar name={name} size="lg" dotStatus="away" />
      <OhmyuiAvatar name={name} size="lg" dotStatus="busy" />
      <OhmyuiAvatar name={name} size="lg" dotStatus="offline" />
    </div>
  ),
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
