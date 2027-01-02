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
 * @file otp.stories.tsx
 * @description Storybook stories of Otp: the playground, the appearances, the
 * colors, the sizes, the states, groups and hidden characters, letters and
 * digits, a form and the accessibility notes.
 */

import { useState, type CSSProperties } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { action } from 'storybook/actions';
import { OhmyuiButton } from '../button/button.js';
import {
  OhmyuiOtp,
  type OhmyuiOtpAppearance,
  type OhmyuiOtpSize,
  type OhmyuiOtpVariant,
} from './otp.js';

const variants: OhmyuiOtpVariant[] = [
  'primary',
  'secondary',
  'tertiary',
  'success',
  'warning',
  'error',
  'info',
];
const appearances: OhmyuiOtpAppearance[] = ['outline', 'filled', 'ghost'];
const sizes: OhmyuiOtpSize[] = ['xs', 'sm', 'md', 'lg', 'xl'];

/** Column of fields. */
const column: CSSProperties = { display: 'grid', gap: 20 };

/** Form that shows an error message until the six digits are there. */
function CodeForm() {
  const [code, setCode] = useState('');
  const [sent, setSent] = useState(false);
  return (
    <form noValidate style={column} action={() => setSent(true)}>
      <OhmyuiOtp
        label="Verification code"
        name="code"
        required
        value={code}
        errorMessage={sent && code.length < 6 ? 'Enter all six digits.' : ''}
        onValueChange={setCode}
      />
      <span>
        <OhmyuiButton type="submit" label="Verify" size="sm" />
      </span>
      <code>value: {code || 'empty'}</code>
    </form>
  );
}

const meta: Meta<typeof OhmyuiOtp> = {
  title: 'Components/Otp',
  component: OhmyuiOtp,
  argTypes: {
    variant: { control: 'select', options: variants },
    appearance: { control: 'select', options: appearances },
    size: { control: 'select', options: sizes },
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
    onValueChange: action('onValueChange'),
    onCompleted: action('onCompleted'),
  },
};
export default meta;
type Story = StoryObj<typeof meta>;

/* Playground */
export const Playground: Story = {};

/* Appearances */
export const Appearances: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={column}>
      {appearances.map((appearance) => (
        <OhmyuiOtp
          key={appearance}
          label={appearance}
          appearance={appearance}
          defaultValue="123"
        />
      ))}
    </div>
  ),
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
  render: () => (
    <div style={column}>
      {variants.map((variant) => (
        <OhmyuiOtp
          key={variant}
          label={variant}
          variant={variant}
          defaultValue="12"
        />
      ))}
    </div>
  ),
};

/* Sizes */
export const Sizes: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={column}>
      {sizes.map((size) => (
        <OhmyuiOtp
          key={size}
          label={`Size ${size}`}
          size={size}
          defaultValue="1234"
        />
      ))}
    </div>
  ),
};

/* States */
export const States: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={column}>
      <OhmyuiOtp
        label="Error"
        errorMessage="The code is not valid. Try again."
        defaultValue="123456"
      />
      <OhmyuiOtp
        label="Success"
        successMessage="Code verified."
        defaultValue="123456"
      />
      <OhmyuiOtp label="Required" required />
      <OhmyuiOtp label="Disabled" disabled defaultValue="123" />
    </div>
  ),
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
export const InAForm: Story = {
  name: 'Behavior / In a form',
  parameters: { controls: { disable: true } },
  render: () => <CodeForm />,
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
