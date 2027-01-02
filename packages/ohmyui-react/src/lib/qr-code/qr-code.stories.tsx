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
 * @file qr-code.stories.tsx
 * @description Storybook stories of QrCode: shapes of the modules and of the
 * finder patterns, colored parts, a logo, buttons of the page, a text too long,
 * colors, sizes and accessibility.
 */

import { useRef } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { action } from 'storybook/actions';
import { OhmyuiButton } from '../button/button.js';
import {
  OhmyuiQrCode,
  type OhmyuiQrCodeColored,
  type OhmyuiQrCodeEyeShape,
  type OhmyuiQrCodeFormat,
  type OhmyuiQrCodeHandle,
  type OhmyuiQrCodeModuleShape,
  type OhmyuiQrCodeSize,
  type OhmyuiQrCodeVariant,
} from './qr-code.js';

const variants: OhmyuiQrCodeVariant[] = [
  'primary',
  'secondary',
  'tertiary',
  'success',
  'warning',
  'error',
  'info',
  'neutral',
];
const sizes: OhmyuiQrCodeSize[] = ['sm', 'md', 'lg'];
const modes: OhmyuiQrCodeColored[] = ['none', 'eyes', 'all'];
const moduleShapes: OhmyuiQrCodeModuleShape[] = ['square', 'rounded', 'dots'];
const eyeShapes: OhmyuiQrCodeEyeShape[] = ['square', 'rounded', 'circle'];
const formats: OhmyuiQrCodeFormat[] = ['png', 'svg'];
const shapes: [OhmyuiQrCodeModuleShape, OhmyuiQrCodeEyeShape][] = [
  ['square', 'square'],
  ['square', 'rounded'],
  ['rounded', 'rounded'],
  ['rounded', 'circle'],
  ['dots', 'circle'],
  ['dots', 'square'],
];

const website = 'https://ohmyopensource.org';
const tooLong = 'x'.repeat(3000);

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

/** A code with the buttons of the page beside it. */
function HandleExample() {
  const code = useRef<OhmyuiQrCodeHandle>(null);
  return (
    <div
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        gap: 20,
      }}
    >
      <OhmyuiQrCode
        handleRef={code}
        value={website}
        downloadName="ohmyopensource"
        onDownloaded={action('onDownloaded')}
        onCopied={action('onCopied')}
      />
      <div style={{ display: 'grid', gap: 12 }}>
        <OhmyuiButton
          label="Download the PNG"
          onClicked={() => void code.current?.download('png')}
        />
        <OhmyuiButton
          variant="outline"
          label="Download the SVG"
          onClicked={() => void code.current?.download('svg')}
        />
        <OhmyuiButton
          variant="ghost"
          label="Copy the image"
          onClicked={() => void code.current?.copy()}
        />
      </div>
    </div>
  );
}

const row = { display: 'flex', flexWrap: 'wrap', gap: 20 } as const;

const meta: Meta<typeof OhmyuiQrCode> = {
  title: 'Components/QRCode',
  component: OhmyuiQrCode,
  argTypes: {
    errorCorrection: { control: 'select', options: ['L', 'M', 'Q', 'H'] },
    variant: { control: 'select', options: variants },
    colored: { control: 'select', options: modes },
    moduleShape: { control: 'select', options: moduleShapes },
    eyeShape: { control: 'select', options: eyeShapes },
    size: { control: 'select', options: sizes },
    downloadFormat: { control: 'select', options: formats },
    logoSize: { control: { type: 'range', min: 0.1, max: 0.3, step: 0.01 } },
    handleRef: { control: false },
  },
  args: {
    value: website,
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
    onDownloaded: action('onDownloaded'),
    onCopied: action('onCopied'),
  },
};
export default meta;
type Story = StoryObj<typeof meta>;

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
  render: () => (
    <div style={row}>
      {shapes.map(([moduleShape, eyeShape]) => (
        <OhmyuiQrCode
          key={`${moduleShape}-${eyeShape}`}
          size="sm"
          value={website}
          moduleShape={moduleShape}
          eyeShape={eyeShape}
          caption={`${moduleShape} / ${eyeShape}`}
        />
      ))}
    </div>
  ),
};

/* Content */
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
  render: () => (
    <div style={row}>
      {modes.map((colored) => (
        <OhmyuiQrCode
          key={colored}
          size="sm"
          variant="tertiary"
          moduleShape="rounded"
          value={website}
          colored={colored}
          caption={`colored: ${colored}`}
        />
      ))}
    </div>
  ),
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
export const PageButtons: Story = {
  name: 'Content / Buttons of the page',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          '`handleRef` gives the functions that export the code to the buttons of the page: `download(format)`, `copy()`, `toBlob(format)` and `toSvg()`.',
      },
    },
  },
  render: () => <HandleExample />,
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
  render: () => <OhmyuiQrCode value={tooLong} />,
};

/* Variants */
export const Variants: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={row}>
      {variants.map((variant) => (
        <OhmyuiQrCode
          key={variant}
          size="sm"
          value={website}
          variant={variant}
          caption={variant}
        />
      ))}
    </div>
  ),
};

/* Sizes */
export const Sizes: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={{ ...row, alignItems: 'flex-start' }}>
      {sizes.map((size) => (
        <OhmyuiQrCode
          key={size}
          value={website}
          size={size}
          caption={`Size ${size}`}
        />
      ))}
    </div>
  ),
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
