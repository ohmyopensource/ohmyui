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
 * @file copy-button.stories.tsx
 * @description Storybook stories of CopyButton: the icon button, the button
 * with its text, next to a text, the looks, colors, sizes, the disabled button
 * and accessibility.
 */

import { Fragment } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { action } from 'storybook/actions';
import {
  OhmyuiCopyButton,
  type OhmyuiCopyButtonAppearance,
  type OhmyuiCopyButtonSize,
  type OhmyuiCopyButtonVariant,
} from './copy-button.js';

const variants: OhmyuiCopyButtonVariant[] = [
  'primary',
  'secondary',
  'tertiary',
  'success',
  'warning',
  'error',
  'info',
  'neutral',
];
const appearances: OhmyuiCopyButtonAppearance[] = [
  'ghost',
  'outline',
  'filled',
];
const sizes: OhmyuiCopyButtonSize[] = ['xs', 'sm', 'md', 'lg'];

const command = 'pnpm add @ohmyopensource/ohmyui-react';
const examples = [
  { label: 'Copy install command', value: command },
  { label: 'Copy student ID', value: 'S-104729' },
];

const meta: Meta<typeof OhmyuiCopyButton> = {
  title: 'Components/CopyButton',
  component: OhmyuiCopyButton,
  argTypes: {
    appearance: { control: 'select', options: appearances },
    variant: { control: 'select', options: variants },
    size: { control: 'select', options: sizes },
    className: { control: false },
  },
  args: {
    value: command,
    label: '',
    copiedLabel: '',
    showLabel: false,
    appearance: 'ghost',
    variant: 'neutral',
    size: 'sm',
    timeout: 2000,
    disabled: false,
    onCopied: action('onCopied'),
    onFailed: action('onFailed'),
  },
};
export default meta;
type Story = StoryObj<typeof meta>;

/* Playground */
export const Playground: Story = {};

/* Content */
export const WithLabel: Story = {
  name: 'Content / With text',
  parameters: {
    docs: {
      description: {
        story:
          'With `showLabel` the text is visible next to the icon and becomes "Copied" for `timeout` milliseconds after a copy.',
      },
    },
  },
  args: { showLabel: true, appearance: 'outline', variant: 'primary' },
};
export const NextToText: Story = {
  name: 'Content / Next to a text',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'A copy button names what it copies with `label`, so that two buttons in the same page are told apart.',
      },
    },
  },
  render: () => (
    <div style={{ display: 'grid', gap: 12, maxWidth: 520 }}>
      {examples.map(({ label, value }) => (
        <div
          key={label}
          style={{ display: 'flex', alignItems: 'center', gap: 8 }}
        >
          <code
            style={{
              flex: 1,
              padding: '8px 12px',
              borderRadius: 10,
              background: 'var(--ohmyui-color-neutral-100)',
            }}
          >
            {value}
          </code>
          <OhmyuiCopyButton label={label} value={value} />
        </div>
      ))}
    </div>
  ),
};

/* Appearances */
export const Appearances: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: 16,
        alignItems: 'center',
      }}
    >
      {appearances.map((appearance) => (
        <Fragment key={appearance}>
          <OhmyuiCopyButton
            variant="primary"
            value="Hello"
            appearance={appearance}
          />
          <OhmyuiCopyButton
            variant="primary"
            value="Hello"
            appearance={appearance}
            showLabel
          />
        </Fragment>
      ))}
    </div>
  ),
};

/* Variants */
export const Variants: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={{ display: 'grid', gap: 12 }}>
      {appearances.map((appearance) => (
        <div
          key={appearance}
          style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}
        >
          {variants.map((variant) => (
            <OhmyuiCopyButton
              key={variant}
              value="Hello"
              showLabel
              label={variant}
              variant={variant}
              appearance={appearance}
            />
          ))}
        </div>
      ))}
    </div>
  ),
};

/* Sizes */
export const Sizes: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: 16,
        alignItems: 'center',
      }}
    >
      {sizes.map((size) => (
        <Fragment key={size}>
          <OhmyuiCopyButton appearance="outline" value="Hello" size={size} />
          <OhmyuiCopyButton
            appearance="outline"
            value="Hello"
            size={size}
            showLabel
          />
        </Fragment>
      ))}
    </div>
  ),
};

/* States */
export const Disabled: Story = {
  name: 'States / Disabled',
  args: { disabled: true, showLabel: true, appearance: 'outline' },
};

/* Accessibility */
export const Accessibility: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'A native `button`. Without `showLabel` its name is `label` ("Copy" by default) and stays the same after a copy; a live region says "Copied to the clipboard", or "Copy failed" when the browser refuses. The result is shown by the icon and the color, and by the text when visible.',
      },
    },
  },
  args: { label: 'Copy install command' },
};
