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
 * @file image.stories.tsx
 * @description Storybook stories of Image: the playground, the shapes, the
 * aspect ratios, the frames, the fits, the caption, the placeholder and the
 * accessibility notes.
 */

import type { CSSProperties } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { action } from 'storybook/actions';
import {
  OhmyuiImage,
  type OhmyuiImageRatio,
  type OhmyuiImageShape,
} from './image.js';

const IMAGE = 'https://picsum.photos/seed/ohmyui/800/600';
const TALL_IMAGE = 'https://picsum.photos/seed/ohmyui2/600/800';
const BROKEN_IMAGE = 'https://broken.invalid/image.jpg';

const shapes: OhmyuiImageShape[] = ['square', 'rounded', 'circle'];
const ratios: OhmyuiImageRatio[] = ['1/1', '4/3', '3/2', '16/9', '3/4'];

/** Grid with a number of equal columns. */
const grid = (columns: number, gap: number): CSSProperties => ({
  display: 'grid',
  gridTemplateColumns: `repeat(${columns}, 1fr)`,
  gap,
});

const meta: Meta<typeof OhmyuiImage> = {
  title: 'Components/Image',
  component: OhmyuiImage,
  argTypes: {
    src: { control: 'text' },
    alt: { control: 'text' },
    description: { control: 'text' },
    caption: { control: 'text' },
    shape: { control: 'select', options: shapes },
    ratio: { control: 'select', options: [...ratios, 'auto'] },
    fit: { control: 'select', options: ['cover', 'contain'] },
    shadow: { control: 'select', options: ['none', 'sm', 'md', 'lg'] },
    bordered: { control: 'boolean' },
    lazy: { control: 'boolean' },
  },
  args: {
    src: IMAGE,
    alt: 'Mountain lake at sunrise',
    description: '',
    caption: '',
    shape: 'rounded',
    ratio: '16/9',
    fit: 'cover',
    shadow: 'none',
    bordered: false,
    lazy: true,
    onLoaded: action('onLoaded'),
    onFailed: action('onFailed'),
  },
  decorators: [
    (Story) => (
      <div style={{ maxWidth: 420 }}>
        <Story />
      </div>
    ),
  ],
};
export default meta;
type Story = StoryObj<typeof meta>;

/* Playground */
export const Playground: Story = {};

/* Shapes */
export const Shapes: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={grid(3, 16)}>
      {shapes.map((shape) => (
        <OhmyuiImage
          key={shape}
          src={IMAGE}
          ratio="1/1"
          shape={shape}
          caption={shape}
        />
      ))}
    </div>
  ),
};

/* Ratios */
export const Ratios: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={{ ...grid(3, 16), alignItems: 'start' }}>
      {ratios.map((ratio) => (
        <OhmyuiImage key={ratio} src={IMAGE} ratio={ratio} caption={ratio} />
      ))}
    </div>
  ),
};

/* Frames */
export const Frames: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={{ ...grid(2, 24), padding: 8 }}>
      <OhmyuiImage src={IMAGE} caption="Bordered" bordered />
      <OhmyuiImage src={IMAGE} caption="Shadow sm" shadow="sm" />
      <OhmyuiImage src={IMAGE} caption="Shadow md" shadow="md" />
      <OhmyuiImage src={IMAGE} caption="Shadow lg" shadow="lg" />
    </div>
  ),
};

/* Fits */
export const Fits: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={grid(2, 16)}>
      <OhmyuiImage src={TALL_IMAGE} caption="Cover" fit="cover" />
      <OhmyuiImage src={TALL_IMAGE} caption="Contain" fit="contain" />
    </div>
  ),
};

/* Content */
export const Caption: Story = {
  name: 'Content / Caption and description',
  args: {
    caption: 'Lago di Braies, Dolomites.',
    description:
      'A still alpine lake reflects the surrounding peaks and a wooden boathouse on the shore.',
  },
};

/* States */
export const Unavailable: Story = {
  name: 'State / Unavailable',
  args: { src: BROKEN_IMAGE, alt: 'Team photo' },
};
export const NoSource: Story = {
  name: 'State / No source',
  args: { src: '', alt: '' },
};

/* Accessibility */
export const Accessibility: Story = {
  name: 'Accessibility / Text alternatives',
  args: { caption: 'Sunrise over the lake.' },
  parameters: {
    docs: {
      description: {
        story:
          'Give `alt` to an image that carries information and leave it empty for a decorative image, which screen readers skip. `description` adds a longer text linked with `aria-describedby`, and `caption` makes the frame a `figure`. When the image cannot load, the placeholder keeps the text alternative and says that the image is unavailable; for a decorative image it stays silent.',
      },
    },
  },
};
