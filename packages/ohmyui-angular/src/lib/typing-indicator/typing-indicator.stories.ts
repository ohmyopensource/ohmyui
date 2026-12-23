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
 * @file typing-indicator.stories.ts
 * @description Storybook stories of TypingIndicatorComponent: who is
 * writing, the bubble and the dots alone, the colors and the sizes, the
 * indicator that starts and stops, and accessibility.
 */

import type { Meta, StoryObj } from '@storybook/angular-vite';
import { moduleMetadata } from '@storybook/angular-vite';
import { ButtonComponent } from '../button/button';
import { TypingIndicatorComponent } from './typing-indicator';
import type {
  TypingIndicatorAppearance,
  TypingIndicatorSize,
  TypingIndicatorVariant,
} from './typing-indicator';

const variants: TypingIndicatorVariant[] = [
  'primary',
  'secondary',
  'tertiary',
  'success',
  'warning',
  'error',
  'info',
  'neutral',
];
const appearances: TypingIndicatorAppearance[] = ['bubble', 'plain'];
const sizes: TypingIndicatorSize[] = ['sm', 'md', 'lg'];

const meta: Meta<TypingIndicatorComponent> = {
  title: 'Components/TypingIndicator',
  component: TypingIndicatorComponent,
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
type Story = StoryObj<TypingIndicatorComponent>;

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
  render: () => ({
    props: {
      groups: [[], ['Luca'], ['Luca', 'Anna'], ['Luca', 'Anna', 'Marco']],
    },
    template: `
      <div style="display: grid; gap: 12px">
        @for (names of groups; track $index) {
          <ohmyui-typing-indicator [names]="names" />
        }
      </div>
    `,
  }),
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
  render: () => ({
    template: `
      <div style="display: grid; gap: 12px">
        <ohmyui-typing-indicator appearance="bubble" [names]="['Luca']" />
        <ohmyui-typing-indicator appearance="bubble" [names]="['Luca']" [showText]="false" />
        <ohmyui-typing-indicator appearance="plain" [names]="['Luca', 'Anna']" />
      </div>
    `,
  }),
};

/* Variants */
export const Variants: Story = {
  parameters: { controls: { disable: true } },
  render: () => ({
    props: { variants },
    template: `
      <div style="display: grid; gap: 12px">
        @for (variant of variants; track variant) {
          <ohmyui-typing-indicator [variant]="variant" [names]="[variant]" />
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
      <div style="display: grid; gap: 12px">
        @for (size of sizes; track size) {
          <ohmyui-typing-indicator [size]="size" [names]="['Luca']" />
        }
      </div>
    `,
  }),
};

/* States */
export const StartsAndStops: Story = {
  name: 'States / Starts and stops',
  decorators: [moduleMetadata({ imports: [ButtonComponent] })],
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'The indicator stays in the page and `active` changes, so screen readers say the text each time someone starts writing. When nobody writes it takes no room.',
      },
    },
  },
  render: () => ({
    props: { active: false },
    template: `
      <div style="display: grid; gap: 12px; justify-items: start">
        <ohmyui-button
          size="sm"
          variant="outline"
          [label]="active ? 'Anna stops writing' : 'Anna starts writing'"
          (clicked)="active = !active"
        />
        <ohmyui-typing-indicator [active]="active" [names]="['Anna']" />
      </div>
    `,
  }),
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
