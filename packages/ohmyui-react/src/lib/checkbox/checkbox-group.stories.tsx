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
 * @file checkbox-group.stories.tsx
 * @description Storybook stories of CheckboxGroup: orientation, states and
 * the accessibility notes. The checkboxes inside keep their own state.
 */

import type { Meta, StoryObj } from '@storybook/react-vite';
import { OhmyuiCheckbox } from './checkbox.js';
import { OhmyuiCheckboxGroup } from './checkbox-group.js';

const meta: Meta<typeof OhmyuiCheckboxGroup> = {
  title: 'Components/CheckboxGroup',
  component: OhmyuiCheckboxGroup,
  argTypes: {
    orientation: { control: 'select', options: ['vertical', 'horizontal'] },
    required: { control: 'boolean' },
    disabled: { control: 'boolean' },
    error: { control: 'boolean' },
    label: { control: 'text' },
    description: { control: 'text' },
    errorMessage: { control: 'text' },
    children: { control: false },
  },
};
export default meta;
type Story = StoryObj<typeof meta>;

/* Playground */
export const Playground: Story = {
  args: {
    label: 'Notification preferences',
    orientation: 'vertical',
    children: (
      <>
        <OhmyuiCheckbox label="Email" defaultChecked />
        <OhmyuiCheckbox label="SMS" />
        <OhmyuiCheckbox label="Push notifications" />
      </>
    ),
  },
};

/* Orientation */
export const Vertical: Story = {
  args: {
    label: 'Interests',
    orientation: 'vertical',
    children: (
      <>
        <OhmyuiCheckbox label="Design" defaultChecked />
        <OhmyuiCheckbox label="Development" defaultChecked />
        <OhmyuiCheckbox label="Marketing" />
      </>
    ),
  },
};
export const Horizontal: Story = {
  args: {
    label: 'Interests',
    orientation: 'horizontal',
    children: (
      <>
        <OhmyuiCheckbox label="Design" defaultChecked />
        <OhmyuiCheckbox label="Development" defaultChecked />
        <OhmyuiCheckbox label="Marketing" />
      </>
    ),
  },
};

/* States */
export const Disabled: Story = {
  args: {
    label: 'Preferences',
    disabled: true,
    children: (
      <>
        <OhmyuiCheckbox label="Email" defaultChecked />
        <OhmyuiCheckbox label="SMS" />
      </>
    ),
  },
};
export const WithError: Story = {
  name: 'With error',
  args: {
    label: 'Select at least one option',
    error: true,
    errorMessage: 'You must select at least one preference.',
    required: true,
    children: (
      <>
        <OhmyuiCheckbox label="Email" />
        <OhmyuiCheckbox label="SMS" />
      </>
    ),
  },
};

/* Accessibility */
export const AccessibleFieldset: Story = {
  name: 'Accessibility / Native fieldset semantics',
  args: {
    label: 'Notification preferences',
    description: 'Choose how you want to be contacted.',
    children: (
      <>
        <OhmyuiCheckbox label="Email" defaultChecked />
        <OhmyuiCheckbox label="SMS" />
      </>
    ),
  },
  parameters: {
    docs: {
      description: {
        story:
          'The group uses a real native `<fieldset>` and `<legend>`: when focus enters any checkbox in it, screen readers announce the name of the group, with no `aria-labelledby` needed on each input.',
      },
    },
  },
};
export const AccessibleDisabledCascade: Story = {
  name: 'Accessibility / Disabled cascades to every checkbox',
  args: {
    label: 'Preferences (locked)',
    disabled: true,
    children: (
      <>
        <OhmyuiCheckbox label="Email" defaultChecked />
        <OhmyuiCheckbox label="SMS" />
        <OhmyuiCheckbox label="Push" />
      </>
    ),
  },
  parameters: {
    docs: {
      description: {
        story:
          '`disabled` on the group disables every checkbox inside it through the native behavior of `<fieldset disabled>`, with no code to pass the state to each child.',
      },
    },
  },
};
