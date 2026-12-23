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
 * @file empty-state.stories.ts
 * @description Storybook stories of EmptyStateComponent: colors, sizes,
 * appearances, actions, search without results and accessibility.
 */

import type { Meta, StoryObj } from '@storybook/angular-vite';
import { moduleMetadata } from '@storybook/angular-vite';
import {
  LucideCalendarX,
  LucideFolderOpen,
  LucideInbox,
  LucidePlus,
  LucideSearchX,
} from '@lucide/angular';
import { ButtonComponent } from '../button/button';
import { EmptyStateComponent } from './empty-state';
import type { EmptyStateVariant } from './empty-state';

const variants: EmptyStateVariant[] = [
  'primary',
  'secondary',
  'tertiary',
  'success',
  'warning',
  'error',
  'info',
  'neutral',
];

const meta: Meta<EmptyStateComponent> = {
  title: 'Components/EmptyState',
  component: EmptyStateComponent,
  decorators: [moduleMetadata({ imports: [ButtonComponent] })],
  argTypes: {
    variant: { control: 'select', options: variants },
    size: { control: 'select', options: ['sm', 'md', 'lg'] },
    appearance: { control: 'select', options: ['plain', 'dashed'] },
    title: { control: 'text' },
    description: { control: 'text' },
    headingLevel: { control: 'number' },
  },
  args: {
    icon: LucideInbox.icon,
    title: 'No messages yet',
    description:
      'Messages from your teachers and classmates show up here. Start a conversation to ask a question.',
    variant: 'primary',
    size: 'md',
    appearance: 'plain',
    headingLevel: 3,
  },
  render: (args) => ({
    props: { ...args, plus: LucidePlus.icon },
    template: `
      <ohmyui-empty-state
        [icon]="icon" [title]="title" [description]="description"
        [variant]="variant" [size]="size" [appearance]="appearance"
        [headingLevel]="headingLevel"
      >
        <span ohmyuiEmptyStateActions style="display: flex">
          <ohmyui-button label="New message" [icon]="plus" />
        </span>
      </ohmyui-empty-state>
    `,
  }),
};
export default meta;
type Story = StoryObj<EmptyStateComponent>;

/* Playground */
export const Playground: Story = {};

/* Appearances */
export const Dashed: Story = {
  name: 'Appearances / Dashed',
  parameters: {
    docs: {
      description: {
        story:
          '`dashed` draws the area with a dashed border on a light background, as an empty place to fill, such as a folder without files.',
      },
    },
  },
  args: {
    appearance: 'dashed',
    variant: 'neutral',
    icon: LucideFolderOpen.icon,
    title: 'This folder is empty',
    description: 'Drop files here or upload them from your computer.',
  },
};

/* Variants */
export const Variants: Story = {
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story: 'The color fills the icon tile with its gradient.',
      },
    },
  },
  render: () => ({
    props: { variants, icon: LucideInbox.icon },
    template: `
      <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 16px">
        @for (variant of variants; track variant) {
          <ohmyui-empty-state size="sm" appearance="dashed" [variant]="variant" [icon]="icon" [title]="variant" description="Nothing to show." />
        }
      </div>
    `,
  }),
};

/* Sizes */
export const Sizes: Story = {
  parameters: { controls: { disable: true } },
  render: () => ({
    props: { sizes: ['sm', 'md', 'lg'], icon: LucideCalendarX.icon },
    template: `
      <div style="display: grid; gap: 16px">
        @for (size of sizes; track size) {
          <ohmyui-empty-state appearance="dashed" variant="tertiary" [size]="size" [icon]="icon" [title]="'No events, ' + size" description="There are no lessons this week." />
        }
      </div>
    `,
  }),
};

/* Content */
export const Search: Story = {
  name: 'Content / Search without results',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Projected content goes under the description, and the elements with `ohmyuiEmptyStateActions` go in the row of the actions.',
      },
    },
  },
  render: () => ({
    props: { icon: LucideSearchX.icon },
    template: `
      <ohmyui-empty-state variant="neutral" [icon]="icon" title="No results for &quot;algoritmi&quot;" description="Check the spelling or try fewer words.">
        <p style="margin: 0; color: var(--ohmyui-color-text-subtle); font-size: 13px">Searched in: courses, lessons and exams.</p>
        <span ohmyuiEmptyStateActions style="display: flex"><ohmyui-button variant="ghost" label="Clear the filters" /></span>
        <span ohmyuiEmptyStateActions style="display: flex"><ohmyui-button label="Search everywhere" /></span>
      </ohmyui-empty-state>
    `,
  }),
};

/* Accessibility */
export const Accessibility: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'The title is a heading of level `headingLevel` (3 by default): set the level that fits the page. The icon is decorative and hidden from screen readers. When the empty state appears after a search, the page should also announce the number of results, for example with a status region.',
      },
    },
  },
};
