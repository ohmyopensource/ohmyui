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
 * @file popover.stories.ts
 * @description Storybook stories of PopoverComponent and
 * PopoverTriggerDirective: the popover opened from a button, the sides and
 * alignments, the widths, a popover without a title, a popover with a form,
 * and the accessibility notes.
 */

import type { Meta, StoryObj } from '@storybook/angular-vite';
import { moduleMetadata } from '@storybook/angular-vite';
import { PopoverComponent } from './popover';
import { PopoverTriggerDirective } from './popover-trigger';
import { ButtonComponent } from '../button/button';
import { InputComponent } from '../input/input';

/** Styles of the plain buttons that open the popovers in the stories. */
const TRIGGER_STYLES = `
  .story-trigger {
    padding: 8px 16px;
    border: 1px solid var(--ohmyui-color-border-control);
    border-radius: var(--ohmyui-radius-md);
    background: var(--ohmyui-color-surface-default);
    color: var(--ohmyui-color-text-default);
    font: inherit;
    cursor: pointer;
  }
`;

const meta: Meta<PopoverComponent> = {
  title: 'Components/Popover',
  component: PopoverComponent,
  decorators: [
    moduleMetadata({
      imports: [PopoverTriggerDirective, ButtonComponent, InputComponent],
    }),
  ],
  argTypes: {
    title: { control: 'text' },
    side: { control: 'select', options: ['top', 'bottom', 'left', 'right'] },
    align: { control: 'select', options: ['start', 'center', 'end'] },
    size: { control: 'select', options: ['sm', 'md', 'lg'] },
    closable: { control: 'boolean' },
    ariaLabel: { control: 'text' },
    closeLabel: { control: 'text' },
    opened: { action: 'opened' },
    closed: { action: 'closed' },
  },
  args: {
    title: 'Share the project',
    side: 'bottom',
    align: 'center',
    size: 'md',
    closable: true,
    ariaLabel: '',
    closeLabel: '',
  },
  render: (args) => ({
    props: args,
    template: `
      <div style="display: flex; justify-content: center; padding: 120px 16px">
        <button type="button" class="story-trigger" [ohmyuiPopoverTrigger]="popover">
          Share
        </button>
        <ohmyui-popover
          #popover
          [title]="title" [side]="side" [align]="align" [size]="size"
          [closable]="closable" [ariaLabel]="ariaLabel" [closeLabel]="closeLabel"
          (opened)="opened()" (closed)="closed()"
        >
          Anyone with the link can see the components and the documentation.
        </ohmyui-popover>
      </div>
    `,
    styles: [TRIGGER_STYLES],
  }),
};
export default meta;
type Story = StoryObj<PopoverComponent>;

/* Playground */
export const Playground: Story = {};

/* Sides */
export const Sides: Story = {
  render: () => ({
    template: `
      <div style="display: grid; grid-template-columns: repeat(4, auto); justify-content: center; gap: 24px; padding: 160px 16px">
        <button type="button" class="story-trigger" [ohmyuiPopoverTrigger]="top">Top</button>
        <ohmyui-popover #top side="top" size="sm" title="Top">Opens above the button.</ohmyui-popover>
        <button type="button" class="story-trigger" [ohmyuiPopoverTrigger]="bottom">Bottom</button>
        <ohmyui-popover #bottom side="bottom" size="sm" title="Bottom">Opens below the button.</ohmyui-popover>
        <button type="button" class="story-trigger" [ohmyuiPopoverTrigger]="left">Left</button>
        <ohmyui-popover #left side="left" size="sm" title="Left">Opens on the left of the button.</ohmyui-popover>
        <button type="button" class="story-trigger" [ohmyuiPopoverTrigger]="right">Right</button>
        <ohmyui-popover #right side="right" size="sm" title="Right">Opens on the right of the button.</ohmyui-popover>
      </div>
    `,
    styles: [TRIGGER_STYLES],
  }),
};

/* Content */
export const WithoutTitle: Story = {
  name: 'Content / Without a title',
  args: { title: '', ariaLabel: 'Sharing details' },
};
export const WithForm: Story = {
  name: 'Content / Form',
  render: () => ({
    template: `
      <div style="display: flex; justify-content: center; padding: 40px 16px 280px">
        <button type="button" class="story-trigger" [ohmyuiPopoverTrigger]="rename">Rename</button>
        <ohmyui-popover #rename title="Rename the project" size="lg" align="start">
          <div style="display: grid; gap: 12px">
            <ohmyui-input label="Name" placeholder="ohmyui" />
            <span><ohmyui-button label="Save" size="sm" (clicked)="rename.close(true)" /></span>
          </div>
        </ohmyui-popover>
      </div>
    `,
    styles: [TRIGGER_STYLES],
  }),
};

/* Accessibility */
export const Accessibility: Story = {
  name: 'Accessibility / Non-modal dialog',
  args: { title: 'Keyboard shortcuts' },
  parameters: {
    docs: {
      description: {
        story:
          'The trigger has `aria-haspopup="dialog"`, `aria-expanded` and `aria-controls`. The popover is a non-modal dialog (`role="dialog"`) named by its title, or by `ariaLabel` or "Details" in the current language. When it opens the focus moves to the first control of its content, or else to the close button or to the popover itself; Escape and the close button close it and give the focus back to the trigger. A click outside or the focus leaving the popover close it too. Place the popover right after its trigger, so that Tab goes from the trigger into the popover. It opens in the top layer of the page, above every other element, and moves to the opposite side when there is no room. With reduced motion it only fades in.',
      },
    },
  },
};
