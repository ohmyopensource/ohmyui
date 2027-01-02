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
 * @file alert.stories.tsx
 * @description Storybook stories of Alert: the colors, the soft, outline and
 * filled appearances, the alert without a title or an icon, a custom icon, the
 * actions, the dismiss button, and the accessibility notes.
 */

import type { CSSProperties } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Rocket } from 'lucide-react';
import { action } from 'storybook/actions';
import { OhmyuiButton } from '../button/button.js';
import {
  OhmyuiAlert,
  type OhmyuiAlertAppearance,
  type OhmyuiAlertVariant,
} from './alert.js';

/** Message shown for each color. */
const messages: Record<OhmyuiAlertVariant, string> = {
  primary: 'A tip about the current page.',
  secondary: 'A note about a feature.',
  tertiary: 'A note about the community.',
  success: 'The changes are saved.',
  warning: 'The token expires in three days.',
  error: 'The payment did not go through.',
  info: 'The service is under maintenance tonight.',
  neutral: 'The report covers the last 30 days.',
};
const variants = Object.keys(messages) as OhmyuiAlertVariant[];

/** Description of each appearance. */
const appearances: Record<OhmyuiAlertAppearance, string> = {
  soft: 'A tinted surface with an accent bar.',
  outline: 'A bordered surface with an accent bar.',
  filled: 'A solid color for the messages that matter most.',
};

/** Column of alerts. */
const column: CSSProperties = { display: 'grid', gap: 12, maxWidth: 560 };

const meta: Meta<typeof OhmyuiAlert> = {
  title: 'Components/Alert',
  component: OhmyuiAlert,
  argTypes: {
    variant: { control: 'select', options: variants },
    appearance: { control: 'select', options: Object.keys(appearances) },
    title: { control: 'text' },
    hideIcon: { control: 'boolean' },
    dismissible: { control: 'boolean' },
    live: {
      control: 'select',
      options: ['auto', 'assertive', 'polite', 'off'],
    },
    closeLabel: { control: 'text' },
  },
  args: {
    variant: 'info',
    appearance: 'soft',
    title: 'New version available',
    hideIcon: false,
    dismissible: false,
    live: 'auto',
    closeLabel: '',
    children:
      'A new version of the library is out, with new components. Update the package to use them.',
    onVisibleChange: action('onVisibleChange'),
    onDismissed: action('onDismissed'),
  },
  render: (args) => (
    <div style={column}>
      <OhmyuiAlert {...args} />
    </div>
  ),
};
export default meta;
type Story = StoryObj<typeof meta>;

/* Playground */
export const Playground: Story = {};

/* Variants */
export const Variants: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={column}>
      {variants.map((variant) => (
        <OhmyuiAlert key={variant} variant={variant} title={variant} live="off">
          {messages[variant]}
        </OhmyuiAlert>
      ))}
    </div>
  ),
};

/* Appearances */
export const Appearances: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={column}>
      {(['success', 'error', 'neutral'] as const).flatMap((variant) =>
        (Object.keys(appearances) as OhmyuiAlertAppearance[]).map(
          (appearance) => (
            <OhmyuiAlert
              key={`${variant} ${appearance}`}
              variant={variant}
              appearance={appearance}
              title={appearance}
              live="off"
            >
              {appearances[appearance]}
            </OhmyuiAlert>
          ),
        ),
      )}
    </div>
  ),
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
  args: {
    variant: 'primary',
    title: 'Release published',
    icon: <Rocket />,
    children: 'Version 2.4.0 is on npm.',
  },
};
export const WithActions: Story = {
  name: 'Content / Actions',
  args: {
    variant: 'error',
    title: 'Sync failed',
    children: 'The last three changes were not saved to the server.',
    actions: (
      <>
        <span>
          <OhmyuiButton size="sm" variant="error" label="Try again" />
        </span>
        <span>
          <OhmyuiButton size="sm" variant="ghost" label="View details" />
        </span>
      </>
    ),
  },
};

/* States */
export const Dismissible: Story = {
  name: 'States / Dismissible',
  args: { dismissible: true, variant: 'primary', title: 'Welcome back' },
};

/* Accessibility */
export const Accessibility: Story = {
  name: 'Accessibility / Live regions',
  render: () => (
    <div style={column}>
      <OhmyuiAlert variant="error" title="The form has two errors">
        Fill in the email address and the password.
      </OhmyuiAlert>
      <OhmyuiAlert variant="info" dismissible>
        The changes are saved as a draft.
      </OhmyuiAlert>
      <OhmyuiAlert variant="neutral" live="off">
        This page explains how the billing works.
      </OhmyuiAlert>
    </div>
  ),
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'An alert is a live region: errors and warnings are `role="alert"`, which screen readers read at once when the alert appears; the other variants are `role="status"`, read when the screen reader is idle. `live` changes this, and `live="off"` makes the alert a plain block for messages that are part of the page from the start. Screen readers hear the kind of message first ("Error", "Warning", "Success", "Information" or "Note", in the current language), because the color and the icon alone do not tell it. The icon is decorative. The dismiss button has a label ("Dismiss alert", or `closeLabel`); after it is pressed the alert is removed, so move the focus to a sensible element in `onDismissed`.',
      },
    },
  },
};
