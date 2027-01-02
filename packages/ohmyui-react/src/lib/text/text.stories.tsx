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
import { OhmyuiText } from './text.js';

const meta: Meta<typeof OhmyuiText> = {
  title: 'Components/Text',
  component: OhmyuiText,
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
    <OhmyuiText as="div" variant="display">
      Display
    </OhmyuiText>
  ),
};
export const H1: Story = {
  render: () => (
    <OhmyuiText as="h1" variant="h1">
      Heading 1
    </OhmyuiText>
  ),
};
export const H2: Story = {
  render: () => (
    <OhmyuiText as="h2" variant="h2">
      Heading 2
    </OhmyuiText>
  ),
};
export const H3: Story = {
  render: () => (
    <OhmyuiText as="h3" variant="h3">
      Heading 3
    </OhmyuiText>
  ),
};
export const BodyLg: Story = {
  name: 'Body / Large',
  render: () => (
    <OhmyuiText as="p" variant="body-lg">
      Larger body text, for introductions.
    </OhmyuiText>
  ),
};
export const Body: Story = {
  render: () => (
    <OhmyuiText as="p" variant="body">
      Standard body text, for the main content.
    </OhmyuiText>
  ),
};
export const BodySm: Story = {
  name: 'Body / Small',
  render: () => (
    <OhmyuiText as="p" variant="body-sm">
      Smaller body text, for secondary details.
    </OhmyuiText>
  ),
};
export const Caption: Story = {
  render: () => (
    <OhmyuiText as="span" variant="caption">
      Image caption
    </OhmyuiText>
  ),
};
export const Label: Story = {
  render: () => (
    <OhmyuiText as="label" variant="label">
      Username
    </OhmyuiText>
  ),
};
export const Overline: Story = {
  render: () => (
    <OhmyuiText as="span" variant="overline">
      New
    </OhmyuiText>
  ),
};
export const Code: Story = {
  render: () => (
    <OhmyuiText as="span" variant="code">
      npm install @ohmyopensource/ohmyui-react
    </OhmyuiText>
  ),
};
export const Blockquote: Story = {
  render: () => (
    <OhmyuiText as="blockquote" variant="blockquote">
      {'"A good design system goes unnoticed."'}
    </OhmyuiText>
  ),
};

/* Colors */
export const ColorPrimary: Story = {
  name: 'Color / Primary',
  render: () => (
    <OhmyuiText as="p" variant="h3" color="primary">
      Primary text
    </OhmyuiText>
  ),
};
export const ColorError: Story = {
  name: 'Color / Error',
  render: () => (
    <OhmyuiText as="p" variant="body" color="error">
      This field is required.
    </OhmyuiText>
  ),
};
export const ColorMuted: Story = {
  name: 'Color / Muted',
  render: () => (
    <OhmyuiText as="p" variant="body" color="muted">
      Secondary, less prominent text.
    </OhmyuiText>
  ),
};

/* Modifiers */
export const Gradient: Story = {
  render: () => (
    <OhmyuiText as="h1" variant="display" gradient>
      Gradient text
    </OhmyuiText>
  ),
};
export const GradientColors: Story = {
  name: 'Gradient / Colors',
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      <OhmyuiText as="p" variant="h3" gradient>
        Primary
      </OhmyuiText>
      <OhmyuiText as="p" variant="h3" gradient color="secondary">
        Secondary
      </OhmyuiText>
      <OhmyuiText as="p" variant="h3" gradient color="tertiary">
        Tertiary
      </OhmyuiText>
      <OhmyuiText as="p" variant="h3" gradient color="success">
        Success
      </OhmyuiText>
      <OhmyuiText as="p" variant="h3" gradient color="warning">
        Warning
      </OhmyuiText>
      <OhmyuiText as="p" variant="h3" gradient color="error">
        Error
      </OhmyuiText>
      <OhmyuiText as="p" variant="h3" gradient color="info">
        Info
      </OhmyuiText>
    </div>
  ),
};
export const Truncate: Story = {
  render: () => (
    <div style={{ width: 200 }}>
      <OhmyuiText as="p" variant="body" truncate>
        This is a very long text that is truncated with an ellipsis.
      </OhmyuiText>
    </div>
  ),
};
export const LineClamp: Story = {
  name: 'Line clamp (3 lines)',
  render: () => (
    <div style={{ width: 300 }}>
      <OhmyuiText as="p" variant="body" lineClamp={3}>
        Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod
        tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim
        veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea
        commodo consequat.
      </OhmyuiText>
    </div>
  ),
};

/* Accessibility */
export const AccessibleSemanticTags: Story = {
  name: 'Accessibility / Real semantic tags, not divs everywhere',
  render: () => (
    <>
      <OhmyuiText as="h2" variant="h2">
        Section title
      </OhmyuiText>
      <OhmyuiText as="p" variant="body">
        {
          'The component styles the HTML tag you choose: it stays a real <h2>, not a <div> with CSS that looks like a heading.'
        }
      </OhmyuiText>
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
