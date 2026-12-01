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
 * @file button.stories.tsx
 * @description Storybook stories of the React Button, one for each variant and
 * size, and the disabled state.
 */

import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button } from './button';

const meta: Meta<typeof Button> = {
  title: 'Components/Button',
  component: Button,
  argTypes: {
    variant: {
      control: 'select',
      options: ['primary', 'secondary', 'ghost'],
    },
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg'],
    },
    disabled: { control: 'boolean' },
    label: { control: 'text' },
  },
};

export default meta;
type Story = StoryObj<typeof Button>;

export const Primary: Story = {
  args: { variant: 'primary', size: 'md', label: 'Click me' },
};

export const Secondary: Story = {
  args: { variant: 'secondary', size: 'md', label: 'Click me' },
};

export const Ghost: Story = {
  args: { variant: 'ghost', size: 'md', label: 'Click me' },
};

export const Small: Story = {
  args: { variant: 'primary', size: 'sm', label: 'Small' },
};

export const Large: Story = {
  args: { variant: 'primary', size: 'lg', label: 'Large' },
};

export const Disabled: Story = {
  args: { variant: 'primary', size: 'md', disabled: true, label: 'Disabled' },
};
