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
 * @file avatar-group.stories.ts
 * @description Storybook stories of AvatarGroupComponent: the avatars and the
 * "+N" counter, the sizes, the shapes, a group in a card row, and the
 * accessibility notes.
 */

import type { Meta, StoryObj } from '@storybook/angular-vite';
import { AvatarGroupComponent, type AvatarGroupItem } from './avatar-group';

const TEAM: AvatarGroupItem[] = [
  { name: 'Ada Lovelace' },
  { name: 'Alan Turing', variant: 'secondary' },
  { name: 'Grace Hopper', variant: 'tertiary' },
  { name: 'Linus Torvalds', variant: 'success' },
  { name: 'Margaret Hamilton', variant: 'info' },
  { name: 'Tim Berners-Lee', variant: 'warning' },
  { name: 'Barbara Liskov', variant: 'error' },
  { name: 'Dennis Ritchie', variant: 'neutral' },
];

const meta: Meta<AvatarGroupComponent> = {
  title: 'Components/AvatarGroup',
  component: AvatarGroupComponent,
  argTypes: {
    avatars: { control: 'object' },
    max: { control: { type: 'number', min: 0 } },
    size: {
      control: 'select',
      options: ['xs', 'sm', 'md', 'lg', 'xl', '2xl'],
    },
    shape: { control: 'select', options: ['circle', 'rounded', 'square'] },
    ariaLabel: { control: 'text' },
  },
  args: {
    avatars: TEAM,
    max: 4,
    size: 'md',
    shape: 'circle',
    ariaLabel: 'Team members',
  },
  render: (args) => ({
    props: args,
    template: `
      <ohmyui-avatar-group
        [avatars]="avatars" [max]="max" [size]="size" [shape]="shape"
        [ariaLabel]="ariaLabel"
      />
    `,
  }),
};
export default meta;
type Story = StoryObj<AvatarGroupComponent>;

/* Playground */
export const Playground: Story = {};

/* Content */
export const AllShown: Story = {
  name: 'Content / All avatars shown',
  args: { avatars: TEAM.slice(0, 3), ariaLabel: 'Reviewers' },
};

/* Sizes */
export const Sizes: Story = {
  render: () => ({
    props: { team: TEAM },
    template: `
      <div style="display: grid; gap: 16px; justify-items: start">
        <ohmyui-avatar-group size="xs" ariaLabel="Extra small" [avatars]="team" />
        <ohmyui-avatar-group size="sm" ariaLabel="Small" [avatars]="team" />
        <ohmyui-avatar-group size="md" ariaLabel="Medium" [avatars]="team" />
        <ohmyui-avatar-group size="lg" ariaLabel="Large" [avatars]="team" />
        <ohmyui-avatar-group size="xl" ariaLabel="Extra large" [avatars]="team" />
        <ohmyui-avatar-group size="2xl" ariaLabel="Double extra large" [avatars]="team" />
      </div>
    `,
  }),
};

/* Shapes */
export const Shapes: Story = {
  render: () => ({
    props: { team: TEAM },
    template: `
      <div style="display: grid; gap: 16px; justify-items: start">
        <ohmyui-avatar-group shape="circle" size="lg" ariaLabel="Circle" [avatars]="team" />
        <ohmyui-avatar-group shape="rounded" size="lg" ariaLabel="Rounded" [avatars]="team" />
        <ohmyui-avatar-group shape="square" size="lg" ariaLabel="Square" [avatars]="team" />
      </div>
    `,
  }),
};

/* In context */
export const InARow: Story = {
  name: 'In context / Project row',
  render: () => ({
    props: { team: TEAM },
    template: `
      <div
        style="display: flex; align-items: center; justify-content: space-between;
          gap: 16px; max-width: 480px; padding: 16px;
          border-radius: var(--ohmyui-radius-md);
          background: var(--ohmyui-color-surface-default);
          box-shadow: var(--ohmyui-shadow-sm)"
      >
        <span>
          <strong>ohmyui</strong><br />
          <span style="color: var(--ohmyui-color-text-subtle)">8 contributors</span>
        </span>
        <ohmyui-avatar-group size="sm" ariaLabel="Contributors" [avatars]="team" [max]="5" />
      </div>
    `,
  }),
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
