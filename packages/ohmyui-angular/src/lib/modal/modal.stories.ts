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
 * @file modal.stories.ts
 * @description Storybook stories of ModalComponent: the confirmation, the
 * custom footer, the informative modal, the drawers and the fullscreen layout,
 * the widths, the persistent modal, long content, nested modals and the
 * accessibility notes.
 */

import {
  moduleMetadata,
  type Meta,
  type StoryObj,
} from '@storybook/angular-vite';
import { fn } from 'storybook/test';
import { ModalComponent } from './modal';
import { ButtonComponent } from '../button/button';
import { InputComponent } from '../input/input';

const modalInputs = `
  [type]="type" [size]="size" [drawerSize]="drawerSize"
  [sheetSize]="sheetSize" [title]="title" [subtitle]="subtitle"
  [ariaLabel]="ariaLabel" [showCloseButton]="showCloseButton"
  [closeOnBackdrop]="closeOnBackdrop" [closeOnEsc]="closeOnEsc"
  [persistent]="persistent" [shakeOnPersist]="shakeOnPersist"
  [lockScroll]="lockScroll" [confirmLabel]="confirmLabel"
  [cancelLabel]="cancelLabel" [confirmVariant]="confirmVariant"
  [closeOnConfirm]="closeOnConfirm"
  [visible]="visible" (visibleChange)="visible = $event; visibleChange($event)"
  (opened)="opened()" (closed)="closed($event)" (confirmed)="confirmed()"
`;

const trigger = `
  <div style="display: inline-flex">
    <ohmyui-button label="Open the modal" (clicked)="visible = true" />
  </div>
`;

/** Renders a trigger and a modal with the given body. */
function withBody(body: string): StoryObj<ModalComponent>['render'] {
  return (args) => ({
    props: args,
    template: `${trigger}<ohmyui-modal ${modalInputs}>${body}</ohmyui-modal>`,
  });
}

const paragraph = (text: string) =>
  `<p style="margin: 0 0 12px; line-height: 1.6">${text}</p>`;

const preview =
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 320 180'><rect width='320' height='180' fill='%23cfe3ef'/><circle cx='240' cy='54' r='22' fill='%23f2c14e'/><path d='M0 180 L110 70 L190 150 L240 110 L320 180 Z' fill='%235ba8d4'/></svg>";

const meta: Meta<ModalComponent> = {
  title: 'Components/Modal',
  component: ModalComponent,
  decorators: [moduleMetadata({ imports: [ButtonComponent, InputComponent] })],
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
    size: { control: 'select', options: ['xs', 'sm', 'md', 'lg', 'xl'] },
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
    visibleChange: { action: 'visibleChange' },
    opened: { action: 'opened' },
    closed: { action: 'closed' },
    confirmed: { action: 'confirmed' },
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
    visibleChange: fn(),
    opened: fn(),
    closed: fn(),
    confirmed: fn(),
  },
  render: withBody(`
    <div style="display: grid; gap: 16px">
      <ohmyui-input label="Name" placeholder="Ada Lovelace" />
      <ohmyui-input label="Role" placeholder="Engineer" />
    </div>
  `),
};
export default meta;
type Story = StoryObj<ModalComponent>;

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
  },
  render: withBody(
    paragraph(
      'The project and its 24 files are deleted for every member. This cannot be undone.',
    ),
  ),
};
export const CustomFooter: Story = {
  name: 'Patterns / Custom footer',
  args: {
    title: 'Publish the article',
    subtitle: 'Step 3 of 3',
    confirmLabel: '',
  },
  render: (args) => ({
    props: args,
    template: `
      ${trigger}
      <ohmyui-modal ${modalInputs}>
        ${paragraph('The article is ready. It can go live now or stay as a draft for a final review.')}
        <span footer style="margin-right: auto">
          <ohmyui-button variant="ghost" label="Back" />
        </span>
        <span footer>
          <ohmyui-button variant="outline" label="Save draft"
            (clicked)="visible = false" />
        </span>
        <span footer>
          <ohmyui-button label="Publish" (clicked)="visible = false" />
        </span>
      </ohmyui-modal>
    `,
  }),
};
export const Information: Story = {
  name: 'Patterns / Information',
  args: {
    size: 'sm',
    title: 'What is new',
    subtitle: 'Version 2.4',
    confirmLabel: '',
  },
  render: withBody(`
    <ul style="margin: 0; padding-left: 20px; line-height: 1.8">
      <li>Shared folders</li>
      <li>Comments on every file</li>
      <li>Faster search</li>
    </ul>
  `),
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
  },
  render: withBody(`
    <div style="display: grid; gap: 16px">
      <ohmyui-input label="Author" placeholder="Any author" />
      <ohmyui-input label="Tag" placeholder="Any tag" />
    </div>
  `),
};
export const DrawerLeft: Story = {
  name: 'Types / Drawer left',
  args: {
    type: 'drawer-left',
    drawerSize: 300,
    title: 'Menu',
    subtitle: '',
    confirmLabel: '',
  },
  render: withBody(`
    <ul style="margin: 0; padding-left: 20px; line-height: 2">
      <li>Dashboard</li>
      <li>Projects</li>
      <li>Settings</li>
    </ul>
  `),
};
export const DrawerBottom: Story = {
  name: 'Types / Drawer bottom',
  args: {
    type: 'drawer-bottom',
    title: 'Share',
    subtitle: 'Anyone with the link can view the file.',
    confirmLabel: 'Copy link',
  },
  render: withBody(paragraph('https://example.com/files/annual-report')),
};
export const DrawerTop: Story = {
  name: 'Types / Drawer top',
  args: {
    type: 'drawer-top',
    title: 'Maintenance tonight',
    subtitle: '',
    confirmLabel: '',
  },
  render: withBody(
    paragraph('The service is offline from 22:00 to 23:00 for an update.'),
  ),
};
export const Fullscreen: Story = {
  name: 'Types / Fullscreen',
  args: {
    type: 'fullscreen',
    title: 'Annual report',
    subtitle: 'Last edited 2 minutes ago',
    confirmLabel: 'Done',
  },
  render: withBody(
    paragraph('The fullscreen layout suits editors and long previews.'),
  ),
};

/* Sizes */
export const Sizes: Story = {
  args: { size: 'sm', title: 'Width sm', subtitle: '', confirmLabel: 'OK' },
  render: (args) => ({
    props: args,
    template: `
      <div style="display: flex; gap: 8px">
        @for (option of ['xs', 'sm', 'md', 'lg', 'xl']; track option) {
          <span>
            <ohmyui-button variant="outline" [label]="option"
              (clicked)="size = option; title = 'Width ' + option; visible = true" />
          </span>
        }
      </div>
      <ohmyui-modal ${modalInputs}>
        ${paragraph('The widths are 320, 480, 600, 780 and 980 pixels. Below 480 pixels of screen the centered modal becomes a bottom sheet.')}
      </ohmyui-modal>
    `,
  }),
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
  },
  render: withBody(
    paragraph(
      'A click on the backdrop or the Escape key leaves the modal open and shakes it. Only the buttons close it.',
    ),
  ),
};
export const LongContent: Story = {
  name: 'Behavior / Long content',
  args: {
    title: 'Privacy policy',
    subtitle: '',
    confirmLabel: 'I understand',
  },
  parameters: {
    docs: {
      description: {
        story:
          'When the content is taller than the body, the body scrolls and takes the focus with Tab, so the arrow keys can scroll it too.',
      },
    },
  },
  render: withBody(
    Array.from({ length: 12 }, (_, i) =>
      paragraph(
        `Section ${i + 1}. The header and the footer stay in place while the body scrolls, and the page under the modal does not scroll.`,
      ),
    ).join(''),
  ),
};
export const Nested: Story = {
  name: 'Behavior / Nested modals',
  args: { title: 'Edit profile', subtitle: '', confirmLabel: '' },
  render: (args) => ({
    props: { ...args, inner: false },
    template: `
      ${trigger}
      <ohmyui-modal ${modalInputs}>
        ${paragraph('A modal can open another one. Escape closes the top one first.')}
        <span footer>
          <ohmyui-button variant="outline-error" label="Discard changes"
            (clicked)="inner = true" />
        </span>
        <ohmyui-modal size="xs" title="Discard the changes?"
          confirmLabel="Discard" confirmVariant="error"
          [visible]="inner" (visibleChange)="inner = $event"
          (confirmed)="visible = false">
          ${paragraph('The edits made since the last save are lost.')}
        </ohmyui-modal>
      </ohmyui-modal>
    `,
  }),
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
  },
  render: withBody(
    `<img src="${preview}" alt="Mountains under the sun" style="display: block; width: 100%; border-radius: 10px" />`,
  ),
  parameters: {
    docs: {
      description: {
        story:
          'The modal is a dialog (`role="dialog"`, `aria-modal="true"`) named by its title and described by its subtitle; without a title it takes `ariaLabel`, or "Dialog" in the current language. On open the focus moves to the element with `autofocus`, the first focusable element or the dialog, Tab and Shift+Tab stay inside, and on close the focus goes back where it was. The close button is labeled in the current language.',
      },
    },
  },
};
