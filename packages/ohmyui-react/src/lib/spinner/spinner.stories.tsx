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
 * @file spinner.stories.tsx
 * @description Storybook stories of Spinner: the colors, the color of the text
 * around the spinner, the sizes, the visible label at the end and at the
 * bottom, and the accessibility notes.
 */

import type { Meta, StoryObj } from '@storybook/react-vite';
import {
  OhmyuiSpinner,
  type OhmyuiSpinnerSize,
  type OhmyuiSpinnerVariant,
} from './spinner.js';

const colors: OhmyuiSpinnerVariant[] = [
  'primary',
  'secondary',
  'tertiary',
  'success',
  'warning',
  'error',
  'info',
  'neutral',
];
const sizes: OhmyuiSpinnerSize[] = ['xs', 'sm', 'md', 'lg', 'xl'];

const meta: Meta<typeof OhmyuiSpinner> = {
  title: 'Components/Spinner',
  component: OhmyuiSpinner,
  argTypes: {
    variant: { control: 'select', options: [...colors, 'current'] },
    size: { control: 'select', options: sizes },
    label: { control: 'text' },
    labelPosition: { control: 'select', options: ['end', 'bottom'] },
    ariaLabel: { control: 'text' },
    decorative: { control: 'boolean' },
  },
  args: {
    variant: 'primary',
    size: 'md',
    label: '',
    labelPosition: 'end',
    ariaLabel: '',
    decorative: false,
  },
};
export default meta;
type Story = StoryObj<typeof meta>;

/* Playground */
export const Playground: Story = {};

/* Variants */
export const Variants: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        gap: 24,
      }}
    >
      {colors.map((variant) => (
        <OhmyuiSpinner
          key={variant}
          variant={variant}
          ariaLabel={`Loading, ${variant}`}
        />
      ))}
    </div>
  ),
};
export const CurrentColor: Story = {
  name: 'Variants / Current color',
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={{ display: 'grid', gap: 16, justifyItems: 'start' }}>
      <p style={{ margin: 0, color: 'var(--ohmyui-color-success-strong)' }}>
        <OhmyuiSpinner
          variant="current"
          size="sm"
          label="Publishing the release"
        />
      </p>
      <p
        style={{
          margin: 0,
          padding: '12px 16px',
          borderRadius: 'var(--ohmyui-radius-md)',
          background: 'var(--ohmyui-color-primary-strong)',
          color: 'var(--ohmyui-color-primary-on-strong)',
        }}
      >
        <OhmyuiSpinner variant="current" size="sm" label="Syncing" />
      </p>
    </div>
  ),
};

/* Sizes */
export const Sizes: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
      {sizes.map((size) => (
        <OhmyuiSpinner key={size} size={size} ariaLabel={`Loading, ${size}`} />
      ))}
    </div>
  ),
};

/* Label positions */
export const LabelEnd: Story = {
  name: 'Label positions / End',
  args: { label: 'Loading the components', size: 'sm' },
};
export const LabelBottom: Story = {
  name: 'Label positions / Bottom',
  args: { label: 'Loading the dashboard', size: 'xl', labelPosition: 'bottom' },
};

/* Accessibility */
export const Accessibility: Story = {
  name: 'Accessibility / Loading message',
  render: () => (
    <div style={{ display: 'grid', gap: 16, justifyItems: 'start' }}>
      <OhmyuiSpinner ariaLabel="Loading the comments" />
      <p style={{ margin: 0 }} role="status">
        <OhmyuiSpinner size="xs" variant="current" decorative /> Uploading 3
        files
      </p>
    </div>
  ),
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'A spinner is a status (`role="status"`): screen readers read its visible label or, without one, a loading message for them only, "Loading" in the current language or `ariaLabel`. The ring is hidden from them. When the text around the spinner already says what is loading, the spinner is `decorative` and hidden with `aria-hidden="true"`, so the message is not read twice. With reduced motion the ring keeps turning, more slowly, because it tells that the page is still working.',
      },
    },
  },
};
