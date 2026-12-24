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
 * @file fab.stories.tsx
 * @description Storybook stories of Fab: colors, sizes, the extended button,
 * the corners of the viewport and accessibility.
 */

import type { CSSProperties } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { action } from 'storybook/actions';
import { MessageSquarePlus, Pencil, Upload } from 'lucide-react';
import { Text } from '../text/text.js';
import {
  Fab,
  type FabPlacement,
  type FabSize,
  type FabVariant,
} from './fab.js';

const variants: FabVariant[] = [
  'primary',
  'secondary',
  'tertiary',
  'success',
  'warning',
  'error',
  'info',
  'neutral',
];
const sizes: FabSize[] = ['sm', 'md', 'lg'];
const placements: FabPlacement[] = [
  'inline',
  'bottom-end',
  'bottom-start',
  'top-end',
  'top-start',
];

/** Row of buttons with room for their shadows. */
const row: CSSProperties = {
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  gap: 20,
  padding: 8,
};

const meta: Meta<typeof Fab> = {
  title: 'Components/FloatingActionButton',
  component: Fab,
  argTypes: {
    icon: { control: false },
    label: { control: 'text' },
    extended: { control: 'boolean' },
    variant: { control: 'select', options: variants },
    size: { control: 'select', options: sizes },
    placement: { control: 'select', options: placements },
    disabled: { control: 'boolean' },
  },
  args: {
    icon: <Pencil />,
    label: 'New message',
    extended: false,
    variant: 'primary',
    size: 'md',
    placement: 'inline',
    disabled: false,
    onClicked: action('onClicked'),
  },
};
export default meta;
type Story = StoryObj<typeof meta>;

/* Playground */
export const Playground: Story = {};

/* Variants */
export const Variants: Story = {
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'The colors fill the button with the gradient of the color and tint its shadow; `neutral` is a white button with a border.',
      },
    },
  },
  render: () => (
    <div style={row}>
      {variants.map((variant) => (
        <Fab key={variant} variant={variant} label={`Add, ${variant}`} />
      ))}
    </div>
  ),
};

/* Sizes */
export const Sizes: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={row}>
      {[false, true].flatMap((extended) =>
        sizes.map((size) => (
          <Fab
            key={`${size} ${extended}`}
            size={size}
            icon={<Upload />}
            label={`Upload, ${size}`}
            extended={extended}
          />
        )),
      )}
    </div>
  ),
};

/* Content */
export const Extended: Story = {
  name: 'Content / Extended',
  parameters: {
    docs: {
      description: {
        story:
          'With `extended` the label shows beside the icon. Use it when the icon alone does not make the action clear.',
      },
    },
  },
  args: {
    extended: true,
    label: 'New conversation',
    icon: <MessageSquarePlus />,
  },
};
export const Placements: Story = {
  name: 'Content / Corners of the viewport',
  parameters: {
    controls: { disable: true },
    layout: 'fullscreen',
    docs: {
      description: {
        story:
          '`placement` fixes the button to a corner of the viewport, above the content, 24 pixels from the edges (`--ohmyui-fab-offset`) plus the safe areas of the screen. `start` and `end` follow the reading direction.',
      },
    },
  },
  render: () => (
    <div style={{ height: 320, padding: '104px 24px' }}>
      <Text as="p" color="muted">
        The four buttons are fixed to the corners of the viewport.
      </Text>
      <Fab placement="top-start" variant="secondary" label="Top start" />
      <Fab placement="top-end" variant="tertiary" label="Top end" />
      <Fab placement="bottom-start" variant="neutral" label="Bottom start" />
      <Fab placement="bottom-end" label="New item" extended />
    </div>
  ),
};

/* Accessibility */
export const Accessibility: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'The button is a native `button`. Its label is always its accessible name: on a round button it is hidden on screen but still read, so set a `label` that names the action ("New message"), not the icon. `ariaExpanded`, `ariaControls` and `ariaHaspopup` describe a menu or a dialog that the button opens, as SpeedDial does.',
      },
    },
  },
};
