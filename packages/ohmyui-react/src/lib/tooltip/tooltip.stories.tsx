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
 * @file tooltip.stories.tsx
 * @description Storybook stories of Tooltip: a tooltip on a button, the
 * sides, the colors, an icon button with its own name, a long text, and the
 * accessibility notes.
 */

import type { CSSProperties } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Copy } from 'lucide-react';
import { Button } from '../button/button.js';
import { Tooltip, type TooltipSide, type TooltipVariant } from './tooltip.js';

const sides: TooltipSide[] = ['top', 'bottom', 'left', 'right'];
const variants: TooltipVariant[] = [
  'primary',
  'secondary',
  'tertiary',
  'success',
  'warning',
  'error',
  'info',
  'neutral',
];

/** Row of buttons with room for the tooltips around it. */
const row: CSSProperties = {
  display: 'flex',
  flexWrap: 'wrap',
  justifyContent: 'center',
  gap: 16,
  padding: '80px 16px',
};

const meta: Meta<typeof Tooltip> = {
  title: 'Components/Tooltip',
  component: Tooltip,
  argTypes: {
    text: { control: 'text' },
    side: { control: 'select', options: sides },
    variant: { control: 'select', options: variants },
    disabled: { control: 'boolean' },
    showDelay: { control: { type: 'number', min: 0 } },
    hideDelay: { control: { type: 'number', min: 0 } },
    children: { control: false },
  },
  args: {
    text: 'Publish the release on npm',
    side: 'top',
    variant: 'neutral',
    disabled: false,
    showDelay: 300,
    hideDelay: 100,
    children: <Button label="Publish" />,
  },
  render: (args) => (
    <div style={row}>
      <Tooltip {...args} />
    </div>
  ),
};
export default meta;
type Story = StoryObj<typeof meta>;

/* Playground */
export const Playground: Story = {};

/* Sides */
export const Sides: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={row}>
      {sides.map((side) => (
        <Tooltip key={side} text={`Opens on the ${side}`} side={side}>
          <Button label={side} variant="outline" />
        </Tooltip>
      ))}
    </div>
  ),
};

/* Variants */
export const Variants: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={row}>
      {variants.map((variant) => (
        <Tooltip key={variant} text={`Color ${variant}`} variant={variant}>
          <Button label={variant} variant="outline" />
        </Tooltip>
      ))}
    </div>
  ),
};

/* Content */
export const IconButton: Story = {
  name: 'Content / Icon button',
  args: {
    text: 'Copy the link to the clipboard',
    children: <Button icon={<Copy />} iconOnly ariaLabel="Copy the link" />,
  },
};
export const LongText: Story = {
  name: 'Content / Long text',
  args: {
    text: 'The release is built, tested and published on npm by the CI, then tagged on the main branch.',
  },
};

/* Accessibility */
export const Accessibility: Story = {
  name: 'Accessibility / Description',
  parameters: {
    docs: {
      description: {
        story:
          'The tooltip is a `role="tooltip"` element, and the control inside it, such as the native button of Button, points to it with `aria-describedby`, so screen readers read the text as its description; an icon button still needs its own name in `ariaLabel`. The tooltip shows when a mouse rests on the element (after `showDelay`) or when the element gets the keyboard focus. It stays while the mouse moves onto it or the focus stays on the element, and it hides with Escape without moving the mouse or the focus (WCAG 1.4.13). It does not open on touch, because a tap activates the element. It opens in the top layer of the page and moves to the opposite side when there is no room.',
      },
    },
  },
};
