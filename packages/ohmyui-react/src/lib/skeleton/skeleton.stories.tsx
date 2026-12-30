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
 * @file skeleton.stories.tsx
 * @description Storybook stories of Skeleton: the shapes, a paragraph, the
 * animations and the spinner, the sizes and the radii, a row and a composed
 * placeholder, the swap of the skeleton for the content, and the accessibility
 * notes.
 */

import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button } from '../button/button.js';
import { Skeleton } from './skeleton.js';

const meta: Meta<typeof Skeleton> = {
  title: 'Components/Skeleton',
  component: Skeleton,
  argTypes: {
    variant: {
      control: 'select',
      options: ['text', 'circle', 'rect', 'button', 'badge'],
    },
    animation: {
      control: 'select',
      options: ['shimmer', 'pulse', 'wave', 'spinner', 'none'],
    },
    size: { control: 'select', options: ['sm', 'md', 'lg', 'full'] },
    rounded: {
      control: 'select',
      options: ['none', 'sm', 'md', 'lg', 'full'],
    },
    width: { control: 'text' },
    height: { control: 'text' },
    count: { control: { type: 'number', min: 1, max: 10 } },
    gap: { control: 'text' },
    lastLineWidth: { control: 'text' },
    inline: { control: 'boolean' },
    ariaLabel: { control: 'text' },
    ariaHidden: { control: 'boolean' },
  },
  args: {
    variant: 'text',
    animation: 'shimmer',
    size: 'md',
    width: '',
    height: '',
    rounded: 'md',
    count: 3,
    gap: '',
    lastLineWidth: '70%',
    inline: false,
    ariaLabel: '',
    ariaHidden: false,
  },
  render: (args) => (
    <div style={{ maxWidth: 360 }}>
      <Skeleton {...args} />
    </div>
  ),
};
export default meta;
type Story = StoryObj<typeof meta>;

/* Playground */
export const Playground: Story = {};

/* Variants */
export const Variants: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 24, maxWidth: 360 }}>
      <Skeleton variant="text" count={2} />
      <Skeleton variant="circle" />
      <Skeleton variant="rect" size="sm" />
      <Skeleton variant="button" />
      <Skeleton variant="badge" rounded="full" />
    </div>
  ),
};
export const Paragraph: Story = {
  name: 'Variants / Paragraph',
  args: { count: 5, lastLineWidth: '45%' },
};

/* Animations */
export const Animations: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 24, maxWidth: 360 }}>
      <Skeleton animation="shimmer" count={2} />
      <Skeleton animation="pulse" count={2} />
      <Skeleton animation="wave" count={2} />
      <Skeleton animation="none" count={2} />
    </div>
  ),
};
export const Spinner: Story = {
  name: 'Animations / Spinner',
  render: () => (
    <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
      <Skeleton animation="spinner" size="sm" />
      <Skeleton animation="spinner" size="md" />
      <Skeleton animation="spinner" size="lg" />
      <Skeleton animation="spinner" size="full" />
    </div>
  ),
};

/* Sizes */
export const Sizes: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 24, maxWidth: 360 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <Skeleton variant="circle" size="sm" />
        <Skeleton variant="circle" size="md" />
        <Skeleton variant="circle" size="lg" />
      </div>
      <Skeleton variant="text" size="sm" />
      <Skeleton variant="text" size="md" />
      <Skeleton variant="text" size="lg" />
      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <Skeleton variant="button" size="sm" />
        <Skeleton variant="button" size="md" />
        <Skeleton variant="button" size="lg" />
      </div>
    </div>
  ),
};

/* Rounded */
export const Rounded: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: 16 }}>
      <Skeleton variant="rect" size="sm" width={80} rounded="none" />
      <Skeleton variant="rect" size="sm" width={80} rounded="sm" />
      <Skeleton variant="rect" size="sm" width={80} rounded="md" />
      <Skeleton variant="rect" size="sm" width={80} rounded="lg" />
      <Skeleton variant="rect" size="sm" width={80} rounded="full" />
    </div>
  ),
};

/* Layout */
export const Inline: Story = {
  name: 'Layout / Inline',
  args: { variant: 'badge', rounded: 'full', count: 4, inline: true },
};
export const Composition: Story = {
  name: 'Layout / Composition',
  render: () => (
    <div style={{ display: 'flex', gap: 16, maxWidth: 360 }}>
      <Skeleton variant="circle" />
      <div style={{ display: 'grid', flex: 1, gap: 10 }}>
        <Skeleton variant="text" width="50%" />
        <Skeleton variant="text" size="sm" count={2} />
      </div>
    </div>
  ),
};

/* Loading */
export const SwapForTheContent: Story = {
  name: 'Loading / Swap for the content',
  render: function Render() {
    const [loading, setLoading] = useState(true);
    return (
      <div style={{ display: 'grid', gap: 16, maxWidth: 360 }}>
        <div style={{ justifySelf: 'start' }}>
          <Button
            label={loading ? 'Show the content' : 'Show the skeleton'}
            variant="outline"
            onClicked={() => setLoading(!loading)}
          />
        </div>
        {loading ? (
          <Skeleton count={3} />
        ) : (
          <p style={{ margin: 0, lineHeight: 1.6 }}>
            The content takes the place of the skeleton as soon as it is ready,
            and the skeleton comes back when the content loads again.
          </p>
        )}
      </div>
    );
  },
  parameters: {
    docs: {
      description: {
        story:
          'A condition in the JSX swaps the skeleton for the content: `loading ? <Skeleton count={3} /> : <p>…</p>`. A skeleton also works as the `fallback` of `Suspense`.',
      },
    },
  },
};

/* Accessibility */
export const Accessibility: Story = {
  name: 'Accessibility / Loading message',
  args: { ariaLabel: 'Loading the comments' },
  parameters: {
    docs: {
      description: {
        story:
          'Each skeleton is a status (`role="status"`) with a loading message for screen readers only: "Loading content" in the current language, or `ariaLabel`. The shapes and the spinner are hidden from them, so a paragraph of lines is announced once. A group of skeletons inside a bigger placeholder is hidden with `ariaHidden`, and the placeholder itself carries the status.',
      },
    },
  },
};
