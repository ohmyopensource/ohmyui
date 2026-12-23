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
 * @file qr-code.stories.ts
 * @description Storybook stories of QrCodeComponent: shapes of the modules
 * and of the finder patterns, colored parts, colors, sizes, a logo, the
 * caption and the buttons, a text too long and accessibility.
 */

import type { Meta, StoryObj } from '@storybook/angular-vite';
import { QrCodeComponent } from './qr-code';
import type { QrCodeVariant } from './qr-code';

const variants: QrCodeVariant[] = [
  'primary',
  'secondary',
  'tertiary',
  'success',
  'warning',
  'error',
  'info',
  'neutral',
];

/** A logo drawn for the stories: a gradient tile with a ring. */
const logo =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48">' +
      '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0" stop-color="#5ba8d4"/>' +
      '<stop offset="1" stop-color="#166897"/></linearGradient></defs>' +
      '<rect width="48" height="48" rx="12" fill="url(#g)"/>' +
      '<circle cx="24" cy="24" r="11" fill="none" stroke="#fff" ' +
      'stroke-width="5"/></svg>',
  );

const meta: Meta<QrCodeComponent> = {
  title: 'Components/QRCode',
  component: QrCodeComponent,
  argTypes: {
    errorCorrection: { control: 'select', options: ['L', 'M', 'Q', 'H'] },
    variant: { control: 'select', options: variants },
    colored: { control: 'select', options: ['none', 'eyes', 'all'] },
    moduleShape: {
      control: 'select',
      options: ['square', 'rounded', 'dots'],
    },
    eyeShape: { control: 'select', options: ['square', 'rounded', 'circle'] },
    size: { control: 'select', options: ['sm', 'md', 'lg'] },
    downloadFormat: { control: 'select', options: ['png', 'svg'] },
    logoSize: { control: { type: 'range', min: 0.1, max: 0.3, step: 0.01 } },
    downloaded: { action: 'downloaded' },
    copied: { action: 'copied' },
  },
  args: {
    value: 'https://ohmyopensource.org',
    errorCorrection: 'M',
    variant: 'primary',
    colored: 'eyes',
    moduleShape: 'square',
    eyeShape: 'rounded',
    size: 'md',
    framed: true,
    caption: 'Scan to visit OhMyOpenSource!',
    logo: '',
    logoSize: 0.2,
    downloadable: true,
    copyable: true,
    downloadName: 'qr-code',
    downloadFormat: 'png',
    ariaLabel: '',
  },
};
export default meta;
type Story = StoryObj<QrCodeComponent>;

/* Playground */
export const Playground: Story = {};

/* Shapes */
export const Shapes: Story = {
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          '`moduleShape` draws the modules as squares, rounded shapes that join their neighbors, or dots; `eyeShape` draws the three finder patterns as squares, rounded squares or circles. The alignment patterns stay solid with dots, because readers look for their rings.',
      },
    },
  },
  render: () => ({
    props: {
      combos: [
        ['square', 'square'],
        ['square', 'rounded'],
        ['rounded', 'rounded'],
        ['rounded', 'circle'],
        ['dots', 'circle'],
        ['dots', 'square'],
      ],
    },
    template: `
      <div style="display: flex; flex-wrap: wrap; gap: 20px">
        @for (combo of combos; track $index) {
          <ohmyui-qr-code
            size="sm"
            value="https://ohmyopensource.org"
            [moduleShape]="combo[0]"
            [eyeShape]="combo[1]"
            [caption]="combo[0] + ' / ' + combo[1]"
          />
        }
      </div>
    `,
  }),
};

/* Colored */
export const Colored: Story = {
  name: 'Content / Colored parts',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          '`colored` gives the dark tone of `variant` to the finder patterns (`eyes`, default), to the whole code (`all`) or to nothing (`none`). The modules stay dark on a light square in both themes: many readers cannot read inverted codes.',
      },
    },
  },
  render: () => ({
    props: { modes: ['none', 'eyes', 'all'] },
    template: `
      <div style="display: flex; flex-wrap: wrap; gap: 20px">
        @for (mode of modes; track mode) {
          <ohmyui-qr-code
            size="sm"
            variant="tertiary"
            moduleShape="rounded"
            value="https://ohmyopensource.org"
            [colored]="mode"
            [caption]="'colored: ' + mode"
          />
        }
      </div>
    `,
  }),
};

export const Logo: Story = {
  name: 'Content / Logo',
  parameters: {
    docs: {
      description: {
        story:
          'With `logo` the code takes the error correction `H`, clears the modules under the image and grows to a version with room for it. `logoSize` sets its part of the side, from 0.1 to 0.3.',
      },
    },
  },
  args: {
    logo,
    moduleShape: 'dots',
    eyeShape: 'circle',
    size: 'lg',
    caption: 'OhMyOpenSource!',
  },
};

export const Unframed: Story = {
  name: 'Content / Without frame',
  args: {
    framed: false,
    caption: '',
    downloadable: false,
    copyable: false,
  },
};

export const TooLong: Story = {
  name: 'Content / Text too long',
  parameters: { controls: { disable: true } },
  render: () => ({
    props: { value: 'x'.repeat(3000) },
    template: `<ohmyui-qr-code [value]="value" />`,
  }),
};

/* Variants */
export const Variants: Story = {
  parameters: { controls: { disable: true } },
  render: () => ({
    props: { variants },
    template: `
      <div style="display: flex; flex-wrap: wrap; gap: 20px">
        @for (variant of variants; track variant) {
          <ohmyui-qr-code
            size="sm"
            value="https://ohmyopensource.org"
            [variant]="variant"
            [caption]="variant"
          />
        }
      </div>
    `,
  }),
};

/* Sizes */
export const Sizes: Story = {
  parameters: { controls: { disable: true } },
  render: () => ({
    props: { sizes: ['sm', 'md', 'lg'] },
    template: `
      <div style="display: flex; flex-wrap: wrap; align-items: flex-start; gap: 20px">
        @for (size of sizes; track size) {
          <ohmyui-qr-code
            value="https://ohmyopensource.org"
            [size]="size"
            [caption]="'Size ' + size"
          />
        }
      </div>
    `,
  }),
};

/* Accessibility */
export const Accessibility: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'The code is an image named "QR code: " followed by its text, so screen readers say where it leads; `ariaLabel` replaces the name when the text is not meant to be read. The caption names the whole figure. After a copy or a failed download a live region says what happened, and the copy button says "Copied" for two seconds.',
      },
    },
  },
};
