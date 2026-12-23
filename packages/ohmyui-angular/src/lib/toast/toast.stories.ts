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
 * @file toast.stories.ts
 * @description Storybook stories of the toasts: a playground on
 * ToastService, the variants and the content of a toast, the six positions,
 * a stack with its limit and the accessibility notes.
 */

import { Component, Input, OnInit, inject } from '@angular/core';
import {
  moduleMetadata,
  type Meta,
  type StoryObj,
} from '@storybook/angular-vite';
import { ButtonComponent } from '../button/button';
import { ToastContainerComponent } from './toast-container';
import { ToastItemComponent } from './toast-item';
import { TOAST_POSITIONS, ToastService } from './toast';
import type { Toast, ToastPosition, ToastVariant } from './toast';

/** Controls of the playground. */
interface ToastStoryArgs {
  variant: ToastVariant;
  title: string;
  message: string;
  duration: number;
  position: ToastPosition;
  dismissible: boolean;
  actionLabel: string;
}

/** Shows a toast with ToastService on load and on each click. */
@Component({
  selector: 'ohmyui-toast-story',
  standalone: true,
  imports: [ButtonComponent, ToastContainerComponent],
  template: `
    <span style="display: inline-flex">
      <ohmyui-button label="Show a toast" (clicked)="show()" />
    </span>
    <ohmyui-toast-container />
  `,
})
class ToastStoryComponent implements OnInit {
  private readonly toast = inject(ToastService);

  @Input() variant: ToastVariant = 'success';
  @Input() title = '';
  @Input() message = '';
  @Input() duration = 4000;
  @Input() position: ToastPosition = 'top-right';
  @Input() dismissible = true;
  @Input() actionLabel = '';

  ngOnInit(): void {
    this.show();
  }

  show(): void {
    const label = this.actionLabel;
    this.toast.show(this.message, this.variant, {
      title: this.title || undefined,
      duration: this.duration,
      position: this.position,
      dismissible: this.dismissible,
      action: label ? { label, onClick: () => undefined } : undefined,
    });
  }
}

/** Shows a toast in each corner on load, and in any position on click. */
@Component({
  selector: 'ohmyui-toast-positions-story',
  standalone: true,
  imports: [ButtonComponent, ToastContainerComponent],
  template: `
    <div
      style="display: flex; flex-wrap: wrap; justify-content: center; align-content: center; gap: 8px; min-height: 480px"
    >
      @for (position of positions; track position) {
        <span>
          <ohmyui-button
            variant="ghost"
            size="sm"
            [label]="position"
            (clicked)="show(position)"
          />
        </span>
      }
    </div>
    <ohmyui-toast-container />
  `,
})
class ToastPositionsStoryComponent implements OnInit {
  private readonly toast = inject(ToastService);
  readonly positions = TOAST_POSITIONS;

  ngOnInit(): void {
    this.positions
      .filter((position) => !position.endsWith('center'))
      .forEach((position) => this.show(position));
  }

  show(position: ToastPosition): void {
    this.toast.info(`This toast appears ${position.replace('-', ' ')}.`, {
      title: 'Position',
      position,
    });
  }
}

/** Adds toasts to one stack, which keeps the five newest. */
@Component({
  selector: 'ohmyui-toast-stack-story',
  standalone: true,
  imports: [ButtonComponent, ToastContainerComponent],
  template: `
    <div style="display: flex; gap: 8px">
      <span><ohmyui-button label="Add a toast" (clicked)="add()" /></span>
      <span>
        <ohmyui-button
          variant="ghost"
          label="Close all"
          (clicked)="closeAll()"
        />
      </span>
    </div>
    <ohmyui-toast-container />
  `,
})
class ToastStackStoryComponent implements OnInit {
  private readonly toast = inject(ToastService);
  private count = 0;
  private readonly variants: readonly ToastVariant[] = [
    'success',
    'info',
    'warning',
    'error',
    'neutral',
  ];

  ngOnInit(): void {
    for (let i = 0; i < 3; i++) this.add();
  }

  add(): void {
    const variant = this.variants[this.count % this.variants.length];
    this.count++;
    this.toast.show(`Toast number ${this.count}.`, variant, {
      title: `Update ${this.count}`,
      duration: 8000,
    });
  }

  closeAll(): void {
    this.toast.dismissAll();
  }
}

/** A toast object for the static stories, with its time stopped. */
const sample = (
  variant: ToastVariant,
  message: string,
  extra: Partial<Toast> = {},
): Toast => ({
  id: `story-${variant}-${message.length}`,
  variant,
  message,
  duration: 6000,
  position: 'top-right',
  dismissible: true,
  paused: true,
  leaving: false,
  ...extra,
});

const column = (toasts: Toast[]) => ({
  props: { toasts },
  template: `
    <div style="width: 380px; max-width: 100%">
      @for (toast of toasts; track toast.id) {
        <ohmyui-toast-item [toast]="toast" />
      }
    </div>
  `,
});

const meta: Meta<ToastStoryArgs> = {
  title: 'Components/Toast',
  decorators: [
    moduleMetadata({
      imports: [
        ToastItemComponent,
        ToastStoryComponent,
        ToastPositionsStoryComponent,
        ToastStackStoryComponent,
      ],
    }),
  ],
  parameters: {
    docs: { story: { inline: false, iframeHeight: 320 } },
  },
  argTypes: {
    variant: {
      control: 'select',
      options: ['success', 'error', 'warning', 'info', 'neutral'],
    },
    title: { control: 'text' },
    message: { control: 'text' },
    duration: { control: { type: 'number', min: 0, step: 500 } },
    position: { control: 'select', options: [...TOAST_POSITIONS] },
    dismissible: { control: 'boolean' },
    actionLabel: { control: 'text' },
  },
  args: {
    variant: 'success',
    title: 'Saved',
    message: 'Your changes are saved.',
    duration: 4000,
    position: 'top-right',
    dismissible: true,
    actionLabel: '',
  },
  render: (args) => ({
    props: args,
    template: `
      <ohmyui-toast-story
        [variant]="variant" [title]="title" [message]="message"
        [duration]="duration" [position]="position"
        [dismissible]="dismissible" [actionLabel]="actionLabel"
      />
    `,
  }),
};
export default meta;
type Story = StoryObj<ToastStoryArgs>;

/* Playground */
export const Playground: Story = {};

/* Variants */
export const Variants: Story = {
  parameters: {
    docs: { story: { inline: true } },
    controls: { disable: true },
  },
  render: () =>
    column([
      sample('success', 'Your changes are saved.', { title: 'Saved' }),
      sample('error', 'The file is larger than 10 MB.', {
        title: 'Upload failed',
      }),
      sample('warning', 'Only 5% of the storage is left.', {
        title: 'Storage almost full',
      }),
      sample('info', 'Version 2.4 is ready to install.', {
        title: 'Update available',
      }),
      sample('neutral', 'Ada Lovelace joined the project.', {
        title: 'New member',
      }),
    ]),
};

/* Content */
export const Content: Story = {
  parameters: {
    docs: { story: { inline: true } },
    controls: { disable: true },
  },
  render: () =>
    column([
      sample('info', 'The message alone, without a title.'),
      sample('success', 'The draft moved to the trash.', {
        title: 'Draft deleted',
        action: { label: 'Undo', onClick: () => undefined },
      }),
      sample('warning', 'It closes only when its time runs out.', {
        title: 'No close button',
        dismissible: false,
      }),
      sample('neutral', 'It stays until it is closed.', {
        title: 'No time limit',
        duration: 0,
      }),
    ]),
};

/* Positions */
export const Positions: Story = {
  parameters: {
    docs: { story: { iframeHeight: 560 } },
    controls: { disable: true },
  },
  render: () => ({ template: `<ohmyui-toast-positions-story />` }),
};

/* Behavior */
export const Stack: Story = {
  name: 'Behavior / Stack, pause and swipe',
  parameters: {
    docs: {
      story: { iframeHeight: 560 },
      description: {
        story:
          'Each position keeps the five newest toasts: a new one closes the oldest. The time of a toast stops while the mouse is over it, while it has the focus and while it is dragged; a drag sideways beyond 80px closes it.',
      },
    },
    controls: { disable: true },
  },
  render: () => ({ template: `<ohmyui-toast-stack-story />` }),
};

/* Accessibility */
export const Accessibility: Story = {
  name: 'Accessibility / Live regions and keyboard',
  parameters: {
    docs: {
      description: {
        story:
          'The container holds two live regions that read each new toast with the name of its variant, its title and its message: errors and warnings at once, the other toasts when the screen reader is free. The icon has the name of the variant, and the stacks are inside one region named "Notifications". The time stops while the focus is inside a toast, so its action and its close button can be reached with Tab; Escape closes the toast. The time bar is hidden from screen readers. With reduced motion the toasts appear and leave without animation.',
      },
    },
  },
};
