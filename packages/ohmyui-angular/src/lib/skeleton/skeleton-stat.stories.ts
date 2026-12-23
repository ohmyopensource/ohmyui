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
 * @file skeleton-stat.stories.ts
 * @description Storybook stories of SkeletonStatComponent: the placeholder and
 * a loading row of statistics next to a loaded one.
 */

import {
  moduleMetadata,
  type Meta,
  type StoryObj,
} from '@storybook/angular-vite';
import { LucideUser } from '@lucide/angular';
import { SkeletonStatComponent } from './skeleton-stat';
import { CardStatComponent } from '../card/card-stat';

const meta: Meta<SkeletonStatComponent> = {
  title: 'Components/SkeletonStat',
  component: SkeletonStatComponent,
  decorators: [moduleMetadata({ imports: [CardStatComponent] })],
  argTypes: {
    padding: { control: 'select', options: ['none', 'sm', 'md', 'lg'] },
    shadow: { control: 'select', options: ['none', 'sm', 'md', 'lg'] },
    bordered: { control: 'boolean' },
    ariaLabel: { control: 'text' },
  },
  args: {
    padding: 'md',
    shadow: 'md',
    bordered: true,
    ariaLabel: '',
  },
  render: (args) => ({
    props: args,
    template: `
      <div style="max-width: 240px">
        <ohmyui-skeleton-stat
          [padding]="padding" [shadow]="shadow" [bordered]="bordered"
          [ariaLabel]="ariaLabel"
        ></ohmyui-skeleton-stat>
      </div>
    `,
  }),
};
export default meta;
type Story = StoryObj<SkeletonStatComponent>;

/* Playground */
export const Playground: Story = {};

/* Layout */
export const NextToTheCard: Story = {
  name: 'Layout / Next to the card',
  render: () => ({
    props: { icon: LucideUser.icon },
    template: `
      <div style="display: grid; grid-template-columns: repeat(2, 220px); gap: 16px">
        <ohmyui-skeleton-stat />
        <ohmyui-card-stat [icon]="icon" value="1,284" label="Active users" />
      </div>
    `,
  }),
};
