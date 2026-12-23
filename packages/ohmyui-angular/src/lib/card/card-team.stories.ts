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
 * @file card-team.stories.ts
 * @description Storybook stories of CardTeamComponent: a member with and
 * without description, projected content and a team grid.
 */

import {
  moduleMetadata,
  type Meta,
  type StoryObj,
} from '@storybook/angular-vite';
import { CardTeamComponent } from './card-team';
import { BadgeComponent } from '../badge/badge';

const meta: Meta<CardTeamComponent> = {
  title: 'Components/CardTeam',
  component: CardTeamComponent,
  decorators: [moduleMetadata({ imports: [BadgeComponent] })],
  argTypes: {
    padding: { control: 'select', options: ['none', 'sm', 'md', 'lg'] },
    shadow: { control: 'select', options: ['none', 'sm', 'md', 'lg'] },
    member: { control: 'object' },
    description: { control: 'text' },
    bordered: { control: 'boolean' },
    hoverable: { control: 'boolean' },
    stretchHeight: { control: 'boolean' },
  },
  args: {
    member: { name: 'Grace Hopper', role: 'Product designer' },
    description: 'Designs the components and keeps the tokens consistent.',
    padding: 'md',
    shadow: 'md',
    bordered: true,
    hoverable: false,
    stretchHeight: false,
  },
  render: (args) => ({
    props: args,
    template: `
      <div style="max-width: 320px">
        <ohmyui-card-team
          [member]="member" [description]="description" [padding]="padding"
          [shadow]="shadow" [bordered]="bordered" [hoverable]="hoverable"
          [stretchHeight]="stretchHeight"
        ></ohmyui-card-team>
      </div>
    `,
  }),
};
export default meta;
type Story = StoryObj<CardTeamComponent>;

/* Playground */
export const Playground: Story = {};

/* Content */
export const WithoutDescription: Story = {
  name: 'Content / Without description',
  args: { description: '' },
};
export const ProjectedContent: Story = {
  name: 'Content / Projected content',
  render: (args) => ({
    props: args,
    template: `
      <div style="max-width: 320px">
        <ohmyui-card-team [member]="member" [description]="description">
          <div style="display: flex; gap: 6px">
            <ohmyui-badge label="Design" variant="secondary" size="sm" />
            <ohmyui-badge label="Tokens" variant="info" size="sm" />
          </div>
        </ohmyui-card-team>
      </div>
    `,
  }),
};

/* Layout */
export const TeamGrid: Story = {
  name: 'Layout / Team grid',
  render: () => ({
    props: {
      first: { name: 'Ada Lovelace', role: 'Lead engineer' },
      second: { name: 'Grace Hopper', role: 'Product designer' },
      third: { name: 'Alan Turing', role: 'Research' },
    },
    template: `
      <div style="display: grid; grid-template-columns: repeat(3, 220px); gap: 16px">
        <ohmyui-card-team [member]="first" description="Builds the Angular components." [stretchHeight]="true" />
        <ohmyui-card-team [member]="second" description="Designs the components and keeps the tokens consistent across platforms." [stretchHeight]="true" />
        <ohmyui-card-team [member]="third" [stretchHeight]="true" />
      </div>
    `,
  }),
};
