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
 * @file progress.stories.ts
 * @description Storybook stories of ProgressComponent: the bar and the circle,
 * the colors, the sizes, the label and the percentage, the indeterminate
 * state, and the accessibility notes.
 */

import type { Meta, StoryObj } from '@storybook/angular-vite';
import { ProgressComponent } from './progress';

const meta: Meta<ProgressComponent> = {
  title: 'Components/Progress',
  component: ProgressComponent,
  argTypes: {
    value: { control: { type: 'number', min: 0 } },
    max: { control: { type: 'number', min: 1 } },
    shape: { control: 'select', options: ['bar', 'circle'] },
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
    size: { control: 'select', options: ['xs', 'sm', 'md', 'lg'] },
    label: { control: 'text' },
    showValue: { control: 'boolean' },
    valueText: { control: 'text' },
    ariaLabel: { control: 'text' },
  },
  args: {
    value: 45,
    max: 100,
    shape: 'bar',
    variant: 'primary',
    size: 'md',
    label: 'Uploading the release notes',
    showValue: true,
    valueText: '',
    ariaLabel: '',
  },
  render: (args) => ({
    props: args,
    template: `
      <div style="max-width: 420px">
        <ohmyui-progress
          [value]="value" [max]="max" [shape]="shape" [variant]="variant"
          [size]="size" [label]="label" [showValue]="showValue"
          [valueText]="valueText" [ariaLabel]="ariaLabel"
        />
      </div>
    `,
  }),
};
export default meta;
type Story = StoryObj<ProgressComponent>;

/* Playground */
export const Playground: Story = {};

/* Shapes */
export const Circle: Story = {
  name: 'Shapes / Circle',
  args: { shape: 'circle', value: 72, label: 'Storage used' },
};

/* Variants */
export const Variants: Story = {
  render: () => ({
    template: `
      <div style="display: grid; gap: 16px; max-width: 420px">
        <ohmyui-progress variant="primary" label="Primary" [value]="80" [showValue]="true" />
        <ohmyui-progress variant="secondary" label="Secondary" [value]="70" [showValue]="true" />
        <ohmyui-progress variant="tertiary" label="Tertiary" [value]="60" [showValue]="true" />
        <ohmyui-progress variant="success" label="Success" [value]="100" [showValue]="true" />
        <ohmyui-progress variant="warning" label="Warning" [value]="85" [showValue]="true" />
        <ohmyui-progress variant="error" label="Error" [value]="95" [showValue]="true" />
        <ohmyui-progress variant="info" label="Info" [value]="40" [showValue]="true" />
        <ohmyui-progress variant="neutral" label="Neutral" [value]="20" [showValue]="true" />
      </div>
    `,
  }),
};
export const CircleVariants: Story = {
  name: 'Variants / Circles',
  render: () => ({
    template: `
      <div style="display: flex; flex-wrap: wrap; gap: 24px">
        <ohmyui-progress shape="circle" variant="primary" label="Primary" [value]="80" [showValue]="true" />
        <ohmyui-progress shape="circle" variant="secondary" label="Secondary" [value]="70" [showValue]="true" />
        <ohmyui-progress shape="circle" variant="tertiary" label="Tertiary" [value]="60" [showValue]="true" />
        <ohmyui-progress shape="circle" variant="success" label="Success" [value]="100" [showValue]="true" />
        <ohmyui-progress shape="circle" variant="warning" label="Warning" [value]="85" [showValue]="true" />
        <ohmyui-progress shape="circle" variant="error" label="Error" [value]="95" [showValue]="true" />
        <ohmyui-progress shape="circle" variant="info" label="Info" [value]="40" [showValue]="true" />
        <ohmyui-progress shape="circle" variant="neutral" label="Neutral" [value]="20" [showValue]="true" />
      </div>
    `,
  }),
};

/* Sizes */
export const Sizes: Story = {
  render: () => ({
    template: `
      <div style="display: grid; gap: 16px; max-width: 420px">
        <ohmyui-progress size="xs" label="Extra small" [value]="30" [showValue]="true" />
        <ohmyui-progress size="sm" label="Small" [value]="45" [showValue]="true" />
        <ohmyui-progress size="md" label="Medium" [value]="60" [showValue]="true" />
        <ohmyui-progress size="lg" label="Large" [value]="75" [showValue]="true" />
      </div>
      <div style="display: flex; align-items: flex-end; gap: 24px; margin-top: 32px">
        <ohmyui-progress shape="circle" size="xs" ariaLabel="Extra small" [value]="30" [showValue]="true" />
        <ohmyui-progress shape="circle" size="sm" ariaLabel="Small" [value]="45" [showValue]="true" />
        <ohmyui-progress shape="circle" size="md" ariaLabel="Medium" [value]="60" [showValue]="true" />
        <ohmyui-progress shape="circle" size="lg" ariaLabel="Large" [value]="75" [showValue]="true" />
      </div>
    `,
  }),
};

/* States */
export const Indeterminate: Story = {
  name: 'States / Indeterminate',
  render: () => ({
    template: `
      <div style="display: grid; gap: 24px; max-width: 420px">
        <ohmyui-progress label="Preparing the archive" [value]="null" />
        <ohmyui-progress shape="circle" label="Connecting" [value]="null" />
      </div>
    `,
  }),
};
export const Complete: Story = {
  name: 'States / Complete',
  args: { value: 100, variant: 'success', label: 'Backup completed' },
};

/* Accessibility */
export const Accessibility: Story = {
  name: 'Accessibility / Name and value',
  render: () => ({
    template: `
      <div style="display: grid; gap: 24px; max-width: 420px">
        <ohmyui-progress label="Files uploaded" [value]="3" [max]="10" valueText="3 of 10 files" />
        <ohmyui-progress ariaLabel="Profile completed" [value]="65" [showValue]="true" />
      </div>
    `,
  }),
  parameters: {
    docs: {
      description: {
        story:
          'The indicator is a progress bar (`role="progressbar"`) with `aria-valuemin`, `aria-valuemax` and `aria-valuenow`, so screen readers read the percentage; `valueText` replaces it with words, such as "3 of 10 files". The visible label names the progress bar; without one, `ariaLabel` or "Progress" in the current language does. The visible percentage is hidden from screen readers, which already hear the value. When the value is null the bar has no `aria-valuenow`, which tells screen readers that the amount of work is unknown. With reduced motion the value changes without a transition and the indeterminate indicator moves slower.',
      },
    },
  },
};
