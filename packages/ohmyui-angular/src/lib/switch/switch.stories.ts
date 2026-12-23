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
 * @file switch.stories.ts
 * @description Storybook stories of SwitchComponent: the playground, the
 * colors, the sizes, the states, the text of each state, the label on the
 * left, a switch without a visible label, a reactive form and the
 * accessibility notes.
 */

import type { Meta, StoryObj } from '@storybook/angular-vite';
import { moduleMetadata } from '@storybook/angular-vite';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { fn } from 'storybook/test';
import { SwitchComponent } from './switch';
import type { SwitchVariant } from './switch';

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

const meta: Meta<SwitchComponent> = {
  title: 'Components/Switch',
  component: SwitchComponent,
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
    checkedChange: { action: 'checkedChange' },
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
    checkedChange: fn(),
  },
};
export default meta;
type Story = StoryObj<SwitchComponent>;

/* Playground */
export const Playground: Story = {};

/* Variants */
export const Variants: Story = {
  parameters: { controls: { disable: true } },
  render: () => ({
    props: { variants },
    template: `
      <div style="display: grid; gap: 12px">
        @for (variant of variants; track variant) {
          <ohmyui-switch [label]="variant" [variant]="variant" [checked]="true" />
        }
      </div>
    `,
  }),
};

/* Sizes */
export const Sizes: Story = {
  parameters: { controls: { disable: true } },
  render: () => ({
    props: { sizes: ['xs', 'sm', 'md', 'lg'] },
    template: `
      <div style="display: grid; gap: 16px">
        @for (size of sizes; track size) {
          <ohmyui-switch [label]="'Size ' + size" [size]="size" [checked]="true" />
        }
      </div>
    `,
  }),
};

/* States */
export const States: Story = {
  parameters: { controls: { disable: true } },
  render: () => ({
    template: `
      <div style="display: grid; gap: 20px">
        <ohmyui-switch label="Off" />
        <ohmyui-switch label="On" [checked]="true" />
        <ohmyui-switch label="Hint" hint="Receive a summary every week." />
        <ohmyui-switch label="Two-factor authentication" errorMessage="Turn it on to continue." />
        <ohmyui-switch label="Email verified" successMessage="Turned on." [checked]="true" />
        <ohmyui-switch label="Disabled" [disabled]="true" />
        <ohmyui-switch label="Disabled and on" [disabled]="true" [checked]="true" />
      </div>
    `,
  }),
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
export const ReactiveForm: Story = {
  name: 'Behavior / Reactive form',
  decorators: [moduleMetadata({ imports: [ReactiveFormsModule] })],
  parameters: { controls: { disable: true } },
  render: () => ({
    props: { control: new FormControl(false) },
    template: `
      <div style="display: grid; gap: 12px">
        <ohmyui-switch label="Public profile" [formControl]="control" />
        <code>value: {{ control.value }}</code>
      </div>
    `,
  }),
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
