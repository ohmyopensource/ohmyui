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
 * @file skeleton-card.stories.ts
 * @description Storybook stories of SkeletonCardComponent: the placeholder
 * with and without the icon tile, and next to the card it stands for.
 */

import {
  moduleMetadata,
  type Meta,
  type StoryObj,
} from '@storybook/angular-vite';
import { LucideBell } from '@lucide/angular';
import { SkeletonCardComponent } from './skeleton-card';
import { CardSimpleComponent } from '../card/card-simple';

const meta: Meta<SkeletonCardComponent> = {
  title: 'Components/SkeletonCard',
  component: SkeletonCardComponent,
  decorators: [moduleMetadata({ imports: [CardSimpleComponent] })],
  argTypes: {
    padding: { control: 'select', options: ['none', 'sm', 'md', 'lg'] },
    shadow: { control: 'select', options: ['none', 'sm', 'md', 'lg'] },
    withIcon: { control: 'boolean' },
    bordered: { control: 'boolean' },
    ariaLabel: { control: 'text' },
  },
  args: {
    withIcon: true,
    padding: 'md',
    shadow: 'md',
    bordered: true,
    ariaLabel: '',
  },
  render: (args) => ({
    props: args,
    template: `
      <div style="max-width: 320px">
        <ohmyui-skeleton-card
          [withIcon]="withIcon" [padding]="padding" [shadow]="shadow"
          [bordered]="bordered" [ariaLabel]="ariaLabel"
        ></ohmyui-skeleton-card>
      </div>
    `,
  }),
};
export default meta;
type Story = StoryObj<SkeletonCardComponent>;

/* Playground */
export const Playground: Story = {};

/* Content */
export const WithoutIcon: Story = {
  name: 'Content / Without icon',
  args: { withIcon: false },
};

/* Layout */
export const NextToTheCard: Story = {
  name: 'Layout / Next to the card',
  render: () => ({
    props: { icon: LucideBell.icon },
    template: `
      <div style="display: grid; grid-template-columns: repeat(2, 260px); gap: 16px">
        <ohmyui-skeleton-card />
        <ohmyui-card-simple
          [icon]="icon"
          title="Notifications"
          body="Alerts for new messages, grades and deadlines."
        />
      </div>
    `,
  }),
};
