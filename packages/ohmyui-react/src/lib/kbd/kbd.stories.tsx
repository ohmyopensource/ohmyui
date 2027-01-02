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
import { OhmyuiKbd, type OhmyuiKbdSize, type OhmyuiKbdVariant } from './kbd.js';

const variants: OhmyuiKbdVariant[] = [
  'primary',
  'secondary',
  'tertiary',
  'success',
  'warning',
  'error',
  'info',
  'neutral',
];
const sizes: OhmyuiKbdSize[] = ['xs', 'sm', 'md', 'lg'];

const meta: Meta<typeof OhmyuiKbd> = {
  title: 'Components/Kbd',
  component: OhmyuiKbd,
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
      <OhmyuiKbd>Esc</OhmyuiKbd>
      <OhmyuiKbd>Enter</OhmyuiKbd>
      <OhmyuiKbd>Tab</OhmyuiKbd>
      <OhmyuiKbd>A</OhmyuiKbd>
    </div>
  ),
};
export const Combinations: Story = {
  name: 'Keys / Combinations',
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={{ display: 'grid', gap: 12, justifyItems: 'start' }}>
      <OhmyuiKbd keys={['Ctrl', 'C']} />
      <OhmyuiKbd keys={['Ctrl', 'Shift', 'P']} />
      <OhmyuiKbd keys={['Alt', 'Tab']} />
      <OhmyuiKbd keys={['G', 'D']} separator="then" />
    </div>
  ),
};

/* Variants */
export const Variants: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
      {variants.map((variant) => (
        <OhmyuiKbd key={variant} variant={variant}>
          {variant}
        </OhmyuiKbd>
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
        <OhmyuiKbd key={size} size={size} keys={['Ctrl', 'K']} />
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
      Press <OhmyuiKbd size="sm" keys={['Ctrl', 'K']} /> to open the search,
      then <OhmyuiKbd size="sm">Enter</OhmyuiKbd> to go to the first result or{' '}
      <OhmyuiKbd size="sm">Esc</OhmyuiKbd> to close it.
    </p>
  ),
};

/* Accessibility */
export const Accessibility: Story = {
  name: 'Accessibility / Keyboard input',
  render: () => (
    <p style={{ margin: 0 }}>
      Save with <OhmyuiKbd keys={['Ctrl', 'S']} />.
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
