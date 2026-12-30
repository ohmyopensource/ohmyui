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
 * @file kbd.stories.ts
 * @description Storybook stories of KbdComponent: one key, combinations of
 * keys, the colors, the sizes, keys inside a sentence, and the accessibility
 * notes.
 */

import type { Meta, StoryObj } from '@storybook/angular-vite';
import { KbdComponent } from './kbd';

const meta: Meta<KbdComponent> = {
  title: 'Components/Kbd',
  component: KbdComponent,
  argTypes: {
    keys: { control: 'object' },
    separator: { control: 'text' },
    variant: {
      control: 'select',
      options: [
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
    size: { control: 'select', options: ['xs', 'sm', 'md', 'lg'] },
  },
  args: {
    keys: ['Ctrl', 'K'],
    separator: '+',
    variant: 'neutral',
    size: 'md',
  },
  render: (args) => ({
    props: args,
    template: `
      <ohmyui-kbd
        [keys]="keys" [separator]="separator" [variant]="variant" [size]="size"
      />
    `,
  }),
};
export default meta;
type Story = StoryObj<KbdComponent>;

/* Playground */
export const Playground: Story = {};

/* Keys */
export const SingleKey: Story = {
  name: 'Keys / Single key',
  render: () => ({
    template: `
      <div style="display: flex; gap: 8px">
        <ohmyui-kbd>Esc</ohmyui-kbd>
        <ohmyui-kbd>Enter</ohmyui-kbd>
        <ohmyui-kbd>Tab</ohmyui-kbd>
        <ohmyui-kbd>A</ohmyui-kbd>
      </div>
    `,
  }),
};
export const Combinations: Story = {
  name: 'Keys / Combinations',
  render: () => ({
    template: `
      <div style="display: grid; gap: 12px; justify-items: start">
        <ohmyui-kbd [keys]="['Ctrl', 'C']" />
        <ohmyui-kbd [keys]="['Ctrl', 'Shift', 'P']" />
        <ohmyui-kbd [keys]="['Alt', 'Tab']" />
        <ohmyui-kbd [keys]="['G', 'D']" separator="then" />
      </div>
    `,
  }),
};

/* Variants */
export const Variants: Story = {
  render: () => ({
    template: `
      <div style="display: flex; flex-wrap: wrap; gap: 12px">
        <ohmyui-kbd variant="primary">Primary</ohmyui-kbd>
        <ohmyui-kbd variant="secondary">Secondary</ohmyui-kbd>
        <ohmyui-kbd variant="tertiary">Tertiary</ohmyui-kbd>
        <ohmyui-kbd variant="success">Success</ohmyui-kbd>
        <ohmyui-kbd variant="warning">Warning</ohmyui-kbd>
        <ohmyui-kbd variant="error">Error</ohmyui-kbd>
        <ohmyui-kbd variant="info">Info</ohmyui-kbd>
        <ohmyui-kbd variant="neutral">Neutral</ohmyui-kbd>
      </div>
    `,
  }),
};

/* Sizes */
export const Sizes: Story = {
  render: () => ({
    template: `
      <div style="display: flex; align-items: center; gap: 16px">
        <ohmyui-kbd size="xs" [keys]="['Ctrl', 'K']" />
        <ohmyui-kbd size="sm" [keys]="['Ctrl', 'K']" />
        <ohmyui-kbd size="md" [keys]="['Ctrl', 'K']" />
        <ohmyui-kbd size="lg" [keys]="['Ctrl', 'K']" />
      </div>
    `,
  }),
};

/* In text */
export const InText: Story = {
  name: 'In text',
  render: () => ({
    template: `
      <p style="margin: 0; max-width: 480px; line-height: 1.8">
        Press <ohmyui-kbd size="sm" [keys]="['Ctrl', 'K']" /> to open the
        search, then <ohmyui-kbd size="sm">Enter</ohmyui-kbd> to go to the
        first result or <ohmyui-kbd size="sm">Esc</ohmyui-kbd> to close it.
      </p>
    `,
  }),
};

/* Accessibility */
export const Accessibility: Story = {
  name: 'Accessibility / Keyboard input',
  render: () => ({
    template: `
      <p style="margin: 0">
        Save with <ohmyui-kbd [keys]="['Ctrl', 'S']" />.
      </p>
    `,
  }),
  parameters: {
    docs: {
      description: {
        story:
          'The keys are `kbd` elements, the HTML element for keyboard input: a combination is a `kbd` that contains one `kbd` for each key, as the HTML standard describes. Screen readers read the text of the keys and of the separator ("Ctrl plus S"), so write the names of the keys as words (`Ctrl`, `Shift`, `Enter`) rather than only as symbols, which not every screen reader reads.',
      },
    },
  },
};
