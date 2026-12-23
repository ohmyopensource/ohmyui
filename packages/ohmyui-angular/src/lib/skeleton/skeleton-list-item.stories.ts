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
 * @file skeleton-list-item.stories.ts
 * @description Storybook stories of SkeletonListItemComponent: the placeholder
 * in three avatar sizes and a loading list.
 */

import type { Meta, StoryObj } from '@storybook/angular-vite';
import { SkeletonListItemComponent } from './skeleton-list-item';

const meta: Meta<SkeletonListItemComponent> = {
  title: 'Components/SkeletonListItem',
  component: SkeletonListItemComponent,
  argTypes: {
    avatarSize: { control: 'select', options: ['sm', 'md', 'lg'] },
    ariaLabel: { control: 'text' },
  },
  args: {
    avatarSize: 'md',
    ariaLabel: '',
  },
  render: (args) => ({
    props: args,
    template: `
      <div style="max-width: 360px">
        <ohmyui-skeleton-list-item
          [avatarSize]="avatarSize" [ariaLabel]="ariaLabel"
        ></ohmyui-skeleton-list-item>
      </div>
    `,
  }),
};
export default meta;
type Story = StoryObj<SkeletonListItemComponent>;

/* Playground */
export const Playground: Story = {};

/* Sizes */
export const AvatarSizes: Story = {
  name: 'Sizes / Avatar',
  render: () => ({
    template: `
      <div style="display: grid; gap: 20px; max-width: 360px">
        <ohmyui-skeleton-list-item avatarSize="sm" />
        <ohmyui-skeleton-list-item avatarSize="md" />
        <ohmyui-skeleton-list-item avatarSize="lg" />
      </div>
    `,
  }),
};

/* Layout */
export const List: Story = {
  name: 'Layout / List',
  render: () => ({
    template: `
      <div role="list" style="display: grid; gap: 16px; max-width: 360px">
        @for (row of [1, 2, 3, 4]; track row) {
          <ohmyui-skeleton-list-item role="listitem" />
        }
      </div>
    `,
  }),
};
