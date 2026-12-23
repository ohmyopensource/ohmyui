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
 * @file lightbox.stories.ts
 * @description Storybook stories of LightboxComponent: a gallery that opens
 * it, the lightbox open, one image, a missing image, the options and
 * accessibility.
 */

import type { Meta, StoryObj } from '@storybook/angular-vite';
import { fn } from 'storybook/test';
import { LightboxComponent } from './lightbox';
import type { LightboxImage } from './lightbox';

/** A drawn landscape as an SVG data address, so the stories work offline. */
function landscape(sky: string, hill: string, sun: string, tall = false) {
  const [w, h] = tall ? [800, 1200] : [1200, 800];
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}' viewBox='0 0 ${w} ${h}'><rect width='${w}' height='${h}' fill='${sky}'/><circle cx='${w * 0.72}' cy='${h * 0.28}' r='${w * 0.08}' fill='${sun}'/><path d='M0 ${h} L${w * 0.3} ${h * 0.48} L${w * 0.55} ${h * 0.8} L${w * 0.75} ${h * 0.58} L${w} ${h} Z' fill='${hill}'/></svg>`;
  return `data:image/svg+xml;utf8,${svg.replace(/#/g, '%23')}`;
}

const gallery: LightboxImage[] = [
  {
    src: landscape('#cfe3ef', '#5ba8d4', '#f2c14e'),
    alt: 'Blue hills under a yellow sun',
    caption: 'Morning on the campus hills, from the library terrace.',
  },
  {
    src: landscape('#f6d8c4', '#c4572e', '#fff1b8'),
    alt: 'Red hills at sunset',
    caption: 'Sunset from the parking lot of the engineering building.',
  },
  {
    src: landscape('#dcefd8', '#3f8a4f', '#ffffff'),
    alt: 'Green hills under a white sun',
  },
  {
    src: landscape('#e3dcf5', '#6a52a8', '#f0c5d4', true),
    alt: 'Purple hills in a tall picture',
    caption: 'A tall picture keeps its shape and fits the height.',
  },
  {
    src: landscape('#1e2230', '#3a404e', '#dce1ec'),
    alt: 'Grey hills under the moon',
    caption: 'The garden at night.',
  },
  {
    src: landscape('#fdf3d0', '#b08a20', '#f28c28'),
    alt: 'Golden hills under an orange sun',
  },
];

const meta: Meta<LightboxComponent> = {
  title: 'Components/Lightbox',
  component: LightboxComponent,
  parameters: {
    docs: { story: { inline: false, iframeHeight: 560 } },
  },
  argTypes: {
    visibleChange: { action: 'visibleChange' },
    indexChange: { action: 'indexChange' },
    opened: { action: 'opened' },
    closed: { action: 'closed' },
  },
  args: {
    images: gallery,
    visible: false,
    index: 0,
    label: 'Campus photos',
    loop: true,
    thumbnails: true,
    zoomable: true,
    maxZoom: 4,
    visibleChange: fn(),
    indexChange: fn(),
    opened: fn(),
    closed: fn(),
  },
  render: (args) => ({
    props: args,
    template: `
      <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 8px; max-width: 640px">
        @for (image of images; track $index) {
          <button
            type="button"
            style="padding: 0; border: 0; border-radius: 10px; overflow: hidden; cursor: zoom-in; background: none"
            [attr.aria-label]="'Open ' + image.alt"
            (click)="box.open($index)"
          >
            <img [src]="image.src" alt="" style="display: block; width: 100%; aspect-ratio: 3 / 2; object-fit: cover" />
          </button>
        }
      </div>
      <ohmyui-lightbox
        #box
        [images]="images"
        [visible]="visible"
        [index]="index"
        [label]="label"
        [loop]="loop"
        [thumbnails]="thumbnails"
        [zoomable]="zoomable"
        [maxZoom]="maxZoom"
        (visibleChange)="visibleChange($event)"
        (indexChange)="indexChange($event)"
        (opened)="opened()"
        (closed)="closed()"
      />
    `,
  }),
};
export default meta;
type Story = StoryObj<LightboxComponent>;

/* Playground */
export const Playground: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'A gallery whose buttons call `open(index)`. The lightbox shows the image, its caption and the thumbnails; the arrows, Left and Right, a swipe and the thumbnails change image.',
      },
    },
  },
};

export const Open: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'With `visible` the lightbox opens at `index`. Zoom with the buttons, `+` and `-`, a double click, Ctrl and the wheel or two fingers, then drag the image; `0` fits it again.',
      },
    },
  },
  args: { visible: true, index: 1 },
};

/* Content */
export const SingleImage: Story = {
  name: 'Content / One image',
  parameters: {
    docs: {
      description: {
        story: 'With one image there are no arrows nor thumbnails.',
      },
    },
  },
  args: { images: gallery.slice(0, 1), visible: true },
};

export const MissingImage: Story = {
  name: 'Content / Missing image',
  args: {
    images: [
      { src: 'https://broken.invalid/photo.jpg', alt: 'Lecture hall' },
      ...gallery.slice(0, 2),
    ],
    visible: true,
  },
};

/* Options */
export const WithoutThumbnails: Story = {
  name: 'Options / Without thumbnails and zoom',
  args: { thumbnails: false, zoomable: false, loop: false, visible: true },
};

/* Accessibility */
export const Accessibility: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'A native modal `dialog` named by `label`: the page under it cannot be reached and does not scroll, the focus starts on the close button and goes back to the button that opened it. Escape closes it. The image has its `alt`; a live region says "Image 2 of 6" and the `alt` after each change. The arrows, the zoom buttons and the thumbnails are buttons with names, and the current thumbnail has `aria-current`. The counter on screen is hidden from screen readers, which hear the live region instead.',
      },
    },
  },
  args: { visible: true, index: 3 },
};
