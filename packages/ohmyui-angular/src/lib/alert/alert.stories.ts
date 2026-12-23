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
 * @file alert.stories.ts
 * @description Storybook stories of AlertComponent: the colors, the soft,
 * outline and filled appearances, the alert without a title or an icon, a
 * custom icon, the actions, the dismiss button, and the accessibility notes.
 */

import type { Meta, StoryObj } from '@storybook/angular-vite';
import { moduleMetadata } from '@storybook/angular-vite';
import { LucideRocket } from '@lucide/angular';
import { AlertComponent } from './alert';
import { ButtonComponent } from '../button/button';

const meta: Meta<AlertComponent> = {
  title: 'Components/Alert',
  component: AlertComponent,
  decorators: [moduleMetadata({ imports: [ButtonComponent] })],
  argTypes: {
    variant: {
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
    appearance: { control: 'select', options: ['soft', 'outline', 'filled'] },
    title: { control: 'text' },
    hideIcon: { control: 'boolean' },
    dismissible: { control: 'boolean' },
    visible: { control: 'boolean' },
    live: {
      control: 'select',
      options: ['auto', 'assertive', 'polite', 'off'],
    },
    closeLabel: { control: 'text' },
    visibleChange: { action: 'visibleChange' },
    dismissed: { action: 'dismissed' },
  },
  args: {
    variant: 'info',
    appearance: 'soft',
    title: 'New version available',
    hideIcon: false,
    dismissible: false,
    visible: true,
    live: 'auto',
    closeLabel: '',
  },
  render: (args) => ({
    props: args,
    template: `
      <div style="max-width: 560px">
        <ohmyui-alert
          [variant]="variant" [appearance]="appearance" [title]="title"
          [hideIcon]="hideIcon" [dismissible]="dismissible"
          [visible]="visible" [live]="live" [closeLabel]="closeLabel"
          (visibleChange)="visibleChange($event)" (dismissed)="dismissed()"
        >
          A new version of the library is out, with new components. Update the
          package to use them.
        </ohmyui-alert>
      </div>
    `,
  }),
};
export default meta;
type Story = StoryObj<AlertComponent>;

/* Playground */
export const Playground: Story = {};

/* Variants */
export const Variants: Story = {
  render: () => ({
    template: `
      <div style="display: grid; gap: 12px; max-width: 560px">
        <ohmyui-alert variant="primary" title="Primary" live="off">A tip about the current page.</ohmyui-alert>
        <ohmyui-alert variant="secondary" title="Secondary" live="off">A note about a feature.</ohmyui-alert>
        <ohmyui-alert variant="tertiary" title="Tertiary" live="off">A note about the community.</ohmyui-alert>
        <ohmyui-alert variant="success" title="Success" live="off">The changes are saved.</ohmyui-alert>
        <ohmyui-alert variant="warning" title="Warning" live="off">The token expires in three days.</ohmyui-alert>
        <ohmyui-alert variant="error" title="Error" live="off">The payment did not go through.</ohmyui-alert>
        <ohmyui-alert variant="info" title="Info" live="off">The service is under maintenance tonight.</ohmyui-alert>
        <ohmyui-alert variant="neutral" title="Neutral" live="off">The report covers the last 30 days.</ohmyui-alert>
      </div>
    `,
  }),
};

/* Appearances */
export const Appearances: Story = {
  render: () => ({
    template: `
      <div style="display: grid; gap: 12px; max-width: 560px">
        <ohmyui-alert variant="success" appearance="soft" title="Soft" live="off">A tinted surface with an accent bar.</ohmyui-alert>
        <ohmyui-alert variant="success" appearance="outline" title="Outline" live="off">A bordered surface with an accent bar.</ohmyui-alert>
        <ohmyui-alert variant="success" appearance="filled" title="Filled" live="off">A solid color for the messages that matter most.</ohmyui-alert>
        <ohmyui-alert variant="error" appearance="soft" title="Soft" live="off">A tinted surface with an accent bar.</ohmyui-alert>
        <ohmyui-alert variant="error" appearance="outline" title="Outline" live="off">A bordered surface with an accent bar.</ohmyui-alert>
        <ohmyui-alert variant="error" appearance="filled" title="Filled" live="off">A solid color for the messages that matter most.</ohmyui-alert>
        <ohmyui-alert variant="neutral" appearance="soft" title="Soft" live="off">A tinted surface with an accent bar.</ohmyui-alert>
        <ohmyui-alert variant="neutral" appearance="outline" title="Outline" live="off">A bordered surface with an accent bar.</ohmyui-alert>
        <ohmyui-alert variant="neutral" appearance="filled" title="Filled" live="off">A solid color for the messages that matter most.</ohmyui-alert>
      </div>
    `,
  }),
};

/* Content */
export const WithoutTitle: Story = {
  name: 'Content / Without a title',
  args: { title: '', variant: 'success' },
};
export const WithoutIcon: Story = {
  name: 'Content / Without an icon',
  args: { hideIcon: true, variant: 'neutral' },
};
export const CustomIcon: Story = {
  name: 'Content / Custom icon',
  render: () => ({
    props: { rocket: LucideRocket.icon },
    template: `
      <div style="max-width: 560px">
        <ohmyui-alert variant="primary" title="Release published" [icon]="rocket">
          Version 2.4.0 is on npm.
        </ohmyui-alert>
      </div>
    `,
  }),
};
export const WithActions: Story = {
  name: 'Content / Actions',
  render: () => ({
    template: `
      <div style="max-width: 560px">
        <ohmyui-alert variant="error" title="Sync failed">
          The last three changes were not saved to the server.
          <span ohmyuiAlertActions style="display: flex; gap: 8px">
            <span><ohmyui-button size="sm" variant="error" label="Try again" /></span>
            <span><ohmyui-button size="sm" variant="ghost" label="View details" /></span>
          </span>
        </ohmyui-alert>
      </div>
    `,
  }),
};

/* States */
export const Dismissible: Story = {
  name: 'States / Dismissible',
  args: { dismissible: true, variant: 'primary', title: 'Welcome back' },
};

/* Accessibility */
export const Accessibility: Story = {
  name: 'Accessibility / Live regions',
  render: () => ({
    template: `
      <div style="display: grid; gap: 12px; max-width: 560px">
        <ohmyui-alert variant="error" title="The form has two errors">
          Fill in the email address and the password.
        </ohmyui-alert>
        <ohmyui-alert variant="info" [dismissible]="true">
          The changes are saved as a draft.
        </ohmyui-alert>
        <ohmyui-alert variant="neutral" live="off">
          This page explains how the billing works.
        </ohmyui-alert>
      </div>
    `,
  }),
  parameters: {
    docs: {
      description: {
        story:
          'An alert is a live region: errors and warnings are `role="alert"`, which screen readers read at once when the alert appears; the other variants are `role="status"`, read when the screen reader is idle. `live` changes this, and `live="off"` makes the alert a plain block for messages that are part of the page from the start. Screen readers hear the kind of message first ("Error", "Warning", "Success", "Information" or "Note", in the current language), because the color and the icon alone do not tell it. The icon is decorative. The dismiss button has a label ("Dismiss alert", or `closeLabel`); after it is pressed the alert is removed, so move the focus to a sensible element in `dismissed`.',
      },
    },
  },
};
