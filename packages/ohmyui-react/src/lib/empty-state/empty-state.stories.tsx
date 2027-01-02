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
 * @file empty-state.stories.tsx
 * @description Storybook stories of EmptyState: the dashed area, colors,
 * sizes, a search without results and accessibility.
 */

import type { Meta, StoryObj } from '@storybook/react-vite';
import { CalendarX, FolderOpen, Inbox, Plus, SearchX } from 'lucide-react';
import { OhmyuiButton } from '../button/button.js';
import { OhmyuiText } from '../text/text.js';
import {
  OhmyuiEmptyState,
  type OhmyuiEmptyStateSize,
  type OhmyuiEmptyStateVariant,
} from './empty-state.js';

const variants: OhmyuiEmptyStateVariant[] = [
  'primary',
  'secondary',
  'tertiary',
  'success',
  'warning',
  'error',
  'info',
  'neutral',
];
const sizes: OhmyuiEmptyStateSize[] = ['sm', 'md', 'lg'];

const meta: Meta<typeof OhmyuiEmptyState> = {
  title: 'Components/EmptyState',
  component: OhmyuiEmptyState,
  argTypes: {
    icon: { control: false },
    actions: { control: false },
    children: { control: false },
    variant: { control: 'select', options: variants },
    size: { control: 'select', options: sizes },
    appearance: { control: 'select', options: ['plain', 'dashed'] },
    title: { control: 'text' },
    description: { control: 'text' },
    headingLevel: { control: 'number' },
  },
  args: {
    icon: <Inbox />,
    title: 'No messages yet',
    description:
      'Messages from your teachers and classmates show up here. Start a conversation to ask a question.',
    actions: <OhmyuiButton label="New message" icon={<Plus />} />,
    variant: 'primary',
    size: 'md',
    appearance: 'plain',
    headingLevel: 3,
  },
};
export default meta;
type Story = StoryObj<typeof meta>;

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
    icon: <FolderOpen />,
    title: 'This folder is empty',
    description: 'Drop files here or upload them from your computer.',
    actions: <OhmyuiButton label="Upload files" />,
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
  render: () => (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
        gap: 16,
      }}
    >
      {variants.map((variant) => (
        <OhmyuiEmptyState
          key={variant}
          size="sm"
          appearance="dashed"
          variant={variant}
          title={variant}
          description="Nothing to show."
        />
      ))}
    </div>
  ),
};

/* Sizes */
export const Sizes: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={{ display: 'grid', gap: 16 }}>
      {sizes.map((size) => (
        <OhmyuiEmptyState
          key={size}
          appearance="dashed"
          variant="tertiary"
          size={size}
          icon={<CalendarX />}
          title={`No events, ${size}`}
          description="There are no lessons this week."
        />
      ))}
    </div>
  ),
};

/* Content */
export const Search: Story = {
  name: 'Content / Search without results',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'The content of the component goes under the description, and `actions` in a row at the end.',
      },
    },
  },
  render: () => (
    <OhmyuiEmptyState
      variant="neutral"
      icon={<SearchX />}
      title={'No results for "algoritmi"'}
      description="Check the spelling or try fewer words."
      actions={
        <>
          <OhmyuiButton variant="ghost" label="Clear the filters" />
          <OhmyuiButton label="Search everywhere" />
        </>
      }
    >
      <OhmyuiText as="small" color="muted">
        Searched in: courses, lessons and exams.
      </OhmyuiText>
    </OhmyuiEmptyState>
  ),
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
