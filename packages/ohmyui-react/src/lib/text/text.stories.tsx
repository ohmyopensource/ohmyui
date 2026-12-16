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
 * @file text.stories.tsx
 * @description Storybook stories of Text: typography variants, colors,
 * modifiers and the accessibility notes.
 */

import type { Meta, StoryObj } from '@storybook/react-vite';
import { Text } from './text.js';

const meta: Meta<typeof Text> = {
  title: 'Components/Text',
  component: Text,
  argTypes: {
    as: {
      control: 'select',
      options: [
        'h1',
        'h2',
        'h3',
        'h4',
        'h5',
        'h6',
        'p',
        'span',
        'small',
        'label',
        'strong',
        'em',
        'blockquote',
        'div',
      ],
    },
    variant: {
      control: 'select',
      options: [
        'display',
        'h1',
        'h2',
        'h3',
        'h4',
        'h5',
        'h6',
        'body-lg',
        'body',
        'body-sm',
        'caption',
        'label',
        'overline',
        'code',
        'blockquote',
      ],
    },
    color: {
      control: 'select',
      options: [
        'default',
        'muted',
        'subtle',
        'primary',
        'secondary',
        'tertiary',
        'success',
        'warning',
        'error',
        'info',
        'white',
        'inherit',
      ],
    },
    weight: {
      control: 'select',
      options: ['', 'normal', 'medium', 'semibold', 'bold', 'extrabold'],
    },
    align: {
      control: 'select',
      options: ['', 'left', 'center', 'right', 'justify'],
    },
    italic: { control: 'boolean' },
    underline: { control: 'boolean' },
    truncate: { control: 'boolean' },
    noWrap: { control: 'boolean' },
    gradient: { control: 'boolean' },
    lineClamp: { control: 'number' },
    children: { control: 'text' },
  },
};
export default meta;
type Story = StoryObj<typeof meta>;

/* Playground */
export const Playground: Story = {
  args: {
    as: 'p',
    variant: 'body',
    color: 'default',
    children:
      'The OhMyUI! design system provides consistent tokens and components for Angular, React and Flutter.',
  },
};

/* Variants */
export const Display: Story = {
  render: () => (
    <Text as="div" variant="display">
      Display
    </Text>
  ),
};
export const H1: Story = {
  render: () => (
    <Text as="h1" variant="h1">
      Heading 1
    </Text>
  ),
};
export const H2: Story = {
  render: () => (
    <Text as="h2" variant="h2">
      Heading 2
    </Text>
  ),
};
export const H3: Story = {
  render: () => (
    <Text as="h3" variant="h3">
      Heading 3
    </Text>
  ),
};
export const BodyLg: Story = {
  name: 'Body / Large',
  render: () => (
    <Text as="p" variant="body-lg">
      Larger body text, for introductions.
    </Text>
  ),
};
export const Body: Story = {
  render: () => (
    <Text as="p" variant="body">
      Standard body text, for the main content.
    </Text>
  ),
};
export const BodySm: Story = {
  name: 'Body / Small',
  render: () => (
    <Text as="p" variant="body-sm">
      Smaller body text, for secondary details.
    </Text>
  ),
};
export const Caption: Story = {
  render: () => (
    <Text as="span" variant="caption">
      Image caption
    </Text>
  ),
};
export const Label: Story = {
  render: () => (
    <Text as="label" variant="label">
      Username
    </Text>
  ),
};
export const Overline: Story = {
  render: () => (
    <Text as="span" variant="overline">
      New
    </Text>
  ),
};
export const Code: Story = {
  render: () => (
    <Text as="span" variant="code">
      npm install @ohmyopensource/ohmyui-react
    </Text>
  ),
};
export const Blockquote: Story = {
  render: () => (
    <Text as="blockquote" variant="blockquote">
      {'"A good design system goes unnoticed."'}
    </Text>
  ),
};

/* Colors */
export const ColorPrimary: Story = {
  name: 'Color / Primary',
  render: () => (
    <Text as="p" variant="h3" color="primary">
      Primary text
    </Text>
  ),
};
export const ColorError: Story = {
  name: 'Color / Error',
  render: () => (
    <Text as="p" variant="body" color="error">
      This field is required.
    </Text>
  ),
};
export const ColorMuted: Story = {
  name: 'Color / Muted',
  render: () => (
    <Text as="p" variant="body" color="muted">
      Secondary, less prominent text.
    </Text>
  ),
};

/* Modifiers */
export const Gradient: Story = {
  render: () => (
    <Text as="h1" variant="display" gradient>
      Gradient text
    </Text>
  ),
};
export const GradientColors: Story = {
  name: 'Gradient / Colors',
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      <Text as="p" variant="h3" gradient>
        Primary
      </Text>
      <Text as="p" variant="h3" gradient color="secondary">
        Secondary
      </Text>
      <Text as="p" variant="h3" gradient color="tertiary">
        Tertiary
      </Text>
      <Text as="p" variant="h3" gradient color="success">
        Success
      </Text>
      <Text as="p" variant="h3" gradient color="warning">
        Warning
      </Text>
      <Text as="p" variant="h3" gradient color="error">
        Error
      </Text>
      <Text as="p" variant="h3" gradient color="info">
        Info
      </Text>
    </div>
  ),
};
export const Truncate: Story = {
  render: () => (
    <div style={{ width: 200 }}>
      <Text as="p" variant="body" truncate>
        This is a very long text that is truncated with an ellipsis.
      </Text>
    </div>
  ),
};
export const LineClamp: Story = {
  name: 'Line clamp (3 lines)',
  render: () => (
    <div style={{ width: 300 }}>
      <Text as="p" variant="body" lineClamp={3}>
        Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod
        tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim
        veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea
        commodo consequat.
      </Text>
    </div>
  ),
};

/* Accessibility */
export const AccessibleSemanticTags: Story = {
  name: 'Accessibility / Real semantic tags, not divs everywhere',
  render: () => (
    <>
      <Text as="h2" variant="h2">
        Section title
      </Text>
      <Text as="p" variant="body">
        {
          'The component styles the HTML tag you choose: it stays a real <h2>, not a <div> with CSS that looks like a heading.'
        }
      </Text>
    </>
  ),
  parameters: {
    docs: {
      description: {
        story:
          'The `as` prop chooses the element: `h1` to `h6`, `p`, `span`, `label`, `blockquote` and the other elements of text. This keeps the real HTML semantics, such as the heading structure that screen readers and search engines use, instead of generic `<div>` elements that only look like headings.',
      },
    },
  },
};
