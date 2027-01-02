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
 * @file progress.stories.tsx
 * @description Storybook stories of Progress: the bar and the circle, the
 * colors, the sizes, the label and the percentage, the indeterminate state,
 * and the accessibility notes.
 */

import type { CSSProperties } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import {
  OhmyuiProgress,
  type OhmyuiProgressSize,
  type OhmyuiProgressVariant,
} from './progress.js';

/** Value shown for each color. */
const values: Record<OhmyuiProgressVariant, number> = {
  primary: 80,
  secondary: 70,
  tertiary: 60,
  success: 100,
  warning: 85,
  error: 95,
  info: 40,
  neutral: 20,
};
const variants = Object.keys(values) as OhmyuiProgressVariant[];
const sizes: OhmyuiProgressSize[] = ['xs', 'sm', 'md', 'lg'];

/** Column of indicators. */
const column: CSSProperties = { display: 'grid', gap: 16, maxWidth: 420 };

const meta: Meta<typeof OhmyuiProgress> = {
  title: 'Components/Progress',
  component: OhmyuiProgress,
  argTypes: {
    value: { control: { type: 'number', min: 0 } },
    max: { control: { type: 'number', min: 1 } },
    shape: { control: 'select', options: ['bar', 'circle'] },
    variant: { control: 'select', options: variants },
    size: { control: 'select', options: sizes },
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
  render: (args) => (
    <div style={column}>
      <OhmyuiProgress {...args} />
    </div>
  ),
};
export default meta;
type Story = StoryObj<typeof meta>;

/* Playground */
export const Playground: Story = {};

/* Shapes */
export const Circle: Story = {
  name: 'Shapes / Circle',
  args: { shape: 'circle', value: 72, label: 'Storage used' },
};

/* Variants */
export const Variants: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={column}>
      {variants.map((variant) => (
        <OhmyuiProgress
          key={variant}
          variant={variant}
          label={variant}
          value={values[variant]}
          showValue
        />
      ))}
    </div>
  ),
};
export const CircleVariants: Story = {
  name: 'Variants / Circles',
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 24 }}>
      {variants.map((variant) => (
        <OhmyuiProgress
          key={variant}
          shape="circle"
          variant={variant}
          label={variant}
          value={values[variant]}
          showValue
        />
      ))}
    </div>
  ),
};

/* Sizes */
export const Sizes: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <>
      <div style={column}>
        {sizes.map((size, index) => (
          <OhmyuiProgress
            key={size}
            size={size}
            label={size}
            value={30 + index * 15}
            showValue
          />
        ))}
      </div>
      <div
        style={{
          display: 'flex',
          alignItems: 'flex-end',
          gap: 24,
          marginTop: 32,
        }}
      >
        {sizes.map((size, index) => (
          <OhmyuiProgress
            key={size}
            shape="circle"
            size={size}
            ariaLabel={size}
            value={30 + index * 15}
            showValue
          />
        ))}
      </div>
    </>
  ),
};

/* States */
export const Indeterminate: Story = {
  name: 'States / Indeterminate',
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={column}>
      <OhmyuiProgress label="Preparing the archive" value={null} />
      <OhmyuiProgress shape="circle" label="Connecting" value={null} />
    </div>
  ),
};
export const Complete: Story = {
  name: 'States / Complete',
  args: { value: 100, variant: 'success', label: 'Backup completed' },
};

/* Accessibility */
export const Accessibility: Story = {
  name: 'Accessibility / Name and value',
  render: () => (
    <div style={column}>
      <OhmyuiProgress
        label="Files uploaded"
        value={3}
        max={10}
        valueText="3 of 10 files"
      />
      <OhmyuiProgress ariaLabel="Profile completed" value={65} showValue />
    </div>
  ),
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'The indicator is a progress bar (`role="progressbar"`) with `aria-valuemin`, `aria-valuemax` and `aria-valuenow`, so screen readers read the percentage; `valueText` replaces it with words, such as "3 of 10 files". The visible label names the progress bar; without one, `ariaLabel` or "Progress" in the current language does. The visible percentage is hidden from screen readers, which already hear the value. When the value is null the bar has no `aria-valuenow`, which tells screen readers that the amount of work is unknown. With reduced motion the value changes without a transition and the indeterminate indicator moves slower.',
      },
    },
  },
};
