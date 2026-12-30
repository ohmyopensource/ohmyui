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
 * @file divider.stories.ts
 * @description Storybook stories of DividerComponent: the colors, the line
 * styles, the thicknesses and the spacing, the label positions, the vertical
 * divider in a row and between two blocks, and the accessibility notes.
 */

import type { Meta, StoryObj } from '@storybook/angular-vite';
import { DividerComponent } from './divider';

const meta: Meta<DividerComponent> = {
  title: 'Components/Divider',
  component: DividerComponent,
  argTypes: {
    orientation: { control: 'select', options: ['horizontal', 'vertical'] },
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
    appearance: { control: 'select', options: ['solid', 'dashed', 'dotted'] },
    size: { control: 'select', options: ['xs', 'sm', 'md', 'lg'] },
    spacing: { control: 'select', options: ['none', 'sm', 'md', 'lg'] },
    label: { control: 'text' },
    labelPosition: {
      control: 'select',
      options: ['start', 'center', 'end'],
    },
    decorative: { control: 'boolean' },
  },
  args: {
    orientation: 'horizontal',
    variant: 'neutral',
    appearance: 'solid',
    size: 'xs',
    spacing: 'md',
    label: '',
    labelPosition: 'center',
    decorative: false,
  },
  render: (args) => ({
    props: args,
    template: `
      <div style="max-width: 420px">
        <p style="margin: 0">Account settings and preferences.</p>
        <ohmyui-divider
          [orientation]="orientation" [variant]="variant"
          [appearance]="appearance" [size]="size" [spacing]="spacing"
          [label]="label" [labelPosition]="labelPosition"
          [decorative]="decorative"
        />
        <p style="margin: 0">Billing details and invoices.</p>
      </div>
    `,
  }),
};
export default meta;
type Story = StoryObj<DividerComponent>;

/* Playground */
export const Playground: Story = {};

/* Variants */
export const Variants: Story = {
  render: () => ({
    template: `
      <div style="max-width: 420px">
        <ohmyui-divider variant="primary" label="Primary" />
        <ohmyui-divider variant="secondary" label="Secondary" />
        <ohmyui-divider variant="tertiary" label="Tertiary" />
        <ohmyui-divider variant="success" label="Success" />
        <ohmyui-divider variant="warning" label="Warning" />
        <ohmyui-divider variant="error" label="Error" />
        <ohmyui-divider variant="info" label="Info" />
        <ohmyui-divider variant="neutral" label="Neutral" />
      </div>
    `,
  }),
};

/* Appearances */
export const Appearances: Story = {
  render: () => ({
    template: `
      <div style="max-width: 420px">
        <ohmyui-divider appearance="solid" size="sm" label="Solid" />
        <ohmyui-divider appearance="dashed" size="sm" label="Dashed" />
        <ohmyui-divider appearance="dotted" size="sm" label="Dotted" />
      </div>
    `,
  }),
};

/* Sizes */
export const Sizes: Story = {
  render: () => ({
    template: `
      <div style="max-width: 420px">
        <ohmyui-divider variant="primary" size="xs" label="xs, 1px" />
        <ohmyui-divider variant="primary" size="sm" label="sm, 2px" />
        <ohmyui-divider variant="primary" size="md" label="md, 4px" />
        <ohmyui-divider variant="primary" size="lg" label="lg, 8px" />
      </div>
    `,
  }),
};

/* Spacings */
export const Spacings: Story = {
  render: () => ({
    template: `
      <div style="max-width: 420px">
        <p style="margin: 0">No spacing</p>
        <ohmyui-divider spacing="none" />
        <p style="margin: 0">Small spacing</p>
        <ohmyui-divider spacing="sm" />
        <p style="margin: 0">Medium spacing</p>
        <ohmyui-divider spacing="md" />
        <p style="margin: 0">Large spacing</p>
        <ohmyui-divider spacing="lg" />
        <p style="margin: 0">End of the list</p>
      </div>
    `,
  }),
};

/* Label positions */
export const LabelPositions: Story = {
  name: 'Label positions',
  render: () => ({
    template: `
      <div style="max-width: 420px">
        <ohmyui-divider label="Start" labelPosition="start" />
        <ohmyui-divider label="Center" labelPosition="center" />
        <ohmyui-divider label="End" labelPosition="end" />
      </div>
    `,
  }),
};

/* Orientations */
export const Vertical: Story = {
  name: 'Orientations / Vertical',
  render: () => ({
    template: `
      <div style="display: flex; align-items: center">
        <span>Docs</span>
        <ohmyui-divider orientation="vertical" spacing="sm" />
        <span>Components</span>
        <ohmyui-divider orientation="vertical" spacing="sm" />
        <span>Releases</span>
      </div>
    `,
  }),
};
export const VerticalLabel: Story = {
  name: 'Orientations / Vertical with a label',
  render: () => ({
    template: `
      <div style="display: flex; max-width: 520px; min-height: 160px">
        <p style="flex: 1; margin: 0">Sign in with your email address and password.</p>
        <ohmyui-divider orientation="vertical" label="or" />
        <p style="flex: 1; margin: 0">Sign in with your OhMyOpenSource! account.</p>
      </div>
    `,
  }),
};

/* Accessibility */
export const Accessibility: Story = {
  name: 'Accessibility / Separator and decorative line',
  render: () => ({
    template: `
      <div style="max-width: 420px">
        <p style="margin: 0">Profile</p>
        <ohmyui-divider label="Security" />
        <p style="margin: 0">Password and two-factor authentication.</p>
        <ohmyui-divider [decorative]="true" />
        <p style="margin: 0">Last change: two days ago.</p>
      </div>
    `,
  }),
  parameters: {
    docs: {
      description: {
        story:
          'A divider is a separator (`role="separator"`): screen readers announce it between the two blocks, with the label as its name, and vertical dividers carry `aria-orientation="vertical"`. The visible label is hidden from them, so it is not read twice. A line that only decorates a layout is `decorative`: it is hidden from screen readers with `aria-hidden="true"`.',
      },
    },
  },
};
