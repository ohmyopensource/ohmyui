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
 * @file reactions.stories.ts
 * @description Storybook stories of ReactionsComponent: reactions that the
 * story updates from `toggled`, under a message, many reactions, other
 * emoji to choose, the colors, the sizes, the reactions only shown and
 * accessibility.
 */

import type { Meta, StoryObj } from '@storybook/angular-vite';
import { useArgs } from 'storybook/preview-api';
import { fn } from 'storybook/test';
import { ReactionsComponent } from './reactions';
import type {
  Reaction,
  ReactionToggle,
  ReactionsSize,
  ReactionsVariant,
} from './reactions';

const variants: ReactionsVariant[] = [
  'primary',
  'secondary',
  'tertiary',
  'success',
  'warning',
  'error',
  'info',
  'neutral',
];
const sizes: ReactionsSize[] = ['sm', 'md', 'lg'];

const reactions: Reaction[] = [
  { emoji: '👍', count: 4, reacted: true, label: 'Luca, Anna, Marco and you' },
  { emoji: '🎉', count: 2, label: 'Anna and Giulia' },
  { emoji: '❤️', count: 1, label: 'Marco' },
];

/**
 * Applies a reaction of the user, as the page does: one more or one less,
 * and the emoji removed when nobody reacts with it.
 */
function apply(list: readonly Reaction[], toggle: ReactionToggle): Reaction[] {
  const found = list.some((reaction) => reaction.emoji === toggle.emoji);
  const next = found
    ? list.map((reaction) =>
        reaction.emoji === toggle.emoji
          ? {
              ...reaction,
              reacted: toggle.reacted,
              count: reaction.count + (toggle.reacted ? 1 : -1),
            }
          : reaction,
      )
    : [...list, { emoji: toggle.emoji, count: 1, reacted: true, label: 'You' }];
  return next.filter((reaction) => reaction.count > 0);
}

const meta: Meta<ReactionsComponent> = {
  title: 'Components/Reactions',
  component: ReactionsComponent,
  argTypes: {
    variant: { control: 'select', options: variants },
    size: { control: 'select', options: sizes },
    toggled: { action: 'toggled' },
  },
  args: {
    reactions,
    addable: true,
    readonly: false,
    variant: 'primary',
    size: 'md',
    ariaLabel: '',
    toggled: fn(),
  },
  render: (args) => {
    // Update the reactions from the event: the component does not change them.
    const [, updateArgs] = useArgs();
    return {
      props: {
        ...args,
        toggled: (toggle: ReactionToggle) =>
          updateArgs({ reactions: apply(args.reactions, toggle) }),
      },
    };
  },
};
export default meta;
type Story = StoryObj<ReactionsComponent>;

/* Playground */
export const Playground: Story = {};

/* Content */
export const UnderAMessage: Story = {
  name: 'Content / Under a message',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'Under a message the reactions sit next to the bubble; the tooltip of each emoji says who reacted, and the last button opens the emoji to choose.',
      },
    },
  },
  render: () => ({
    props: { reactions, apply },
    template: `
      <div style="display: grid; gap: 6px; max-width: 420px; font-family: var(--ohmyui-font-family-body); color: var(--ohmyui-color-text-default)">
        <div style="padding: 10px 14px; border: 1px solid var(--ohmyui-color-border-default); border-radius: 16px 16px 16px 4px; background: var(--ohmyui-color-surface-default)">
          The slides of today's lecture are online, with the exercises for Friday.
        </div>
        <ohmyui-reactions [reactions]="reactions" (toggled)="reactions = apply(reactions, $event)" />
      </div>
    `,
  }),
};

export const ManyReactions: Story = {
  name: 'Content / Many reactions',
  parameters: {
    docs: {
      description: {
        story:
          'The reactions wrap on more lines, and large counts are written short in the language of the page.',
      },
    },
  },
  args: {
    reactions: [
      { emoji: '👍', count: 1250, reacted: true },
      { emoji: '🎉', count: 318 },
      { emoji: '❤️', count: 96 },
      { emoji: '😂', count: 41 },
      { emoji: '🚀', count: 17 },
      { emoji: '👀', count: 9 },
      { emoji: '🙏', count: 3 },
    ],
  },
  render: (args) => ({
    props: { ...args, apply },
    template: `
      <div style="max-width: 320px">
        <ohmyui-reactions [reactions]="reactions" [variant]="variant" [size]="size" (toggled)="reactions = apply(reactions, $event)" />
      </div>
    `,
  }),
};

export const OtherEmoji: Story = {
  name: 'Content / Other emoji to choose',
  parameters: {
    docs: {
      description: {
        story:
          '`options` sets the emoji of the button that adds a reaction; an emoji already chosen by the user is pressed, and choosing it again removes the reaction.',
      },
    },
  },
  args: {
    reactions: [{ emoji: '✅', count: 2, reacted: true }],
    options: ['✅', '❓', '👀', '🚀', '💡', '🔥'],
  },
};

/* Variants */
export const Variants: Story = {
  parameters: { controls: { disable: true } },
  render: () => ({
    props: { variants, reactions, apply },
    template: `
      <div style="display: grid; gap: 12px">
        @for (variant of variants; track variant) {
          <ohmyui-reactions [variant]="variant" [reactions]="reactions" [ariaLabel]="'Reactions, ' + variant" />
        }
      </div>
    `,
  }),
};

/* Sizes */
export const Sizes: Story = {
  parameters: { controls: { disable: true } },
  render: () => ({
    props: { sizes, reactions },
    template: `
      <div style="display: grid; gap: 12px">
        @for (size of sizes; track size) {
          <ohmyui-reactions [size]="size" [reactions]="reactions" [ariaLabel]="'Reactions, ' + size" />
        }
      </div>
    `,
  }),
};

/* States */
export const ReadOnly: Story = {
  name: 'States / Read-only',
  parameters: {
    docs: {
      description: {
        story:
          'With `readonly` the reactions are text in a group, without buttons, for a conversation that cannot be changed.',
      },
    },
  },
  args: { readonly: true },
};

/* Accessibility */
export const Accessibility: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'A toolbar named "Reactions" with one Tab stop: the arrows, Home and End move among the emoji and the button that adds one. Each emoji is a toggle button (`aria-pressed`) whose name is the emoji and its count, and whose tooltip, read as its description, says who reacted. The emoji to choose are in a popover named "Choose a reaction"; after a choice the focus goes back to the button. When a reaction goes away under the focus, the focus stays in the toolbar.',
      },
    },
  },
};
