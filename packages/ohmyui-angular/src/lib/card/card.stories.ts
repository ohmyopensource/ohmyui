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
 * @file card.stories.ts
 * @description Storybook stories of CardComponent: variants, paddings,
 * shadows, radii, border, accent bar, stretched height, hover, click and link
 * modes, and the accessibility notes.
 */

import {
  applicationConfig,
  moduleMetadata,
  type Meta,
  type StoryObj,
} from '@storybook/angular';
import { provideRouter, withDisabledInitialNavigation } from '@angular/router';
import { fn } from 'storybook/test';
import { CardComponent } from './card';
import { TextComponent } from '../text/text';

const content = `
  <h3 ohmyuiText variant="h5">Monthly report</h3>
  <p ohmyuiText variant="body-sm" color="muted">
    Cards group related content and actions on a single surface.
  </p>
`;

const cardTemplate = `
  <ohmyui-card
    [variant]="variant" [padding]="padding" [shadow]="shadow" [radius]="radius"
    [stretchHeight]="stretchHeight" [bordered]="bordered" [accentBar]="accentBar"
    [mode]="mode" [clickable]="clickable" [hoverable]="hoverable" [href]="href"
    [target]="target" [ariaLabel]="ariaLabel" (clicked)="clicked($event)"
    style="max-width: 360px"
  >${content}</ohmyui-card>
`;

const meta: Meta<CardComponent> = {
  title: 'Components/Card',
  component: CardComponent,
  decorators: [moduleMetadata({ imports: [TextComponent] })],
  argTypes: {
    variant: {
      control: 'select',
      options: [
        'default',
        'primary',
        'secondary',
        'tertiary',
        'success',
        'warning',
        'error',
        'info',
        'neutral',
      ],
    },
    padding: { control: 'select', options: ['none', 'sm', 'md', 'lg'] },
    shadow: { control: 'select', options: ['none', 'sm', 'md', 'lg'] },
    radius: { control: 'select', options: ['sm', 'md', 'lg'] },
    mode: {
      control: 'select',
      options: ['default', 'link-internal', 'link-external'],
    },
    target: { control: 'select', options: ['_self', '_blank'] },
    stretchHeight: { control: 'boolean' },
    bordered: { control: 'boolean' },
    accentBar: { control: 'boolean' },
    clickable: { control: 'boolean' },
    hoverable: { control: 'boolean' },
    href: { control: 'text' },
    ariaLabel: { control: 'text' },
    clicked: { action: 'clicked' },
  },
  args: {
    variant: 'default',
    padding: 'md',
    shadow: 'md',
    radius: 'md',
    stretchHeight: false,
    bordered: true,
    accentBar: false,
    mode: 'default',
    clickable: false,
    hoverable: false,
    href: '',
    target: '_self',
    ariaLabel: '',
    clicked: fn(),
  },
  render: (args) => ({ props: args, template: cardTemplate }),
};
export default meta;
type Story = StoryObj<CardComponent>;

/* Playground */
export const Playground: Story = {};

/* Variants */
export const Default: Story = { args: { variant: 'default' } };
export const Primary: Story = { args: { variant: 'primary' } };
export const Secondary: Story = { args: { variant: 'secondary' } };
export const Tertiary: Story = { args: { variant: 'tertiary' } };
export const Success: Story = { args: { variant: 'success' } };
export const Warning: Story = { args: { variant: 'warning' } };
export const Error: Story = { args: { variant: 'error' } };
export const Info: Story = { args: { variant: 'info' } };
export const Neutral: Story = { args: { variant: 'neutral' } };

/* Paddings */
export const PaddingNone: Story = {
  name: 'Padding / None',
  args: { padding: 'none' },
};
export const PaddingSmall: Story = {
  name: 'Padding / Small',
  args: { padding: 'sm' },
};
export const PaddingLarge: Story = {
  name: 'Padding / Large',
  args: { padding: 'lg' },
};

/* Shadows */
export const ShadowNone: Story = {
  name: 'Shadow / None',
  args: { shadow: 'none' },
};
export const ShadowSmall: Story = {
  name: 'Shadow / Small',
  args: { shadow: 'sm' },
};
export const ShadowLarge: Story = {
  name: 'Shadow / Large',
  args: { shadow: 'lg' },
};

/* Radii */
export const RadiusSmall: Story = {
  name: 'Radius / Small',
  args: { radius: 'sm' },
};
export const RadiusLarge: Story = {
  name: 'Radius / Large',
  args: { radius: 'lg' },
};

/* Options */
export const Borderless: Story = {
  name: 'Options / Borderless',
  args: { variant: 'primary', bordered: false },
};
export const AccentBar: Story = {
  name: 'Options / Accent bar',
  args: { variant: 'success', accentBar: true },
};
export const StretchHeight: Story = {
  name: 'Options / Stretch height',
  render: (args) => ({
    props: args,
    template: `
      <div style="display: grid; grid-template-columns: repeat(2, 240px); gap: 16px">
        <ohmyui-card [stretchHeight]="true">${content}</ohmyui-card>
        <ohmyui-card [stretchHeight]="true">
          <h3 ohmyuiText variant="h5">Short</h3>
        </ohmyui-card>
      </div>
    `,
  }),
};

/* Interaction */
export const Hoverable: Story = {
  name: 'Interaction / Hoverable',
  args: { variant: 'info', hoverable: true },
};
export const Clickable: Story = {
  name: 'Interaction / Clickable',
  args: {
    variant: 'primary',
    clickable: true,
    ariaLabel: 'Open the monthly report',
  },
};
export const ExternalLink: Story = {
  name: 'Interaction / External link',
  args: {
    variant: 'secondary',
    mode: 'link-external',
    href: 'https://github.com/ohmyopensource',
    target: '_blank',
  },
};
export const InternalLink: Story = {
  name: 'Interaction / Internal link',
  decorators: [
    applicationConfig({
      providers: [provideRouter([], withDisabledInitialNavigation())],
    }),
  ],
  args: {
    variant: 'tertiary',
    mode: 'link-internal',
    href: '/reports?month=11',
  },
};

/* Accessibility */
export const AccessibleClickable: Story = {
  name: 'Accessibility / Clickable card is a button',
  args: {
    clickable: true,
    ariaLabel: 'Open the monthly report',
  },
  parameters: {
    docs: {
      description: {
        story:
          'A clickable card gets `role="button"` and `tabindex="0"`, so it is reachable with Tab and activated with Enter or Space, like a native button. A button exposes its content as plain text, without headings: set `ariaLabel` to describe the action when the content does not.',
      },
    },
  },
};
export const AccessibleLink: Story = {
  name: 'Accessibility / Link card opens a new tab safely',
  args: {
    mode: 'link-external',
    href: 'https://github.com/ohmyopensource',
    target: '_blank',
    ariaLabel: 'OhMyOpenSource on GitHub, opens in a new tab',
  },
  parameters: {
    docs: {
      description: {
        story:
          'A link card renders a real `<a>`, so it keeps the link semantics, the context menu and middle-click. With `target="_blank"` it gets `rel="noopener noreferrer"`. Mention the new tab in `ariaLabel`: screen readers do not announce it.',
      },
    },
  },
};
