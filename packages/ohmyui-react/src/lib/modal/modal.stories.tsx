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
 * @file modal.stories.tsx
 * @description Storybook stories of Modal: the confirmation, the custom
 * footer, the informative modal, the drawers and the fullscreen layout, the
 * widths, the persistent modal, long content, nested modals and the
 * accessibility notes. Each story controls `visible` and updates it from
 * `onVisibleChange`, so the Controls open and close the modal too.
 */

import { useState, type ReactElement, type ReactNode } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { action } from 'storybook/actions';
import { useArgs } from 'storybook/preview-api';
import { OhmyuiButton } from '../button/button.js';
import { OhmyuiInput } from '../input/input.js';
import {
  OhmyuiModal,
  type OhmyuiModalProps,
  type OhmyuiModalSize,
} from './modal.js';

const visibleChange = action('onVisibleChange');

/**
 * Renders a button that opens the modal of the story.
 *
 * @param footer Footer of the modal, which receives the function that closes
 * it.
 */
function withTrigger(
  footer?: (close: () => void) => ReactNode,
): (args: OhmyuiModalProps) => ReactElement {
  return function Render(args) {
    const [, updateArgs] = useArgs<OhmyuiModalProps>();
    return (
      <>
        <div style={{ display: 'inline-flex' }}>
          <OhmyuiButton
            label="Open the modal"
            onClicked={() => updateArgs({ visible: true })}
          />
        </div>
        <OhmyuiModal
          {...args}
          footer={footer?.(() => updateArgs({ visible: false }))}
          onVisibleChange={(visible) => {
            visibleChange(visible);
            updateArgs({ visible });
          }}
        />
      </>
    );
  };
}

/** Paragraph of the body. */
function Paragraph({ children }: { children: ReactNode }) {
  return <p style={{ margin: '0 0 12px', lineHeight: 1.6 }}>{children}</p>;
}

/** Button that opens a second modal, to discard the changes of the first. */
function DiscardChanges({ onDiscarded }: { onDiscarded: () => void }) {
  const [asking, setAsking] = useState(false);
  return (
    <>
      <span>
        <OhmyuiButton
          variant="outline-error"
          label="Discard changes"
          onClicked={() => setAsking(true)}
        />
      </span>
      <OhmyuiModal
        size="xs"
        title="Discard the changes?"
        confirmLabel="Discard"
        confirmVariant="error"
        visible={asking}
        onVisibleChange={setAsking}
        onConfirmed={onDiscarded}
      >
        <Paragraph>The edits made since the last save are lost.</Paragraph>
      </OhmyuiModal>
    </>
  );
}

const sizes: OhmyuiModalSize[] = ['xs', 'sm', 'md', 'lg', 'xl'];

const preview =
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 320 180'><rect width='320' height='180' fill='%23cfe3ef'/><circle cx='240' cy='54' r='22' fill='%23f2c14e'/><path d='M0 180 L110 70 L190 150 L240 110 L320 180 Z' fill='%235ba8d4'/></svg>";

const meta: Meta<typeof OhmyuiModal> = {
  title: 'Components/Modal',
  component: OhmyuiModal,
  parameters: {
    docs: { story: { inline: false, iframeHeight: 560 } },
  },
  argTypes: {
    type: {
      control: 'select',
      options: [
        'center',
        'drawer-right',
        'drawer-left',
        'drawer-bottom',
        'drawer-top',
        'fullscreen',
      ],
    },
    size: { control: 'select', options: sizes },
    confirmVariant: {
      control: 'select',
      options: ['primary', 'secondary', 'success', 'warning', 'error', 'info'],
    },
    drawerSize: { control: 'text' },
    sheetSize: { control: 'text' },
    title: { control: 'text' },
    subtitle: { control: 'text' },
    ariaLabel: { control: 'text' },
    confirmLabel: { control: 'text' },
    cancelLabel: { control: 'text' },
    visible: { control: 'boolean' },
    showCloseButton: { control: 'boolean' },
    closeOnBackdrop: { control: 'boolean' },
    closeOnEsc: { control: 'boolean' },
    persistent: { control: 'boolean' },
    shakeOnPersist: { control: 'boolean' },
    lockScroll: { control: 'boolean' },
    closeOnConfirm: { control: 'boolean' },
    children: { control: false },
    footer: { control: false },
  },
  args: {
    visible: true,
    type: 'center',
    size: 'md',
    drawerSize: 480,
    sheetSize: 'auto',
    title: 'Edit profile',
    subtitle: 'The name and the role are visible to the whole team.',
    ariaLabel: '',
    showCloseButton: true,
    closeOnBackdrop: true,
    closeOnEsc: true,
    persistent: false,
    shakeOnPersist: true,
    lockScroll: true,
    confirmLabel: 'Save',
    cancelLabel: '',
    confirmVariant: 'primary',
    closeOnConfirm: true,
    onOpened: action('onOpened'),
    onClosed: action('onClosed'),
    onConfirmed: action('onConfirmed'),
    children: (
      <div style={{ display: 'grid', gap: 16 }}>
        <OhmyuiInput label="Name" placeholder="Ada Lovelace" />
        <OhmyuiInput label="Role" placeholder="Engineer" />
      </div>
    ),
  },
  render: withTrigger(),
};
export default meta;
type Story = StoryObj<typeof meta>;

/* Playground */
export const Playground: Story = {};

/* Patterns */
export const Confirmation: Story = {
  name: 'Patterns / Confirmation',
  args: {
    size: 'sm',
    title: 'Delete the project?',
    subtitle: '',
    confirmLabel: 'Delete',
    confirmVariant: 'error',
    children: (
      <Paragraph>
        The project and its 24 files are deleted for every member. This cannot
        be undone.
      </Paragraph>
    ),
  },
};
export const CustomFooter: Story = {
  name: 'Patterns / Custom footer',
  args: {
    title: 'Publish the article',
    subtitle: 'Step 3 of 3',
    confirmLabel: '',
    children: (
      <Paragraph>
        The article is ready. It can go live now or stay as a draft for a final
        review.
      </Paragraph>
    ),
  },
  render: withTrigger((close) => (
    <>
      <span style={{ marginRight: 'auto' }}>
        <OhmyuiButton variant="ghost" label="Back" />
      </span>
      <span>
        <OhmyuiButton variant="outline" label="Save draft" onClicked={close} />
      </span>
      <span>
        <OhmyuiButton label="Publish" onClicked={close} />
      </span>
    </>
  )),
};
export const Information: Story = {
  name: 'Patterns / Information',
  args: {
    size: 'sm',
    title: 'What is new',
    subtitle: 'Version 2.4',
    confirmLabel: '',
    children: (
      <ul style={{ margin: 0, paddingLeft: 20, lineHeight: 1.8 }}>
        <li>Shared folders</li>
        <li>Comments on every file</li>
        <li>Faster search</li>
      </ul>
    ),
  },
};

/* Types */
export const DrawerRight: Story = {
  name: 'Types / Drawer right',
  args: {
    type: 'drawer-right',
    drawerSize: 360,
    title: 'Filters',
    subtitle: '',
    confirmLabel: 'Apply',
    cancelLabel: 'Reset',
    children: (
      <div style={{ display: 'grid', gap: 16 }}>
        <OhmyuiInput label="Author" placeholder="Any author" />
        <OhmyuiInput label="Tag" placeholder="Any tag" />
      </div>
    ),
  },
};
export const DrawerLeft: Story = {
  name: 'Types / Drawer left',
  args: {
    type: 'drawer-left',
    drawerSize: 300,
    title: 'Menu',
    subtitle: '',
    confirmLabel: '',
    children: (
      <ul style={{ margin: 0, paddingLeft: 20, lineHeight: 2 }}>
        <li>Dashboard</li>
        <li>Projects</li>
        <li>Settings</li>
      </ul>
    ),
  },
};
export const DrawerBottom: Story = {
  name: 'Types / Drawer bottom',
  args: {
    type: 'drawer-bottom',
    title: 'Share',
    subtitle: 'Anyone with the link can view the file.',
    confirmLabel: 'Copy link',
    children: <Paragraph>https://example.com/files/annual-report</Paragraph>,
  },
};
export const DrawerTop: Story = {
  name: 'Types / Drawer top',
  args: {
    type: 'drawer-top',
    title: 'Maintenance tonight',
    subtitle: '',
    confirmLabel: '',
    children: (
      <Paragraph>
        The service is offline from 22:00 to 23:00 for an update.
      </Paragraph>
    ),
  },
};
export const Fullscreen: Story = {
  name: 'Types / Fullscreen',
  args: {
    type: 'fullscreen',
    title: 'Annual report',
    subtitle: 'Last edited 2 minutes ago',
    confirmLabel: 'Done',
    children: (
      <Paragraph>
        The fullscreen layout suits editors and long previews.
      </Paragraph>
    ),
  },
};

/* Sizes */
export const Sizes: Story = {
  args: {
    size: 'sm',
    title: 'Width sm',
    subtitle: '',
    confirmLabel: 'OK',
    children: (
      <Paragraph>
        The widths are 320, 480, 600, 780 and 980 pixels. Below 480 pixels of
        screen the centered modal becomes a bottom sheet.
      </Paragraph>
    ),
  },
  render: function Render(args) {
    const [, updateArgs] = useArgs<OhmyuiModalProps>();
    return (
      <>
        <div style={{ display: 'flex', gap: 8 }}>
          {sizes.map((size) => (
            <span key={size}>
              <OhmyuiButton
                variant="outline"
                label={size}
                onClicked={() =>
                  updateArgs({ size, title: `Width ${size}`, visible: true })
                }
              />
            </span>
          ))}
        </div>
        <OhmyuiModal
          {...args}
          onVisibleChange={(visible) => {
            visibleChange(visible);
            updateArgs({ visible });
          }}
        />
      </>
    );
  },
};

/* Behavior */
export const Persistent: Story = {
  name: 'Behavior / Persistent',
  args: {
    size: 'sm',
    persistent: true,
    showCloseButton: false,
    title: 'Terms of service updated',
    subtitle: '',
    confirmLabel: 'Accept',
    cancelLabel: 'Decline',
    children: (
      <Paragraph>
        A click on the backdrop or the Escape key leaves the modal open and
        shakes it. Only the buttons close it.
      </Paragraph>
    ),
  },
};
export const LongContent: Story = {
  name: 'Behavior / Long content',
  args: {
    title: 'Privacy policy',
    subtitle: '',
    confirmLabel: 'I understand',
    children: Array.from({ length: 12 }, (_, index) => (
      <Paragraph key={index}>
        Section {index + 1}. The header and the footer stay in place while the
        body scrolls, and the page under the modal does not scroll.
      </Paragraph>
    )),
  },
  parameters: {
    docs: {
      description: {
        story:
          'When the content is taller than the body, the body scrolls and takes the focus with Tab, so the arrow keys can scroll it too.',
      },
    },
  },
};
export const Nested: Story = {
  name: 'Behavior / Nested modals',
  args: {
    title: 'Edit profile',
    subtitle: '',
    confirmLabel: '',
    children: (
      <Paragraph>
        A modal can open another one. Escape closes the top one first.
      </Paragraph>
    ),
  },
  render: withTrigger((close) => <DiscardChanges onDiscarded={close} />),
};

/* Accessibility */
export const WithoutTitle: Story = {
  name: 'Accessibility / Without title',
  args: {
    size: 'sm',
    title: '',
    subtitle: '',
    ariaLabel: 'Image preview',
    confirmLabel: '',
    children: (
      <img
        src={preview}
        alt="Mountains under the sun"
        style={{ display: 'block', width: '100%', borderRadius: 10 }}
      />
    ),
  },
  parameters: {
    docs: {
      description: {
        story:
          'The modal is a dialog (`role="dialog"`, `aria-modal="true"`) named by its title and described by its subtitle; without a title it takes `ariaLabel`, or "Dialog" in the current language. On open the focus moves to the element with `autoFocus`, the first focusable element or the dialog, Tab and Shift+Tab stay inside, and on close the focus goes back where it was. The close button is labeled in the current language.',
      },
    },
  },
};
