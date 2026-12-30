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
 * @file spinner.stories.ts
 * @description Storybook stories of SpinnerComponent: the colors, the color of
 * the text around the spinner, the sizes, the visible label at the end and at
 * the bottom, and the accessibility notes.
 */

import type { Meta, StoryObj } from '@storybook/angular-vite';
import { SpinnerComponent } from './spinner';

const meta: Meta<SpinnerComponent> = {
  title: 'Components/Spinner',
  component: SpinnerComponent,
  argTypes: {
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
        'current',
      ],
    },
    size: { control: 'select', options: ['xs', 'sm', 'md', 'lg', 'xl'] },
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
  render: (args) => ({
    props: args,
    template: `
      <ohmyui-spinner
        [variant]="variant" [size]="size" [label]="label"
        [labelPosition]="labelPosition" [ariaLabel]="ariaLabel"
        [decorative]="decorative"
      />
    `,
  }),
};
export default meta;
type Story = StoryObj<SpinnerComponent>;

/* Playground */
export const Playground: Story = {};

/* Variants */
export const Variants: Story = {
  render: () => ({
    template: `
      <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 24px">
        <ohmyui-spinner variant="primary" ariaLabel="Loading, primary" />
        <ohmyui-spinner variant="secondary" ariaLabel="Loading, secondary" />
        <ohmyui-spinner variant="tertiary" ariaLabel="Loading, tertiary" />
        <ohmyui-spinner variant="success" ariaLabel="Loading, success" />
        <ohmyui-spinner variant="warning" ariaLabel="Loading, warning" />
        <ohmyui-spinner variant="error" ariaLabel="Loading, error" />
        <ohmyui-spinner variant="info" ariaLabel="Loading, info" />
        <ohmyui-spinner variant="neutral" ariaLabel="Loading, neutral" />
      </div>
    `,
  }),
};
export const CurrentColor: Story = {
  name: 'Variants / Current color',
  render: () => ({
    template: `
      <div style="display: grid; gap: 16px; justify-items: start">
        <p style="margin: 0; color: var(--ohmyui-color-success-strong)">
          <ohmyui-spinner variant="current" size="sm" label="Publishing the release" />
        </p>
        <p
          style="margin: 0; padding: 12px 16px; border-radius: var(--ohmyui-radius-md);
            background: var(--ohmyui-color-primary-strong);
            color: var(--ohmyui-color-primary-on-strong)"
        >
          <ohmyui-spinner variant="current" size="sm" label="Syncing" />
        </p>
      </div>
    `,
  }),
};

/* Sizes */
export const Sizes: Story = {
  render: () => ({
    template: `
      <div style="display: flex; align-items: center; gap: 24px">
        <ohmyui-spinner size="xs" ariaLabel="Loading, extra small" />
        <ohmyui-spinner size="sm" ariaLabel="Loading, small" />
        <ohmyui-spinner size="md" ariaLabel="Loading, medium" />
        <ohmyui-spinner size="lg" ariaLabel="Loading, large" />
        <ohmyui-spinner size="xl" ariaLabel="Loading, extra large" />
      </div>
    `,
  }),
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
  render: () => ({
    template: `
      <div style="display: grid; gap: 16px; justify-items: start">
        <ohmyui-spinner ariaLabel="Loading the comments" />
        <p style="margin: 0" role="status">
          <ohmyui-spinner size="xs" variant="current" [decorative]="true" />
          Uploading 3 files
        </p>
      </div>
    `,
  }),
  parameters: {
    docs: {
      description: {
        story:
          'A spinner is a status (`role="status"`): screen readers read its visible label or, without one, a loading message for them only, "Loading" in the current language or `ariaLabel`. The ring is hidden from them. When the text around the spinner already says what is loading, the spinner is `decorative` and hidden with `aria-hidden="true"`, so the message is not read twice. With reduced motion the ring keeps turning, more slowly, because it tells that the page is still working.',
      },
    },
  },
};
