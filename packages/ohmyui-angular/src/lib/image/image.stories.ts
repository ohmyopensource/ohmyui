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
 * @file image.stories.ts
 * @description Storybook stories of ImageComponent: the playground, the
 * shapes, the aspect ratios, the frames, the fits, the caption, the
 * placeholder and the accessibility notes.
 */

import type { Meta, StoryObj } from '@storybook/angular-vite';
import { componentWrapperDecorator } from '@storybook/angular-vite';
import { fn } from 'storybook/test';
import { ImageComponent } from './image';

const IMAGE = 'https://picsum.photos/seed/ohmyui/800/600';
const TALL_IMAGE = 'https://picsum.photos/seed/ohmyui2/600/800';
const BROKEN_IMAGE = 'https://broken.invalid/image.jpg';

const meta: Meta<ImageComponent> = {
  title: 'Components/Image',
  component: ImageComponent,
  argTypes: {
    src: { control: 'text' },
    alt: { control: 'text' },
    description: { control: 'text' },
    caption: { control: 'text' },
    shape: { control: 'select', options: ['square', 'rounded', 'circle'] },
    ratio: {
      control: 'select',
      options: ['1/1', '4/3', '3/2', '16/9', '3/4', 'auto'],
    },
    fit: { control: 'select', options: ['cover', 'contain'] },
    shadow: { control: 'select', options: ['none', 'sm', 'md', 'lg'] },
    bordered: { control: 'boolean' },
    lazy: { control: 'boolean' },
    loaded: { action: 'loaded' },
    failed: { action: 'failed' },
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
    loaded: fn(),
    failed: fn(),
  },
  decorators: [
    componentWrapperDecorator(
      (story) => `<div style="max-width: 420px">${story}</div>`,
    ),
  ],
};
export default meta;
type Story = StoryObj<ImageComponent>;

/* Playground */
export const Playground: Story = {};

/* Shapes */
export const Shapes: Story = {
  parameters: { controls: { disable: true } },
  render: () => ({
    props: { src: IMAGE, shapes: ['square', 'rounded', 'circle'] },
    template: `
      <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px">
        @for (shape of shapes; track shape) {
          <ohmyui-image [src]="src" alt="" ratio="1/1" [shape]="shape" [caption]="shape" />
        }
      </div>
    `,
  }),
};

/* Ratios */
export const Ratios: Story = {
  parameters: { controls: { disable: true } },
  render: () => ({
    props: { src: IMAGE, ratios: ['1/1', '4/3', '3/2', '16/9', '3/4'] },
    template: `
      <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; align-items: start">
        @for (ratio of ratios; track ratio) {
          <ohmyui-image [src]="src" alt="" [ratio]="ratio" [caption]="ratio" />
        }
      </div>
    `,
  }),
};

/* Frames */
export const Frames: Story = {
  parameters: { controls: { disable: true } },
  render: () => ({
    props: { src: IMAGE },
    template: `
      <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 24px; padding: 8px">
        <ohmyui-image [src]="src" alt="" caption="Bordered" [bordered]="true" />
        <ohmyui-image [src]="src" alt="" caption="Shadow sm" shadow="sm" />
        <ohmyui-image [src]="src" alt="" caption="Shadow md" shadow="md" />
        <ohmyui-image [src]="src" alt="" caption="Shadow lg" shadow="lg" />
      </div>
    `,
  }),
};

/* Fits */
export const Fits: Story = {
  parameters: { controls: { disable: true } },
  render: () => ({
    props: { src: TALL_IMAGE },
    template: `
      <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 16px">
        <ohmyui-image [src]="src" alt="" caption="Cover" fit="cover" />
        <ohmyui-image [src]="src" alt="" caption="Contain" fit="contain" />
      </div>
    `,
  }),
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
