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
 * @file tooltip.stories.ts
 * @description Storybook stories of TooltipDirective: a tooltip on a button,
 * the sides, the colors, an icon button with its own name, a long text, and
 * the accessibility notes.
 */

import type { Meta, StoryObj } from '@storybook/angular-vite';
import { moduleMetadata } from '@storybook/angular-vite';
import { LucideCopy, LucideDynamicIcon } from '@lucide/angular';
import { TooltipDirective } from './tooltip';

/** Styles of the plain buttons that carry the tooltips in the stories. */
const BUTTON_STYLES = `
  .story-button {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 8px 16px;
    border: 1px solid var(--ohmyui-color-border-control);
    border-radius: var(--ohmyui-radius-md);
    background: var(--ohmyui-color-surface-default);
    color: var(--ohmyui-color-text-default);
    font: inherit;
    cursor: pointer;
  }
  .story-button svg {
    width: 16px;
    height: 16px;
  }
`;

const meta: Meta<TooltipDirective> = {
  title: 'Components/Tooltip',
  component: TooltipDirective,
  decorators: [moduleMetadata({ imports: [LucideDynamicIcon] })],
  argTypes: {
    text: { control: 'text' },
    tooltipSide: {
      control: 'select',
      options: ['top', 'bottom', 'left', 'right'],
    },
    tooltipVariant: {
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
    tooltipDisabled: { control: 'boolean' },
    tooltipShowDelay: { control: { type: 'number', min: 0 } },
    tooltipHideDelay: { control: { type: 'number', min: 0 } },
  },
  args: {
    text: 'Publish the release on npm',
    tooltipSide: 'top',
    tooltipVariant: 'neutral',
    tooltipDisabled: false,
    tooltipShowDelay: 300,
    tooltipHideDelay: 100,
  },
  render: (args) => ({
    props: args,
    template: `
      <div style="display: flex; justify-content: center; padding: 80px 16px">
        <button
          type="button"
          class="story-button"
          [ohmyuiTooltip]="text"
          [tooltipSide]="tooltipSide"
          [tooltipVariant]="tooltipVariant"
          [tooltipDisabled]="tooltipDisabled"
          [tooltipShowDelay]="tooltipShowDelay"
          [tooltipHideDelay]="tooltipHideDelay"
        >
          Publish
        </button>
      </div>
    `,
    styles: [BUTTON_STYLES],
  }),
};
export default meta;
type Story = StoryObj<TooltipDirective>;

/* Playground */
export const Playground: Story = {};

/* Sides */
export const Sides: Story = {
  render: () => ({
    template: `
      <div style="display: flex; justify-content: center; gap: 24px; padding: 80px 16px">
        <button type="button" class="story-button" ohmyuiTooltip="Above" tooltipSide="top">Top</button>
        <button type="button" class="story-button" ohmyuiTooltip="Below" tooltipSide="bottom">Bottom</button>
        <button type="button" class="story-button" ohmyuiTooltip="On the left" tooltipSide="left">Left</button>
        <button type="button" class="story-button" ohmyuiTooltip="On the right" tooltipSide="right">Right</button>
      </div>
    `,
    styles: [BUTTON_STYLES],
  }),
};

/* Variants */
export const Variants: Story = {
  render: () => ({
    template: `
      <div style="display: flex; flex-wrap: wrap; justify-content: center; gap: 12px; padding: 80px 16px">
        <button type="button" class="story-button" ohmyuiTooltip="Primary" tooltipVariant="primary">Primary</button>
        <button type="button" class="story-button" ohmyuiTooltip="Secondary" tooltipVariant="secondary">Secondary</button>
        <button type="button" class="story-button" ohmyuiTooltip="Tertiary" tooltipVariant="tertiary">Tertiary</button>
        <button type="button" class="story-button" ohmyuiTooltip="Success" tooltipVariant="success">Success</button>
        <button type="button" class="story-button" ohmyuiTooltip="Warning" tooltipVariant="warning">Warning</button>
        <button type="button" class="story-button" ohmyuiTooltip="Error" tooltipVariant="error">Error</button>
        <button type="button" class="story-button" ohmyuiTooltip="Info" tooltipVariant="info">Info</button>
        <button type="button" class="story-button" ohmyuiTooltip="Neutral" tooltipVariant="neutral">Neutral</button>
      </div>
    `,
    styles: [BUTTON_STYLES],
  }),
};

/* Content */
export const IconButton: Story = {
  name: 'Content / Icon button',
  render: () => ({
    props: { copy: LucideCopy.icon },
    template: `
      <div style="display: flex; justify-content: center; padding: 80px 16px">
        <button
          type="button"
          class="story-button"
          aria-label="Copy the link"
          ohmyuiTooltip="Copy the link to the clipboard"
        >
          <svg [lucideIcon]="copy" aria-hidden="true"></svg>
        </button>
      </div>
    `,
    styles: [BUTTON_STYLES],
  }),
};
export const LongText: Story = {
  name: 'Content / Long text',
  args: {
    text: 'The release is built, tested and published on npm by the CI, then tagged on the main branch.',
  },
};

/* Accessibility */
export const Accessibility: Story = {
  name: 'Accessibility / Description',
  parameters: {
    docs: {
      description: {
        story:
          'The tooltip is a `role="tooltip"` element, and the element points to it with `aria-describedby`, so screen readers read the text as the description of the element; an icon button still needs its own name in `aria-label`. The tooltip shows when a mouse rests on the element (after `tooltipShowDelay`) or when the element gets the keyboard focus. It stays while the mouse moves onto it or the focus stays on the element, and it hides with Escape without moving the mouse or the focus (WCAG 1.4.13). It does not open on touch, because a tap activates the element. It opens in the top layer of the page and moves to the opposite side when there is no room.',
      },
    },
  },
};
