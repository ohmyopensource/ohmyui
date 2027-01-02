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
 * @file typing-indicator.stories.tsx
 * @description Storybook stories of TypingIndicator: who is writing, the bubble
 * and the dots alone, the colors and the sizes, the indicator that starts and
 * stops, and accessibility.
 */

import { useState, type CSSProperties } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { OhmyuiButton } from '../button/button.js';
import {
  OhmyuiTypingIndicator,
  type OhmyuiTypingIndicatorAppearance,
  type OhmyuiTypingIndicatorSize,
  type OhmyuiTypingIndicatorVariant,
} from './typing-indicator.js';

const variants: OhmyuiTypingIndicatorVariant[] = [
  'primary',
  'secondary',
  'tertiary',
  'success',
  'warning',
  'error',
  'info',
  'neutral',
];
const appearances: OhmyuiTypingIndicatorAppearance[] = ['bubble', 'plain'];
const sizes: OhmyuiTypingIndicatorSize[] = ['sm', 'md', 'lg'];
const groups = [[], ['Luca'], ['Luca', 'Anna'], ['Luca', 'Anna', 'Marco']];

const column: CSSProperties = { display: 'grid', gap: 12 };

/** Indicator that a button starts and stops. */
function StartAndStop() {
  const [active, setActive] = useState(false);
  return (
    <div style={{ ...column, justifyItems: 'start' }}>
      <OhmyuiButton
        size="sm"
        variant="outline"
        label={active ? 'Anna stops writing' : 'Anna starts writing'}
        onClicked={() => setActive(!active)}
      />
      <OhmyuiTypingIndicator active={active} names={['Anna']} />
    </div>
  );
}

const meta: Meta<typeof OhmyuiTypingIndicator> = {
  title: 'Components/TypingIndicator',
  component: OhmyuiTypingIndicator,
  argTypes: {
    appearance: { control: 'select', options: appearances },
    variant: { control: 'select', options: variants },
    size: { control: 'select', options: sizes },
  },
  args: {
    active: true,
    names: ['Luca'],
    showText: true,
    appearance: 'bubble',
    variant: 'primary',
    size: 'md',
  },
};
export default meta;
type Story = StoryObj<typeof meta>;

/* Playground */
export const Playground: Story = {};

/* Content */
export const WhoIsWriting: Story = {
  name: 'Content / Who is writing',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'The text names one or two people, counts three or more, and says "Someone is typing" without `names`.',
      },
    },
  },
  render: () => (
    <div style={column}>
      {groups.map((names) => (
        <OhmyuiTypingIndicator key={names.length} names={names} />
      ))}
    </div>
  ),
};

/* Appearances */
export const Appearances: Story = {
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'The bubble has the shape of an incoming message, for the end of a conversation; the dots alone fit a line under the field where a message is written. With `showText` set to false only the dots show, and screen readers still read the text.',
      },
    },
  },
  render: () => (
    <div style={column}>
      <OhmyuiTypingIndicator appearance="bubble" names={['Luca']} />
      <OhmyuiTypingIndicator
        appearance="bubble"
        names={['Luca']}
        showText={false}
      />
      <OhmyuiTypingIndicator appearance="plain" names={['Luca', 'Anna']} />
    </div>
  ),
};

/* Variants */
export const Variants: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={column}>
      {variants.map((variant) => (
        <OhmyuiTypingIndicator
          key={variant}
          variant={variant}
          names={[variant]}
        />
      ))}
    </div>
  ),
};

/* Sizes */
export const Sizes: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={column}>
      {sizes.map((size) => (
        <OhmyuiTypingIndicator key={size} size={size} names={['Luca']} />
      ))}
    </div>
  ),
};

/* States */
export const StartsAndStops: Story = {
  name: 'States / Starts and stops',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'The indicator stays in the page and `active` changes, so screen readers say the text each time someone starts writing. When nobody writes it takes no room.',
      },
    },
  },
  render: () => <StartAndStop />,
};

/* Accessibility */
export const Accessibility: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'A live region (`role="status"`) that is in the page also when nobody writes, so the text is read when someone starts. The dots are hidden from screen readers; with less motion they fade without moving.',
      },
    },
  },
  args: { names: ['Luca', 'Anna'] },
};
