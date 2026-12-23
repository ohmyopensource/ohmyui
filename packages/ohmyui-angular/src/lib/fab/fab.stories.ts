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
 * @file fab.stories.ts
 * @description Storybook stories of FabComponent: colors, sizes, the
 * extended button, the corners of the viewport and accessibility.
 */

import type { Meta, StoryObj } from '@storybook/angular-vite';
import { fn } from 'storybook/test';
import {
  LucideMessageSquarePlus,
  LucidePencil,
  LucidePlus,
  LucideUpload,
} from '@lucide/angular';
import { FabComponent } from './fab';
import type { FabVariant } from './fab';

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

const meta: Meta<FabComponent> = {
  title: 'Components/FloatingActionButton',
  component: FabComponent,
  argTypes: {
    variant: { control: 'select', options: variants },
    size: { control: 'select', options: ['sm', 'md', 'lg'] },
    placement: {
      control: 'select',
      options: ['inline', 'bottom-end', 'bottom-start', 'top-end', 'top-start'],
    },
    label: { control: 'text' },
    extended: { control: 'boolean' },
    disabled: { control: 'boolean' },
    clicked: { action: 'clicked' },
  },
  args: {
    icon: LucidePencil.icon,
    label: 'New message',
    extended: false,
    variant: 'primary',
    size: 'md',
    placement: 'inline',
    disabled: false,
    clicked: fn(),
  },
  render: (args) => ({
    props: args,
    template: `
      <ohmyui-fab
        [icon]="icon" [label]="label" [extended]="extended"
        [variant]="variant" [size]="size" [placement]="placement"
        [disabled]="disabled" (clicked)="clicked($event)"
      />
    `,
  }),
};
export default meta;
type Story = StoryObj<FabComponent>;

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
  render: () => ({
    props: { variants, icon: LucidePlus.icon },
    template: `
      <div style="display: flex; flex-wrap: wrap; gap: 20px; padding: 8px">
        @for (variant of variants; track variant) {
          <ohmyui-fab [variant]="variant" [icon]="icon" [label]="'Add, ' + variant" />
        }
      </div>
    `,
  }),
};

/* Sizes */
export const Sizes: Story = {
  parameters: { controls: { disable: true } },
  render: () => ({
    props: { sizes: ['sm', 'md', 'lg'], icon: LucideUpload.icon },
    template: `
      <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 20px; padding: 8px">
        @for (size of sizes; track size) {
          <ohmyui-fab [size]="size" [icon]="icon" [label]="'Upload, ' + size" />
        }
        @for (size of sizes; track size) {
          <ohmyui-fab [size]="size" [icon]="icon" label="Upload" [extended]="true" />
        }
      </div>
    `,
  }),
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
    icon: LucideMessageSquarePlus.icon,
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
  render: () => ({
    props: { icon: LucidePlus.icon },
    template: `
      <div style="height: 320px; padding: 104px 24px; color: var(--ohmyui-color-text-muted)">
        The four buttons are fixed to the corners of the viewport.
      </div>
      <ohmyui-fab placement="top-start" variant="secondary" [icon]="icon" label="Top start" />
      <ohmyui-fab placement="top-end" variant="tertiary" [icon]="icon" label="Top end" />
      <ohmyui-fab placement="bottom-start" variant="neutral" [icon]="icon" label="Bottom start" />
      <ohmyui-fab placement="bottom-end" [icon]="icon" label="New item" [extended]="true" />
    `,
  }),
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
