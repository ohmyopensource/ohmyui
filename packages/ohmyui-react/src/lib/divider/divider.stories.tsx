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
 * @file divider.stories.tsx
 * @description Storybook stories of Divider: the colors, the line styles, the
 * thicknesses and the spacing, the label positions, the vertical divider in a
 * row and between two blocks, and the accessibility notes.
 */

import type { ReactNode } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import {
  Divider,
  type DividerAppearance,
  type DividerLabelPosition,
  type DividerSize,
  type DividerSpacing,
  type DividerVariant,
} from './divider.js';

const variants: DividerVariant[] = [
  'primary',
  'secondary',
  'tertiary',
  'success',
  'warning',
  'error',
  'info',
  'neutral',
];
const appearances: DividerAppearance[] = ['solid', 'dashed', 'dotted'];
const sizes: Record<DividerSize, string> = {
  xs: '1px',
  sm: '2px',
  md: '4px',
  lg: '8px',
};
const spacings: DividerSpacing[] = ['none', 'sm', 'md', 'lg'];
const positions: DividerLabelPosition[] = ['start', 'center', 'end'];

/** Column of a readable width. */
function Column({ children }: { children: ReactNode }) {
  return <div style={{ maxWidth: 420 }}>{children}</div>;
}

/** Paragraph without margins, so that only the divider sets the space. */
function Line({ children }: { children: ReactNode }) {
  return <p style={{ margin: 0 }}>{children}</p>;
}

const meta: Meta<typeof Divider> = {
  title: 'Components/Divider',
  component: Divider,
  argTypes: {
    orientation: { control: 'select', options: ['horizontal', 'vertical'] },
    variant: { control: 'select', options: variants },
    appearance: { control: 'select', options: appearances },
    size: { control: 'select', options: Object.keys(sizes) },
    spacing: { control: 'select', options: spacings },
    label: { control: 'text' },
    labelPosition: { control: 'select', options: positions },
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
  render: (args) => (
    <Column>
      <Line>Account settings and preferences.</Line>
      <Divider {...args} />
      <Line>Billing details and invoices.</Line>
    </Column>
  ),
};
export default meta;
type Story = StoryObj<typeof meta>;

/* Playground */
export const Playground: Story = {};

/* Variants */
export const Variants: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <Column>
      {variants.map((variant) => (
        <Divider key={variant} variant={variant} label={variant} />
      ))}
    </Column>
  ),
};

/* Appearances */
export const Appearances: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <Column>
      {appearances.map((appearance) => (
        <Divider
          key={appearance}
          appearance={appearance}
          size="sm"
          label={appearance}
        />
      ))}
    </Column>
  ),
};

/* Sizes */
export const Sizes: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <Column>
      {(Object.keys(sizes) as DividerSize[]).map((size) => (
        <Divider
          key={size}
          variant="primary"
          size={size}
          label={`${size}, ${sizes[size]}`}
        />
      ))}
    </Column>
  ),
};

/* Spacings */
export const Spacings: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <Column>
      {spacings.map((spacing) => (
        <div key={spacing}>
          <Line>{`Spacing: ${spacing}`}</Line>
          <Divider spacing={spacing} />
        </div>
      ))}
      <Line>End of the list</Line>
    </Column>
  ),
};

/* Label positions */
export const LabelPositions: Story = {
  name: 'Label positions',
  parameters: { controls: { disable: true } },
  render: () => (
    <Column>
      {positions.map((position) => (
        <Divider key={position} label={position} labelPosition={position} />
      ))}
    </Column>
  ),
};

/* Orientations */
export const Vertical: Story = {
  name: 'Orientations / Vertical',
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={{ display: 'flex', alignItems: 'center' }}>
      <span>Docs</span>
      <Divider orientation="vertical" spacing="sm" />
      <span>Components</span>
      <Divider orientation="vertical" spacing="sm" />
      <span>Releases</span>
    </div>
  ),
};
export const VerticalLabel: Story = {
  name: 'Orientations / Vertical with a label',
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={{ display: 'flex', maxWidth: 520, minHeight: 160 }}>
      <p style={{ flex: 1, margin: 0 }}>
        Sign in with your email address and password.
      </p>
      <Divider orientation="vertical" label="or" />
      <p style={{ flex: 1, margin: 0 }}>
        Sign in with your OhMyOpenSource! account.
      </p>
    </div>
  ),
};

/* Accessibility */
export const Accessibility: Story = {
  name: 'Accessibility / Separator and decorative line',
  render: () => (
    <Column>
      <Line>Profile</Line>
      <Divider label="Security" />
      <Line>Password and two-factor authentication.</Line>
      <Divider decorative />
      <Line>Last change: two days ago.</Line>
    </Column>
  ),
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'A divider is a separator (`role="separator"`): screen readers announce it between the two blocks, with the label as its name, and vertical dividers carry `aria-orientation="vertical"`. The visible label is hidden from them, so it is not read twice. A line that only decorates a layout is `decorative`: it is hidden from screen readers with `aria-hidden="true"`.',
      },
    },
  },
};
