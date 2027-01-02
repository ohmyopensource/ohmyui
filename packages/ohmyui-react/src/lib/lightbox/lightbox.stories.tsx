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
 * @file lightbox.stories.tsx
 * @description Storybook stories of Lightbox: a gallery that opens it, the
 * lightbox open, one image, a missing image, the options and accessibility.
 */

import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { action } from 'storybook/actions';
import {
  OhmyuiLightbox,
  type OhmyuiLightboxImage,
  type OhmyuiLightboxProps,
} from './lightbox.js';

/** A drawn landscape as an SVG data address, so the stories work offline. */
function landscape(sky: string, hill: string, sun: string, tall = false) {
  const [w, h] = tall ? [800, 1200] : [1200, 800];
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}' viewBox='0 0 ${w} ${h}'><rect width='${w}' height='${h}' fill='${sky}'/><circle cx='${w * 0.72}' cy='${h * 0.28}' r='${w * 0.08}' fill='${sun}'/><path d='M0 ${h} L${w * 0.3} ${h * 0.48} L${w * 0.55} ${h * 0.8} L${w * 0.75} ${h * 0.58} L${w} ${h} Z' fill='${hill}'/></svg>`;
  return `data:image/svg+xml;utf8,${svg.replace(/#/g, '%23')}`;
}

const photos: OhmyuiLightboxImage[] = [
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

/** A gallery whose buttons open the lightbox at their image. */
function Gallery({
  images = [],
  visible = false,
  defaultIndex = 0,
  onVisibleChange,
  ...props
}: OhmyuiLightboxProps) {
  const [open, setOpen] = useState(visible);
  const [chosen, setChosen] = useState(defaultIndex);
  return (
    <>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))',
          gap: 8,
          maxWidth: 640,
        }}
      >
        {images.map((image, index) => (
          <button
            key={image.src}
            type="button"
            aria-label={`Open ${image.alt}`}
            onClick={() => {
              setChosen(index);
              setOpen(true);
            }}
            style={{
              padding: 0,
              border: 0,
              borderRadius: 10,
              overflow: 'hidden',
              cursor: 'zoom-in',
              background: 'none',
            }}
          >
            <img
              src={image.src}
              alt=""
              style={{
                display: 'block',
                width: '100%',
                aspectRatio: '3 / 2',
                objectFit: 'cover',
              }}
            />
          </button>
        ))}
      </div>
      <OhmyuiLightbox
        {...props}
        images={images}
        visible={open}
        defaultIndex={chosen}
        onVisibleChange={(next) => {
          setOpen(next);
          onVisibleChange?.(next);
        }}
      />
    </>
  );
}

const meta: Meta<typeof OhmyuiLightbox> = {
  title: 'Components/Lightbox',
  component: OhmyuiLightbox,
  parameters: {
    docs: { story: { inline: false, iframeHeight: 560 } },
  },
  argTypes: {
    visible: { control: false },
    index: { control: false },
    defaultIndex: { control: false },
  },
  args: {
    images: photos,
    visible: false,
    defaultIndex: 0,
    label: 'Campus photos',
    loop: true,
    thumbnails: true,
    zoomable: true,
    maxZoom: 4,
    onVisibleChange: action('onVisibleChange'),
    onIndexChange: action('onIndexChange'),
    onOpened: action('onOpened'),
    onClosed: action('onClosed'),
  },
  render: (args) => <Gallery {...args} />,
};
export default meta;
type Story = StoryObj<typeof meta>;

/* Playground */
export const Playground: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'A gallery whose buttons set `visible`, and `defaultIndex` to their image. The lightbox shows the image, its caption and the thumbnails; the arrows, Left and Right, a swipe and the thumbnails change image.',
      },
    },
  },
};
export const Open: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'With `visible` the lightbox opens at `defaultIndex`, or at `index` when the page controls it. Zoom with the buttons, `+` and `-`, a double click, Ctrl and the wheel or two fingers, then drag the image; `0` fits it again.',
      },
    },
  },
  args: { visible: true, defaultIndex: 1 },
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
  args: { images: photos.slice(0, 1), visible: true },
};
export const MissingImage: Story = {
  name: 'Content / Missing image',
  args: {
    images: [
      { src: 'https://broken.invalid/photo.jpg', alt: 'Lecture hall' },
      ...photos.slice(0, 2),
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
  args: { visible: true, defaultIndex: 3 },
};
