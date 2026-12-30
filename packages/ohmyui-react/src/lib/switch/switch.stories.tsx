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
 * @file switch.stories.tsx
 * @description Storybook stories of Switch: the playground, the colors, the
 * sizes, the states, the text of each state, the label on the left, a switch
 * without a visible label, a form and the accessibility notes.
 */

import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { action } from 'storybook/actions';
import { useArgs } from 'storybook/preview-api';
import { Button } from '../button/button.js';
import { Switch, type SwitchProps, type SwitchVariant } from './switch.js';

const checkedChange = action('onCheckedChange');

const variants: SwitchVariant[] = [
  'primary',
  'secondary',
  'tertiary',
  'success',
  'warning',
  'error',
  'info',
  'neutral',
];

/** Form with a switch that keeps its own state, and the data it sends. */
function ProfileForm() {
  const [sent, setSent] = useState('');
  return (
    <form
      style={{ display: 'grid', justifyItems: 'start', gap: 16 }}
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        setSent(data.has('public') ? 'public' : 'private');
      }}
    >
      <Switch label="Public profile" name="public" defaultChecked />
      <Button type="submit" label="Save" size="sm" />
      <code>profile: {sent || 'not saved'}</code>
    </form>
  );
}

const meta: Meta<typeof Switch> = {
  title: 'Components/Switch',
  component: Switch,
  argTypes: {
    variant: { control: 'select', options: variants },
    size: { control: 'select', options: ['xs', 'sm', 'md', 'lg'] },
    labelPosition: { control: 'select', options: ['right', 'left'] },
    label: { control: 'text' },
    labelOn: { control: 'text' },
    labelOff: { control: 'text' },
    hint: { control: 'text' },
    errorMessage: { control: 'text' },
    successMessage: { control: 'text' },
    checked: { control: 'boolean' },
    disabled: { control: 'boolean' },
  },
  args: {
    label: 'Email notifications',
    labelOn: '',
    labelOff: '',
    hint: '',
    errorMessage: '',
    successMessage: '',
    variant: 'primary',
    size: 'md',
    labelPosition: 'right',
    checked: true,
    disabled: false,
  },
  render: function Render(args) {
    const [, updateArgs] = useArgs<SwitchProps>();
    return (
      <Switch
        {...args}
        onCheckedChange={(checked) => {
          checkedChange(checked);
          updateArgs({ checked });
        }}
      />
    );
  },
};
export default meta;
type Story = StoryObj<typeof meta>;

/* Playground */
export const Playground: Story = {};

/* Variants */
export const Variants: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={{ display: 'grid', gap: 12 }}>
      {variants.map((variant) => (
        <Switch
          key={variant}
          label={variant}
          variant={variant}
          defaultChecked
        />
      ))}
    </div>
  ),
};

/* Sizes */
export const Sizes: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={{ display: 'grid', gap: 16 }}>
      <Switch label="Size xs" size="xs" defaultChecked />
      <Switch label="Size sm" size="sm" defaultChecked />
      <Switch label="Size md" size="md" defaultChecked />
      <Switch label="Size lg" size="lg" defaultChecked />
    </div>
  ),
};

/* States */
export const States: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={{ display: 'grid', gap: 20 }}>
      <Switch label="Off" />
      <Switch label="On" defaultChecked />
      <Switch label="Hint" hint="Receive a summary every week." />
      <Switch
        label="Two-factor authentication"
        errorMessage="Turn it on to continue."
      />
      <Switch
        label="Email verified"
        successMessage="Turned on."
        defaultChecked
      />
      <Switch label="Disabled" disabled />
      <Switch label="Disabled and on" disabled defaultChecked />
    </div>
  ),
};

/* Content */
export const StateText: Story = {
  name: 'Content / Text of each state',
  args: { label: 'Wi-Fi', labelOn: 'On', labelOff: 'Off' },
  parameters: {
    docs: {
      description: {
        story:
          'The text of the state follows the label. Screen readers skip it, because the switch already says whether it is on; without a label it becomes the name of the switch.',
      },
    },
  },
};
export const NoVisibleLabel: Story = {
  name: 'Content / Without a visible label',
  args: { label: '', ariaLabel: 'Dark mode' },
};

/* Label positions */
export const LabelLeft: Story = {
  name: 'Label / Left',
  args: { labelPosition: 'left', hint: 'Applies to every device.' },
};

/* Behavior */
export const InAForm: Story = {
  name: 'Behavior / In a form',
  parameters: { controls: { disable: true } },
  render: () => <ProfileForm />,
};

/* Accessibility */
export const Accessibility: Story = {
  name: 'Accessibility / Native switch',
  args: { hint: 'Receive a message for each new comment.' },
  parameters: {
    docs: {
      description: {
        story:
          'The switch is a native checkbox with `role="switch"`, named by its label: Space turns it on and off, and screen readers read it as a switch that is on or off. The message is linked with `aria-describedby`, and an error sets `aria-invalid`.',
      },
    },
  },
};
