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
 * @file embed.stories.ts
 * @description Storybook stories of EmbedComponent: the playground, the
 * frames, the aspect ratios, a fixed height, the sandbox, the unavailable
 * content and the accessibility notes.
 */

import type { Meta, StoryObj } from '@storybook/angular-vite';
import { componentWrapperDecorator } from '@storybook/angular-vite';
import { fn } from 'storybook/test';
import { EmbedComponent } from './embed';

const ROME =
  'https://www.openstreetmap.org/export/embed.html?bbox=12.4,41.8,12.6,42.0&layer=mapnik';
const MILAN =
  'https://www.openstreetmap.org/export/embed.html?bbox=9.1,45.4,9.3,45.6&layer=mapnik';

const meta: Meta<EmbedComponent> = {
  title: 'Components/Embed',
  component: EmbedComponent,
  argTypes: {
    src: { control: 'text' },
    title: { control: 'text' },
    shape: { control: 'select', options: ['square', 'rounded'] },
    ratio: {
      control: 'select',
      options: ['1/1', '4/3', '3/2', '16/9', '3/4', 'auto'],
    },
    shadow: { control: 'select', options: ['none', 'sm', 'md', 'lg'] },
    bordered: { control: 'boolean' },
    sandbox: {
      control: 'select',
      options: ['strict', 'safe', 'forms', 'popups', 'full', 'none'],
    },
    allowCamera: { control: 'boolean' },
    allowMicrophone: { control: 'boolean' },
    allowFullscreen: { control: 'boolean' },
    allowAutoplay: { control: 'boolean' },
    height: { control: { type: 'number', min: 0, step: 20 } },
    lazy: { control: 'boolean' },
    errorMessage: { control: 'text' },
    loaded: { action: 'loaded' },
    failed: { action: 'failed' },
  },
  args: {
    src: ROME,
    title: 'Map of Rome',
    shape: 'rounded',
    ratio: '16/9',
    shadow: 'none',
    bordered: true,
    sandbox: 'safe',
    allowCamera: false,
    allowMicrophone: false,
    allowFullscreen: true,
    allowAutoplay: false,
    height: 0,
    lazy: true,
    errorMessage: '',
    loaded: fn(),
    failed: fn(),
  },
  decorators: [
    componentWrapperDecorator(
      (story) => `<div style="max-width: 560px">${story}</div>`,
    ),
  ],
};
export default meta;
type Story = StoryObj<EmbedComponent>;

/* Playground */
export const Playground: Story = {};

/* Frames */
export const Frames: Story = {
  parameters: { controls: { disable: true } },
  render: () => ({
    props: { src: MILAN },
    template: `
      <div style="display: grid; gap: 24px; padding: 8px">
        <ohmyui-embed [src]="src" title="Map of Milan, bordered" />
        <ohmyui-embed [src]="src" title="Map of Milan, with a shadow" [bordered]="false" shadow="lg" />
        <ohmyui-embed [src]="src" title="Map of Milan, square" shape="square" />
      </div>
    `,
  }),
};

/* Ratios */
export const Ratios: Story = {
  parameters: { controls: { disable: true } },
  render: () => ({
    props: { src: ROME, ratios: ['1/1', '4/3', '3/2', '16/9'] },
    template: `
      <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 16px; align-items: start">
        @for (ratio of ratios; track ratio) {
          <ohmyui-embed [src]="src" [title]="'Map of Rome, ' + ratio" [ratio]="ratio" />
        }
      </div>
    `,
  }),
};

export const FixedHeight: Story = {
  name: 'Content / Fixed height',
  args: { src: MILAN, title: 'Map of Milan', height: 240 },
};

/* Behavior */
export const Sandbox: Story = {
  name: 'Behavior / Sandbox',
  args: { sandbox: 'strict' },
  parameters: {
    docs: {
      description: {
        story:
          '`sandbox` sets what the embedded page may do: `strict` blocks scripts, so most maps and players stop working; `safe` (the default) lets the page run scripts with its own origin; `forms` and `popups` also let it send forms or open windows; `full` allows navigating the whole page too; `none` removes the sandbox and should be used only with trusted pages. Camera, microphone, fullscreen and autoplay are asked for separately.',
      },
    },
  },
};

/* States */
export const Unavailable: Story = {
  name: 'State / Unavailable',
  args: { src: 'javascript:alert(1)', title: 'Unsafe address' },
  parameters: {
    docs: {
      description: {
        story:
          'Only `http` and `https` addresses are embedded. Any other address, or a page that fails to load, shows the message; for a page that fails to load, a link opens it in a new tab.',
      },
    },
  },
};

/* Accessibility */
export const Accessibility: Story = {
  name: 'Accessibility / Frame title',
  parameters: {
    docs: {
      description: {
        story:
          'Give every embed a `title` that says what it shows, such as "Map of Rome": screen readers announce it when they reach the frame. Without a title the frame is named "Embedded content". The spinner is hidden from screen readers.',
      },
    },
  },
};
