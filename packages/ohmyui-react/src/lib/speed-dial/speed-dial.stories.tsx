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
 * @file speed-dial.stories.tsx
 * @description Storybook stories of SpeedDial: the four directions, labels on
 * hover, colors, sizes, a corner of the viewport, a right-to-left page and
 * accessibility.
 */

import type { CSSProperties } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { action } from 'storybook/actions';
import {
  CalendarPlus,
  FilePlus,
  ImagePlus,
  MessageSquarePlus,
} from 'lucide-react';
import type { OhmyuiFabSize, OhmyuiFabVariant } from '../fab/fab.js';
import {
  OhmyuiSpeedDial,
  type OhmyuiSpeedDialAction,
  type OhmyuiSpeedDialDirection,
} from './speed-dial.js';

const variants: OhmyuiFabVariant[] = [
  'primary',
  'secondary',
  'tertiary',
  'success',
  'warning',
  'error',
  'info',
  'neutral',
];
const sizes: OhmyuiFabSize[] = ['sm', 'md', 'lg'];
const directions: OhmyuiSpeedDialDirection[] = ['up', 'down', 'start', 'end'];

const actions: OhmyuiSpeedDialAction[] = [
  { id: 'message', label: 'Message', icon: <MessageSquarePlus /> },
  { id: 'event', label: 'Event', icon: <CalendarPlus /> },
  { id: 'file', label: 'File', icon: <FilePlus /> },
  { id: 'photo', label: 'Photo', icon: <ImagePlus />, disabled: true },
];
const enabled = actions.slice(0, 3);

/** Room around a speed dial that opens inside the story. */
const stage: CSSProperties = {
  display: 'flex',
  alignItems: 'flex-end',
  justifyContent: 'flex-end',
  minHeight: 300,
  padding: 16,
};

/** Place of the button for each direction, with room for its actions. */
const places: Record<OhmyuiSpeedDialDirection, CSSProperties> = {
  up: { alignItems: 'flex-end', justifyContent: 'center', height: 260 },
  down: { alignItems: 'flex-start', justifyContent: 'center', height: 260 },
  start: { alignItems: 'center', justifyContent: 'flex-end', height: 140 },
  end: { alignItems: 'center', justifyContent: 'flex-start', height: 140 },
};

const meta: Meta<typeof OhmyuiSpeedDial> = {
  title: 'Components/SpeedDial',
  component: OhmyuiSpeedDial,
  argTypes: {
    actions: { control: false },
    icon: { control: false },
    openIcon: { control: false },
    expanded: { control: false },
    defaultExpanded: { control: false },
    direction: { control: 'select', options: directions },
    variant: { control: 'select', options: variants },
    size: { control: 'select', options: sizes },
    placement: {
      control: 'select',
      options: ['inline', 'bottom-end', 'bottom-start', 'top-end', 'top-start'],
    },
    labelSide: { control: 'select', options: ['auto', 'start', 'end'] },
    showLabels: { control: 'boolean' },
    disabled: { control: 'boolean' },
    label: { control: 'text' },
  },
  args: {
    actions,
    direction: 'up',
    variant: 'primary',
    size: 'md',
    placement: 'inline',
    labelSide: 'auto',
    showLabels: true,
    disabled: false,
    label: '',
    onExpandedChange: action('onExpandedChange'),
    onSelected: ({ id }) => action('onSelected')(id),
  },
  render: (args) => (
    <div style={stage}>
      <OhmyuiSpeedDial {...args} />
    </div>
  ),
};
export default meta;
type Story = StoryObj<typeof meta>;

/* Playground */
export const Playground: Story = {};
export const Open: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'The actions open one after the other from the button, with their labels beside them; "Photo" is disabled.',
      },
    },
  },
  args: { defaultExpanded: true },
};

/* Directions */
export const Directions: Story = {
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'The actions open up, down, or toward the start or the end of the line. Up and down show the labels beside the actions; the other directions show them above an action on hover and focus.',
      },
    },
  },
  render: () => (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(2, minmax(260px, 1fr))',
        gap: 24,
      }}
    >
      {directions.map((direction) => (
        <div key={direction} style={{ display: 'flex', ...places[direction] }}>
          <OhmyuiSpeedDial
            label={`Create, ${direction}`}
            direction={direction}
            labelSide={direction === 'down' ? 'end' : 'auto'}
            actions={enabled}
            defaultExpanded
          />
        </div>
      ))}
    </div>
  ),
};

/* Variants */
export const Variants: Story = {
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'The color fills the button and draws the icons of the actions and the focus ring.',
      },
    },
  },
  render: () => (
    <div
      style={{ display: 'flex', flexWrap: 'wrap', gap: 24, paddingTop: 130 }}
    >
      {variants.map((variant) => (
        <OhmyuiSpeedDial
          key={variant}
          label={`Create, ${variant}`}
          variant={variant}
          actions={actions.slice(0, 2)}
          showLabels={false}
          defaultExpanded
        />
      ))}
    </div>
  ),
};

/* Sizes */
export const Sizes: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div
      style={{
        display: 'flex',
        alignItems: 'flex-end',
        gap: 140,
        padding: '200px 16px 16px 120px',
      }}
    >
      {sizes.map((size) => (
        <OhmyuiSpeedDial
          key={size}
          label={`Create, ${size}`}
          size={size}
          actions={enabled}
          defaultExpanded
        />
      ))}
    </div>
  ),
};

/* Content */
export const Corner: Story = {
  name: 'Content / Corner of the viewport',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        story:
          'With `placement` the speed dial is fixed to a corner of the viewport. With the default `labelSide` the labels go toward the middle of the viewport: here, on the left of the actions.',
      },
    },
  },
  args: { placement: 'bottom-end' },
};
export const RightToLeft: Story = {
  name: 'Content / Right to left',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'In a right-to-left page `start` and `end` follow the reading direction: the labels of `labelSide="end"` go on the left, and a speed dial that opens toward the start opens to the right, where the arrow keys swap.',
      },
    },
  },
  render: () => (
    <div dir="rtl" style={{ ...stage, justifyContent: 'space-between' }}>
      <OhmyuiSpeedDial
        label="Create, up"
        labelSide="end"
        actions={enabled}
        defaultExpanded
      />
      <OhmyuiSpeedDial
        label="Create, start"
        direction="start"
        variant="secondary"
        actions={enabled}
      />
    </div>
  ),
};

/* Accessibility */
export const Accessibility: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'It follows the WAI-ARIA menu button pattern. The button is named "Actions" (or `label`) and has `aria-haspopup="menu"`, `aria-expanded` and `aria-controls`; the actions are the items of a menu, named by their labels, and stay out of the Tab order. Enter, Space or the arrow key that points away from the button open the menu on the first action; the arrow keys move along the actions, skipping the disabled ones, and the opposite arrow goes back to the button; Home and End go to the first and the last. Escape and the chosen action close the menu and give the focus back to the button.',
      },
    },
  },
};
