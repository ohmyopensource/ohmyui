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
 * @file avatar-group.stories.tsx
 * @description Storybook stories of AvatarGroup: the avatars and the "+N"
 * counter, the sizes, the shapes, a group in a card row, and the accessibility
 * notes.
 */

import type { CSSProperties } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import {
  OhmyuiAvatarGroup,
  type OhmyuiAvatarGroupItem,
} from './avatar-group.js';
import type { OhmyuiAvatarShape, OhmyuiAvatarSize } from './avatar.js';

const TEAM: OhmyuiAvatarGroupItem[] = [
  { name: 'Ada Lovelace' },
  { name: 'Alan Turing', variant: 'secondary' },
  { name: 'Grace Hopper', variant: 'tertiary' },
  { name: 'Linus Torvalds', variant: 'success' },
  { name: 'Margaret Hamilton', variant: 'info' },
  { name: 'Tim Berners-Lee', variant: 'warning' },
  { name: 'Barbara Liskov', variant: 'error' },
  { name: 'Dennis Ritchie', variant: 'neutral' },
];
const sizes: OhmyuiAvatarSize[] = ['xs', 'sm', 'md', 'lg', 'xl', '2xl'];
const shapes: OhmyuiAvatarShape[] = ['circle', 'rounded', 'square'];

/** Column of groups. */
const column: CSSProperties = {
  display: 'grid',
  gap: 16,
  justifyItems: 'start',
};

const meta: Meta<typeof OhmyuiAvatarGroup> = {
  title: 'Components/AvatarGroup',
  component: OhmyuiAvatarGroup,
  argTypes: {
    avatars: { control: 'object' },
    max: { control: { type: 'number', min: 0 } },
    size: { control: 'select', options: sizes },
    shape: { control: 'select', options: shapes },
    ariaLabel: { control: 'text' },
  },
  args: {
    avatars: TEAM,
    max: 4,
    size: 'md',
    shape: 'circle',
    ariaLabel: 'Team members',
  },
};
export default meta;
type Story = StoryObj<typeof meta>;

/* Playground */
export const Playground: Story = {};

/* Content */
export const AllShown: Story = {
  name: 'Content / All avatars shown',
  args: { avatars: TEAM.slice(0, 3), ariaLabel: 'Reviewers' },
};

/* Sizes */
export const Sizes: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={column}>
      {sizes.map((size) => (
        <OhmyuiAvatarGroup
          key={size}
          size={size}
          ariaLabel={size}
          avatars={TEAM}
        />
      ))}
    </div>
  ),
};

/* Shapes */
export const Shapes: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={column}>
      {shapes.map((shape) => (
        <OhmyuiAvatarGroup
          key={shape}
          shape={shape}
          size="lg"
          ariaLabel={shape}
          avatars={TEAM}
        />
      ))}
    </div>
  ),
};

/* In context */
export const InARow: Story = {
  name: 'In context / Project row',
  parameters: { controls: { disable: true } },
  render: () => (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 16,
        maxWidth: 480,
        padding: 16,
        borderRadius: 'var(--ohmyui-radius-md)',
        background: 'var(--ohmyui-color-surface-default)',
        boxShadow: 'var(--ohmyui-shadow-sm)',
      }}
    >
      <span>
        <strong>ohmyui</strong>
        <br />
        <span style={{ color: 'var(--ohmyui-color-text-subtle)' }}>
          8 contributors
        </span>
      </span>
      <OhmyuiAvatarGroup
        size="sm"
        ariaLabel="Contributors"
        avatars={TEAM}
        max={5}
      />
    </div>
  ),
};

/* Accessibility */
export const Accessibility: Story = {
  name: 'Accessibility / List of avatars',
  args: { ariaLabel: 'Team members' },
  parameters: {
    docs: {
      description: {
        story:
          'The group is a list (`role="list"`), so screen readers say how many items it has; `ariaLabel` names it. Each avatar is an item with its own name, and the counter is the last item: screen readers read "4 more" (in the current language) in place of "+4". The ring around the avatars is the color of the surface (`--ohmyui-avatar-group-ring`): set it to the background behind the group.',
      },
    },
  },
};
