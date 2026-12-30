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
 * @file kbd.stories.tsx
 * @description Storybook stories of Kbd: one key, combinations of keys, the
 * colors, the sizes, keys inside a sentence, and the accessibility notes.
 */

import type { Meta, StoryObj } from '@storybook/react-vite';
import { Kbd, type KbdSize, type KbdVariant } from './kbd.js';

const variants: KbdVariant[] = [
  'primary',
  'secondary',
  'tertiary',
  'success',
  'warning',
  'error',
  'info',
  'neutral',
];
const sizes: KbdSize[] = ['xs', 'sm', 'md', 'lg'];

const meta: Meta<typeof Kbd> = {
  title: 'Components/Kbd',
  component: Kbd,
  argTypes: {
    keys: { control: 'object' },
    separator: { control: 'text' },
    variant: { control: 'select', options: variants },
    size: { control: 'select', options: sizes },
  },
  args: {
    keys: ['Ctrl', 'K'],
    separator: '+',
    variant: 'neutral',
    size: 'md',
  },
};
export default meta;
type Story = StoryObj<typeof meta>;

/* Playground */
export const Playground: Story = {};

/* Keys */
export const SingleKey: Story = {
  name: 'Keys / Single key',
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={{ display: 'flex', gap: 8 }}>
      <Kbd>Esc</Kbd>
      <Kbd>Enter</Kbd>
      <Kbd>Tab</Kbd>
      <Kbd>A</Kbd>
    </div>
  ),
};
export const Combinations: Story = {
  name: 'Keys / Combinations',
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={{ display: 'grid', gap: 12, justifyItems: 'start' }}>
      <Kbd keys={['Ctrl', 'C']} />
      <Kbd keys={['Ctrl', 'Shift', 'P']} />
      <Kbd keys={['Alt', 'Tab']} />
      <Kbd keys={['G', 'D']} separator="then" />
    </div>
  ),
};

/* Variants */
export const Variants: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
      {variants.map((variant) => (
        <Kbd key={variant} variant={variant}>
          {variant}
        </Kbd>
      ))}
    </div>
  ),
};

/* Sizes */
export const Sizes: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
      {sizes.map((size) => (
        <Kbd key={size} size={size} keys={['Ctrl', 'K']} />
      ))}
    </div>
  ),
};

/* In text */
export const InText: Story = {
  name: 'In text',
  parameters: { controls: { disable: true } },
  render: () => (
    <p style={{ margin: 0, maxWidth: 480, lineHeight: 1.8 }}>
      Press <Kbd size="sm" keys={['Ctrl', 'K']} /> to open the search, then{' '}
      <Kbd size="sm">Enter</Kbd> to go to the first result or{' '}
      <Kbd size="sm">Esc</Kbd> to close it.
    </p>
  ),
};

/* Accessibility */
export const Accessibility: Story = {
  name: 'Accessibility / Keyboard input',
  render: () => (
    <p style={{ margin: 0 }}>
      Save with <Kbd keys={['Ctrl', 'S']} />.
    </p>
  ),
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'The keys are `kbd` elements, the HTML element for keyboard input: a combination is a `kbd` that contains one `kbd` for each key, as the HTML standard describes. Screen readers read the text of the keys and of the separator ("Ctrl plus S"), so write the names of the keys as words (`Ctrl`, `Shift`, `Enter`) rather than only as symbols, which not every screen reader reads.',
      },
    },
  },
};
