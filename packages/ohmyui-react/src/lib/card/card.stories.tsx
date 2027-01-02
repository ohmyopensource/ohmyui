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
 * @file card.stories.tsx
 * @description Storybook stories of Card: variants, paddings, shadows, radii,
 * border, accent bar, stretched height, hover, click and link modes, and the
 * accessibility notes. Internal links open with a router that logs the path
 * in the Actions panel.
 */

import type { Meta, StoryObj } from '@storybook/react-vite';
import { action } from 'storybook/actions';
import { OhmyuiRouterProvider } from '../router/router.js';
import { OhmyuiText } from '../text/text.js';
import { OhmyuiCard } from './card.js';

/** Router of the stories: it logs the path instead of opening it. */
const navigate = action('navigate');

const content = (
  <>
    <OhmyuiText as="h3" variant="h5">
      Monthly report
    </OhmyuiText>
    <OhmyuiText as="p" variant="body-sm" color="muted">
      Cards group related content and actions on a single surface.
    </OhmyuiText>
  </>
);

const meta: Meta<typeof OhmyuiCard> = {
  title: 'Components/Card',
  component: OhmyuiCard,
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
    children: { control: false },
  },
  args: { children: content, onClicked: action('onClicked') },
  render: (args) => (
    <OhmyuiRouterProvider navigate={navigate}>
      <div style={{ maxWidth: 360 }}>
        <OhmyuiCard {...args} />
      </div>
    </OhmyuiRouterProvider>
  ),
};
export default meta;
type Story = StoryObj<typeof meta>;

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
  render: () => (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(2, 240px)',
        gap: 16,
      }}
    >
      <OhmyuiCard stretchHeight>{content}</OhmyuiCard>
      <OhmyuiCard stretchHeight>
        <OhmyuiText as="h3" variant="h5">
          Short
        </OhmyuiText>
      </OhmyuiCard>
    </div>
  ),
};

/* Interaction */
export const Hoverable: Story = {
  name: 'Interaction / Hoverable',
  args: { variant: 'info', hoverable: true },
};
export const Clickable: Story = {
  name: 'Interaction / Clickable',
  args: { variant: 'primary', clickable: true },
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
  args: {
    variant: 'tertiary',
    mode: 'link-internal',
    href: '/reports?month=11',
  },
};

/* Accessibility */
export const AccessibleClickable: Story = {
  name: 'Accessibility / Clickable card is a button',
  args: { clickable: true },
  parameters: {
    docs: {
      description: {
        story:
          'A clickable card gets `role="button"` and `tabindex="0"`, so it is reachable with Tab and activated with Enter or Space, like a native button. Its accessible name is its text, read as plain text without headings. Set `ariaLabel` only when the content has no text: a label that leaves out the visible text fails voice control users, who say the words they see.',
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
  },
  parameters: {
    docs: {
      description: {
        story:
          'A link card renders a real `<a>`, so it keeps the link semantics, the context menu and middle-click. With `target="_blank"` it gets `rel="noopener noreferrer"` and, after its text, a note hidden on screen that screen readers read: "(opens in a new tab)".',
      },
    },
  },
};
