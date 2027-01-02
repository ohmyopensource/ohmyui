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
 * @file toast.stories.tsx
 * @description Storybook stories of the toasts: a playground on `ohmyuiToast`,
 * the variants and the content of a toast, the six positions, a stack with its
 * limit and the accessibility notes.
 */

import { useEffect, useRef } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { OhmyuiButton } from '../button/button.js';
import { useLatest } from '../utils/latest.js';
import { OhmyuiToastContainer } from './toast-container.js';
import { OhmyuiToastItem } from './toast-item.js';
import { toastStore } from './toast-store.js';
import {
  OHMYUI_TOAST_POSITIONS,
  ohmyuiToast,
  type OhmyuiToast,
  type OhmyuiToastPosition,
  type OhmyuiToastVariant,
} from './toast.js';

/** Controls of the playground. */
interface ToastStoryArgs {
  variant: OhmyuiToastVariant;
  title: string;
  message: string;
  duration: number;
  position: OhmyuiToastPosition;
  dismissible: boolean;
  actionLabel: string;
}

const variants: OhmyuiToastVariant[] = [
  'success',
  'info',
  'warning',
  'error',
  'neutral',
];

/**
 * Shows the first toasts of a story, and takes every toast away when the
 * story closes.
 *
 * @param show Function that shows the toasts.
 */
function useFirstToasts(show: () => void): void {
  const latest = useLatest(show);
  useEffect(() => {
    latest.current();
    return () => toastStore.clear();
  }, [latest]);
}

/** Shows a toast on load and on each click. */
function PlaygroundToast({
  variant,
  title,
  message,
  duration,
  position,
  dismissible,
  actionLabel,
}: ToastStoryArgs) {
  /** Shows a toast with the options of the Controls. */
  function show(): void {
    ohmyuiToast.show(message, variant, {
      title: title || undefined,
      duration,
      position,
      dismissible,
      action: actionLabel
        ? { label: actionLabel, onClick: () => undefined }
        : undefined,
    });
  }
  useFirstToasts(show);
  return (
    <>
      <span style={{ display: 'inline-flex' }}>
        <OhmyuiButton label="Show a toast" onClicked={show} />
      </span>
      <OhmyuiToastContainer />
    </>
  );
}

/** Shows a toast in each corner on load, and in any position on click. */
function PositionToasts() {
  /** Shows a toast in a position. */
  function show(position: OhmyuiToastPosition): void {
    ohmyuiToast.info(`This toast appears ${position.replace('-', ' ')}.`, {
      title: 'Position',
      position,
    });
  }
  useFirstToasts(() =>
    OHMYUI_TOAST_POSITIONS.filter(
      (position) => !position.endsWith('center'),
    ).forEach(show),
  );
  return (
    <>
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          alignContent: 'center',
          gap: 8,
          minHeight: 480,
        }}
      >
        {OHMYUI_TOAST_POSITIONS.map((position) => (
          <span key={position}>
            <OhmyuiButton
              variant="ghost"
              size="sm"
              label={position}
              onClicked={() => show(position)}
            />
          </span>
        ))}
      </div>
      <OhmyuiToastContainer />
    </>
  );
}

/** Adds toasts to one stack, which keeps the five newest. */
function StackedToasts() {
  const count = useRef(0);
  /** Adds a toast with the next variant. */
  function add(): void {
    const variant = variants[count.current % variants.length];
    count.current += 1;
    ohmyuiToast.show(`Toast number ${count.current}.`, variant, {
      title: `Update ${count.current}`,
      duration: 8000,
    });
  }
  useFirstToasts(() => {
    for (let i = 0; i < 3; i++) add();
  });
  return (
    <>
      <div style={{ display: 'flex', gap: 8 }}>
        <span>
          <OhmyuiButton label="Add a toast" onClicked={add} />
        </span>
        <span>
          <OhmyuiButton
            variant="ghost"
            label="Close all"
            onClicked={() => ohmyuiToast.dismissAll()}
          />
        </span>
      </div>
      <OhmyuiToastContainer />
    </>
  );
}

/** A toast object for the static stories, with its time stopped. */
function sample(
  variant: OhmyuiToastVariant,
  message: string,
  extra: Partial<OhmyuiToast> = {},
): OhmyuiToast {
  return {
    id: `story-${variant}-${message.length}`,
    variant,
    message,
    duration: 6000,
    position: 'top-right',
    dismissible: true,
    paused: true,
    leaving: false,
    ...extra,
  };
}

/** Toasts in a column, outside of the container. */
function Column({ toasts }: { toasts: OhmyuiToast[] }) {
  return (
    <div style={{ width: 380, maxWidth: '100%' }}>
      {toasts.map((item) => (
        <OhmyuiToastItem key={item.id} toast={item} />
      ))}
    </div>
  );
}

const meta: Meta<ToastStoryArgs> = {
  title: 'Components/Toast',
  parameters: {
    docs: { story: { inline: false, iframeHeight: 320 } },
  },
  argTypes: {
    variant: { control: 'select', options: variants },
    title: { control: 'text' },
    message: { control: 'text' },
    duration: { control: { type: 'number', min: 0, step: 500 } },
    position: { control: 'select', options: [...OHMYUI_TOAST_POSITIONS] },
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
  render: (args) => <PlaygroundToast {...args} />,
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
  render: () => (
    <Column
      toasts={[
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
      ]}
    />
  ),
};

/* Content */
export const Content: Story = {
  parameters: {
    docs: { story: { inline: true } },
    controls: { disable: true },
  },
  render: () => (
    <Column
      toasts={[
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
      ]}
    />
  ),
};

/* Positions */
export const Positions: Story = {
  parameters: {
    docs: { story: { iframeHeight: 560 } },
    controls: { disable: true },
  },
  render: () => <PositionToasts />,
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
  render: () => <StackedToasts />,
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
