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
import { OhmyuiButton } from '../button/button.js';
import {
  OhmyuiTooltip,
  type OhmyuiTooltipSide,
  type OhmyuiTooltipVariant,
} from './tooltip.js';

const sides: OhmyuiTooltipSide[] = ['top', 'bottom', 'left', 'right'];
const variants: OhmyuiTooltipVariant[] = [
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

const meta: Meta<typeof OhmyuiTooltip> = {
  title: 'Components/Tooltip',
  component: OhmyuiTooltip,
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
    children: <OhmyuiButton label="Publish" />,
  },
  render: (args) => (
    <div style={row}>
      <OhmyuiTooltip {...args} />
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
        <OhmyuiTooltip key={side} text={`Opens on the ${side}`} side={side}>
          <OhmyuiButton label={side} variant="outline" />
        </OhmyuiTooltip>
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
        <OhmyuiTooltip
          key={variant}
          text={`Color ${variant}`}
          variant={variant}
        >
          <OhmyuiButton label={variant} variant="outline" />
        </OhmyuiTooltip>
      ))}
    </div>
  ),
};

/* Content */
export const IconButton: Story = {
  name: 'Content / Icon button',
  args: {
    text: 'Copy the link to the clipboard',
    children: (
      <OhmyuiButton icon={<Copy />} iconOnly ariaLabel="Copy the link" />
    ),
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
