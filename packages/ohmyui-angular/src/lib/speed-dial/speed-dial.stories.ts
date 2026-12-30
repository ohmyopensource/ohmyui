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
 * @file speed-dial.stories.ts
 * @description Storybook stories of SpeedDialComponent: the four
 * directions, labels on hover, colors, sizes, a corner of the viewport, a
 * right-to-left page and accessibility.
 */

import type { Meta, StoryObj } from '@storybook/angular-vite';
import { useArgs } from 'storybook/preview-api';
import { fn } from 'storybook/test';
import {
  LucideCalendarPlus,
  LucideFilePlus,
  LucideImagePlus,
  LucideMessageSquarePlus,
} from '@lucide/angular';
import { SpeedDialComponent } from './speed-dial';
import type { SpeedDialAction } from './speed-dial';
import type { FabVariant } from '../fab/fab';

const actions: SpeedDialAction[] = [
  { id: 'message', label: 'Message', icon: LucideMessageSquarePlus.icon },
  { id: 'event', label: 'Event', icon: LucideCalendarPlus.icon },
  { id: 'file', label: 'File', icon: LucideFilePlus.icon },
  { id: 'photo', label: 'Photo', icon: LucideImagePlus.icon, disabled: true },
];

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

/** Room around a speed dial that opens inside the story. */
const stage =
  'display: flex; align-items: flex-end; justify-content: flex-end; min-height: 300px; padding: 16px';

const meta: Meta<SpeedDialComponent> = {
  title: 'Components/SpeedDial',
  component: SpeedDialComponent,
  argTypes: {
    direction: {
      control: 'select',
      options: ['up', 'down', 'start', 'end'],
    },
    variant: { control: 'select', options: variants },
    size: { control: 'select', options: ['sm', 'md', 'lg'] },
    placement: {
      control: 'select',
      options: ['inline', 'bottom-end', 'bottom-start', 'top-end', 'top-start'],
    },
    labelSide: { control: 'select', options: ['auto', 'start', 'end'] },
    showLabels: { control: 'boolean' },
    expanded: { control: 'boolean' },
    disabled: { control: 'boolean' },
    label: { control: 'text' },
    actions: { control: 'object' },
    selected: { action: 'selected' },
  },
  args: {
    actions,
    direction: 'up',
    variant: 'primary',
    size: 'md',
    placement: 'inline',
    labelSide: 'auto',
    showLabels: true,
    expanded: false,
    disabled: false,
    label: '',
    selected: fn(),
  },
  render: (args) => {
    // Keep the open state of the controls in step with the speed dial.
    const [, updateArgs] = useArgs();
    return {
      props: {
        ...args,
        stage,
        expandedChange: (expanded: boolean) => updateArgs({ expanded }),
      },
      template: `
        <div [style]="stage">
          <ohmyui-speed-dial
            [actions]="actions" [direction]="direction" [variant]="variant"
            [size]="size" [placement]="placement" [labelSide]="labelSide"
            [showLabels]="showLabels" [expanded]="expanded"
            [disabled]="disabled" [label]="label"
            (expandedChange)="expandedChange($event)"
            (selected)="selected($event)"
          />
        </div>
      `,
    };
  },
};
export default meta;
type Story = StoryObj<SpeedDialComponent>;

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
  args: { expanded: true },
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
  render: () => ({
    props: { actions: actions.slice(0, 3) },
    template: `
      <div style="display: grid; grid-template-columns: repeat(2, minmax(260px, 1fr)); gap: 24px">
        <div style="display: flex; align-items: flex-end; justify-content: center; height: 260px">
          <ohmyui-speed-dial label="Up" direction="up" [expanded]="true" [actions]="actions" />
        </div>
        <div style="display: flex; align-items: flex-start; justify-content: center; height: 260px">
          <ohmyui-speed-dial label="Down" direction="down" labelSide="end" [expanded]="true" [actions]="actions" />
        </div>
        <div style="display: flex; align-items: center; justify-content: flex-end; height: 140px">
          <ohmyui-speed-dial label="Start" direction="start" [expanded]="true" [actions]="actions" />
        </div>
        <div style="display: flex; align-items: center; justify-content: flex-start; height: 140px">
          <ohmyui-speed-dial label="End" direction="end" [expanded]="true" [actions]="actions" />
        </div>
      </div>
    `,
  }),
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
  render: () => ({
    props: { variants, actions: actions.slice(0, 2) },
    template: `
      <div style="display: flex; flex-wrap: wrap; gap: 24px; padding-top: 130px">
        @for (variant of variants; track variant) {
          <ohmyui-speed-dial [label]="'Create, ' + variant" [variant]="variant" [showLabels]="false" [expanded]="true" [actions]="actions" />
        }
      </div>
    `,
  }),
};

/* Sizes */
export const Sizes: Story = {
  parameters: { controls: { disable: true } },
  render: () => ({
    props: { sizes: ['sm', 'md', 'lg'], actions: actions.slice(0, 3) },
    template: `
      <div style="display: flex; align-items: flex-end; gap: 140px; padding: 200px 16px 16px 120px">
        @for (size of sizes; track size) {
          <ohmyui-speed-dial [label]="'Create, ' + size" [size]="size" [expanded]="true" [actions]="actions" />
        }
      </div>
    `,
  }),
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
  render: () => ({
    props: { actions: actions.slice(0, 3) },
    template: `
      <div dir="rtl" style="display: flex; align-items: flex-end; justify-content: space-between; min-height: 280px; padding: 16px">
        <ohmyui-speed-dial label="Up, right to left" labelSide="end" [expanded]="true" [actions]="actions" />
        <ohmyui-speed-dial label="Start, right to left" direction="start" variant="secondary" [actions]="actions" />
      </div>
    `,
  }),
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
