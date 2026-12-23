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
 * @file copy-button.stories.ts
 * @description Storybook stories of CopyButtonComponent: the icon button,
 * the button with its text, next to a field, the looks, colors, sizes, the
 * disabled button and accessibility.
 */

import type { Meta, StoryObj } from '@storybook/angular-vite';
import { fn } from 'storybook/test';
import { CopyButtonComponent } from './copy-button';
import type {
  CopyButtonAppearance,
  CopyButtonSize,
  CopyButtonVariant,
} from './copy-button';

const variants: CopyButtonVariant[] = [
  'primary',
  'secondary',
  'tertiary',
  'success',
  'warning',
  'error',
  'info',
  'neutral',
];
const appearances: CopyButtonAppearance[] = ['ghost', 'outline', 'filled'];
const sizes: CopyButtonSize[] = ['xs', 'sm', 'md', 'lg'];

const meta: Meta<CopyButtonComponent> = {
  title: 'Components/CopyButton',
  component: CopyButtonComponent,
  argTypes: {
    appearance: { control: 'select', options: appearances },
    variant: { control: 'select', options: variants },
    size: { control: 'select', options: sizes },
    copied: { action: 'copied' },
    failed: { action: 'failed' },
  },
  args: {
    value: 'pnpm add @ohmyopensource/ohmyui-angular',
    label: '',
    copiedLabel: '',
    showLabel: false,
    appearance: 'ghost',
    variant: 'neutral',
    size: 'sm',
    timeout: 2000,
    disabled: false,
    copied: fn(),
    failed: fn(),
  },
};
export default meta;
type Story = StoryObj<CopyButtonComponent>;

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
  render: () => ({
    template: `
      <div style="display: grid; gap: 12px; max-width: 520px; font-family: var(--ohmyui-font-family-body)">
        <div style="display: flex; align-items: center; gap: 8px">
          <code style="flex: 1; padding: 8px 12px; border-radius: 10px; background: var(--ohmyui-color-neutral-100)">pnpm add &#64;ohmyopensource/ohmyui-angular</code>
          <ohmyui-copy-button label="Copy install command" value="pnpm add @ohmyopensource/ohmyui-angular" />
        </div>
        <div style="display: flex; align-items: center; gap: 8px">
          <code style="flex: 1; padding: 8px 12px; border-radius: 10px; background: var(--ohmyui-color-neutral-100)">S-104729</code>
          <ohmyui-copy-button label="Copy student ID" value="S-104729" />
        </div>
      </div>
    `,
  }),
};

/* Appearances */
export const Appearances: Story = {
  parameters: { controls: { disable: true } },
  render: () => ({
    props: { appearances },
    template: `
      <div style="display: flex; flex-wrap: wrap; gap: 16px; align-items: center">
        @for (appearance of appearances; track appearance) {
          <ohmyui-copy-button variant="primary" value="Hello" [appearance]="appearance" />
          <ohmyui-copy-button variant="primary" value="Hello" [appearance]="appearance" [showLabel]="true" />
        }
      </div>
    `,
  }),
};

/* Variants */
export const Variants: Story = {
  parameters: { controls: { disable: true } },
  render: () => ({
    props: { variants, appearances },
    template: `
      <div style="display: grid; gap: 12px">
        @for (appearance of appearances; track appearance) {
          <div style="display: flex; flex-wrap: wrap; gap: 12px">
            @for (variant of variants; track variant) {
              <ohmyui-copy-button value="Hello" [showLabel]="true" [label]="variant" [variant]="variant" [appearance]="appearance" />
            }
          </div>
        }
      </div>
    `,
  }),
};

/* Sizes */
export const Sizes: Story = {
  parameters: { controls: { disable: true } },
  render: () => ({
    props: { sizes },
    template: `
      <div style="display: flex; flex-wrap: wrap; gap: 16px; align-items: center">
        @for (size of sizes; track size) {
          <ohmyui-copy-button appearance="outline" value="Hello" [size]="size" />
          <ohmyui-copy-button appearance="outline" value="Hello" [size]="size" [showLabel]="true" />
        }
      </div>
    `,
  }),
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
