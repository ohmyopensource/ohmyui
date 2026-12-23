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
 * @file otp.stories.ts
 * @description Storybook stories of OtpComponent: the playground, the
 * appearances, the colors, the sizes, the states, groups and hidden
 * characters, letters and digits, a reactive form and the accessibility
 * notes.
 */

import type { Meta, StoryObj } from '@storybook/angular-vite';
import { moduleMetadata } from '@storybook/angular-vite';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { fn } from 'storybook/test';
import { OtpComponent } from './otp';
import type { OtpVariant } from './otp';

const variants: OtpVariant[] = [
  'primary',
  'secondary',
  'tertiary',
  'success',
  'warning',
  'error',
  'info',
];

const meta: Meta<OtpComponent> = {
  title: 'Components/Otp',
  component: OtpComponent,
  argTypes: {
    variant: { control: 'select', options: variants },
    appearance: {
      control: 'select',
      options: ['outline', 'filled', 'ghost'],
    },
    size: { control: 'select', options: ['xs', 'sm', 'md', 'lg', 'xl'] },
    mode: { control: 'select', options: ['numeric', 'alphanumeric'] },
    length: { control: { type: 'number', min: 1, max: 12 } },
    groupSize: { control: { type: 'number', min: 0, max: 6 } },
    masked: { control: 'boolean' },
    label: { control: 'text' },
    ariaLabel: { control: 'text' },
    hint: { control: 'text' },
    errorMessage: { control: 'text' },
    successMessage: { control: 'text' },
    disabled: { control: 'boolean' },
    required: { control: 'boolean' },
    value: { control: 'text' },
    valueChange: { action: 'valueChange' },
    completed: { action: 'completed' },
  },
  args: {
    label: 'Verification code',
    ariaLabel: '',
    hint: 'Enter the code we sent to your phone.',
    errorMessage: '',
    successMessage: '',
    variant: 'primary',
    appearance: 'outline',
    size: 'md',
    mode: 'numeric',
    length: 6,
    groupSize: 0,
    masked: false,
    disabled: false,
    required: false,
    value: '',
    valueChange: fn(),
    completed: fn(),
  },
  render: (args) => ({
    props: args,
    template: `
      <ohmyui-otp
        [label]="label" [ariaLabel]="ariaLabel" [hint]="hint"
        [errorMessage]="errorMessage" [successMessage]="successMessage"
        [variant]="variant" [appearance]="appearance" [size]="size"
        [mode]="mode" [length]="length" [groupSize]="groupSize"
        [masked]="masked" [disabled]="disabled" [required]="required"
        [value]="value"
        (valueChange)="valueChange($event)" (completed)="completed($event)"
      />
    `,
  }),
};
export default meta;
type Story = StoryObj<OtpComponent>;

/* Playground */
export const Playground: Story = {};

/* Appearances */
export const Appearances: Story = {
  parameters: { controls: { disable: true } },
  render: () => ({
    template: `
      <div style="display: grid; gap: 24px">
        <ohmyui-otp label="Outline" appearance="outline" value="123" />
        <ohmyui-otp label="Filled" appearance="filled" value="123" />
        <ohmyui-otp label="Ghost" appearance="ghost" value="123" />
      </div>
    `,
  }),
};

/* Variants */
export const Variants: Story = {
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'The color shows on the border, the ring and the caret of the box that takes the next character.',
      },
    },
  },
  render: () => ({
    props: { variants },
    template: `
      <div style="display: grid; gap: 16px">
        @for (variant of variants; track variant) {
          <ohmyui-otp [label]="variant" [variant]="variant" value="12" />
        }
      </div>
    `,
  }),
};

/* Sizes */
export const Sizes: Story = {
  parameters: { controls: { disable: true } },
  render: () => ({
    props: { sizes: ['xs', 'sm', 'md', 'lg', 'xl'] },
    template: `
      <div style="display: grid; gap: 16px">
        @for (size of sizes; track size) {
          <ohmyui-otp [label]="'Size ' + size" [size]="size" value="1234" />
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
        <ohmyui-otp label="Error" errorMessage="The code is not valid. Try again." value="123456" />
        <ohmyui-otp label="Success" successMessage="Code verified." value="123456" />
        <ohmyui-otp label="Required" [required]="true" />
        <ohmyui-otp label="Disabled" [disabled]="true" value="123" />
      </div>
    `,
  }),
};

/* Behavior */
export const Groups: Story = {
  name: 'Behavior / Groups and hidden characters',
  args: {
    label: 'Security code',
    hint: '',
    groupSize: 3,
    masked: true,
  },
  parameters: {
    docs: {
      description: {
        story:
          '`groupSize` draws a dash between groups of boxes, as in `123-456`; the dash is only drawn and is not part of the value. With `masked` the boxes show dots and the native input is a password field, so screen readers do not read the characters.',
      },
    },
  },
};

export const Alphanumeric: Story = {
  name: 'Behavior / Letters and digits',
  args: {
    label: 'Recovery code',
    hint: 'Letters and digits, as printed on your recovery sheet.',
    mode: 'alphanumeric',
    length: 8,
    groupSize: 4,
  },
  parameters: {
    docs: {
      description: {
        story:
          'With `mode="alphanumeric"` the code accepts letters and digits and the phone shows its full keyboard; with the default `numeric` mode it accepts digits and the phone shows a number pad. Any other character, typed or pasted, is left out.',
      },
    },
  },
};

export const ReactiveForm: Story = {
  name: 'Behavior / Reactive form',
  decorators: [moduleMetadata({ imports: [ReactiveFormsModule] })],
  parameters: { controls: { disable: true } },
  render: () => ({
    props: {
      control: new FormControl('', [
        Validators.required,
        Validators.minLength(6),
      ]),
    },
    template: `
      <div style="display: grid; gap: 12px">
        <ohmyui-otp
          label="Verification code"
          [formControl]="control"
          [errorMessage]="control.touched && control.invalid ? 'Enter all six digits.' : ''"
        />
        <code>value: "{{ control.value }}"</code>
      </div>
    `,
  }),
};

/* Accessibility */
export const Accessibility: Story = {
  name: 'Accessibility / One field',
  parameters: {
    docs: {
      description: {
        story:
          'The boxes are only drawn: the code lives in one native input over them, hidden from sight but not from assistive technologies. Screen readers read one text field named by the label and described by the length of the code ("6-digit code") and by the message below, and they read the code as one value, not as six fields. The input has `autocomplete="one-time-code"`, so phones suggest the code of the last text message, and `inputmode="numeric"` for a number pad. Pasting fills every box and leaves out spaces and dashes. The arrows, Home and End move between the boxes, a typed character replaces the one in the box with the focus, Backspace clears the box and goes back. The input font is at least 16px, so phones do not zoom the page when it takes the focus.',
      },
    },
  },
};
