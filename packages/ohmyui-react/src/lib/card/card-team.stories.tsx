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
 * @file card-team.stories.tsx
 * @description Storybook stories of CardTeam: a member with and without
 * description, more content and a team grid.
 */

import type { Meta, StoryObj } from '@storybook/react-vite';
import { OhmyuiBadge } from '../badge/badge.js';
import { OhmyuiCardTeam } from './card-team.js';

const meta: Meta<typeof OhmyuiCardTeam> = {
  title: 'Components/CardTeam',
  component: OhmyuiCardTeam,
  argTypes: {
    padding: { control: 'select', options: ['none', 'sm', 'md', 'lg'] },
    shadow: { control: 'select', options: ['none', 'sm', 'md', 'lg'] },
    member: { control: 'object' },
    description: { control: 'text' },
    bordered: { control: 'boolean' },
    hoverable: { control: 'boolean' },
    stretchHeight: { control: 'boolean' },
    children: { control: false },
  },
  args: {
    member: { name: 'Grace Hopper', role: 'Product designer' },
    description: 'Designs the components and keeps the tokens consistent.',
  },
  render: (args) => (
    <div style={{ maxWidth: 320 }}>
      <OhmyuiCardTeam {...args} />
    </div>
  ),
};
export default meta;
type Story = StoryObj<typeof meta>;

/* Playground */
export const Playground: Story = {};

/* Content */
export const WithoutDescription: Story = {
  name: 'Content / Without description',
  args: { description: '' },
};
export const ProjectedContent: Story = {
  name: 'Content / Projected content',
  args: {
    children: (
      <div style={{ display: 'flex', gap: 6 }}>
        <OhmyuiBadge label="Design" variant="secondary" size="sm" />
        <OhmyuiBadge label="Tokens" variant="info" size="sm" />
      </div>
    ),
  },
};

/* Layout */
export const TeamGrid: Story = {
  name: 'Layout / Team grid',
  render: () => (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(3, 220px)',
        gap: 16,
      }}
    >
      <OhmyuiCardTeam
        member={{ name: 'Ada Lovelace', role: 'Lead engineer' }}
        description="Builds the Angular components."
        stretchHeight
      />
      <OhmyuiCardTeam
        member={{ name: 'Grace Hopper', role: 'Product designer' }}
        description="Designs the components and keeps the tokens consistent across platforms."
        stretchHeight
      />
      <OhmyuiCardTeam
        member={{ name: 'Alan Turing', role: 'Research' }}
        stretchHeight
      />
    </div>
  ),
};
