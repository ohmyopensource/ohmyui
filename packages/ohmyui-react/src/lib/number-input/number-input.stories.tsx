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
 * @file number-input.stories.tsx
 * @description Storybook stories of NumberInput: the playground, the
 * appearances, the colors, the sizes, the places of the buttons, the states,
 * a prefix and a suffix, decimals, a form and the accessibility notes.
 */

import { useState, type CSSProperties } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { action } from 'storybook/actions';
import { OhmyuiButton } from '../button/button.js';
import {
  OhmyuiNumberInput,
  type OhmyuiNumberInputAppearance,
  type OhmyuiNumberInputSize,
  type OhmyuiNumberInputVariant,
} from './number-input.js';

const variants: OhmyuiNumberInputVariant[] = [
  'primary',
  'secondary',
  'tertiary',
  'success',
  'warning',
  'error',
  'info',
];
const appearances: OhmyuiNumberInputAppearance[] = [
  'outline',
  'filled',
  'ghost',
];
const sizes: OhmyuiNumberInputSize[] = ['xs', 'sm', 'md', 'lg', 'xl'];

/** Column of fields. */
const column: CSSProperties = { display: 'grid', gap: 20, maxWidth: 280 };

/** Form that shows an error message until the age is 18 or more. */
function AgeForm() {
  const [age, setAge] = useState<number | null>(null);
  const [sent, setSent] = useState(false);
  const invalid = sent && (age === null || age < 18);
  return (
    <form noValidate style={column} action={() => setSent(true)}>
      <OhmyuiNumberInput
        label="Age"
        name="age"
        required
        min={0}
        value={age}
        errorMessage={invalid ? 'Enter an age of 18 or more.' : ''}
        onValueChange={setAge}
      />
      <span>
        <OhmyuiButton type="submit" label="Continue" size="sm" />
      </span>
      <code>value: {age ?? 'null'}</code>
    </form>
  );
}

const meta: Meta<typeof OhmyuiNumberInput> = {
  title: 'Components/NumberInput',
  component: OhmyuiNumberInput,
  argTypes: {
    variant: { control: 'select', options: variants },
    appearance: { control: 'select', options: appearances },
    size: { control: 'select', options: sizes },
    controls: { control: 'select', options: ['sides', 'end', 'none'] },
    label: { control: 'text' },
    ariaLabel: { control: 'text' },
    placeholder: { control: 'text' },
    hint: { control: 'text' },
    errorMessage: { control: 'text' },
    successMessage: { control: 'text' },
    min: { control: 'number' },
    max: { control: 'number' },
    step: { control: 'number' },
    precision: { control: 'number' },
    prefix: { control: 'text' },
    suffix: { control: 'text' },
    disabled: { control: 'boolean' },
    readonly: { control: 'boolean' },
    required: { control: 'boolean' },
  },
  args: {
    label: 'Guests',
    ariaLabel: '',
    placeholder: '',
    hint: '',
    errorMessage: '',
    successMessage: '',
    variant: 'primary',
    appearance: 'outline',
    size: 'md',
    controls: 'sides',
    min: 1,
    max: 12,
    step: 1,
    precision: null,
    prefix: '',
    suffix: '',
    disabled: false,
    readonly: false,
    required: false,
    defaultValue: 2,
    onValueChange: action('onValueChange'),
  },
  render: (args) => (
    <div style={column}>
      <OhmyuiNumberInput {...args} />
    </div>
  ),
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
        <OhmyuiNumberInput
          key={appearance}
          label={appearance}
          appearance={appearance}
          defaultValue={3}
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
          'The color shows on the border and the ring of the focused field.',
      },
    },
  },
  render: () => (
    <div style={column}>
      {variants.map((variant) => (
        <OhmyuiNumberInput
          key={variant}
          label={variant}
          variant={variant}
          defaultValue={5}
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
        <OhmyuiNumberInput
          key={size}
          label={`Size ${size}`}
          size={size}
          defaultValue={8}
        />
      ))}
    </div>
  ),
};

/* Controls */
export const Controls: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={column}>
      <OhmyuiNumberInput
        label="Buttons on the sides"
        controls="sides"
        defaultValue={4}
      />
      <OhmyuiNumberInput
        label="Buttons at the end"
        controls="end"
        defaultValue={4}
      />
      <OhmyuiNumberInput
        label="No buttons"
        controls="none"
        defaultValue={4}
        hint="Arrow Up and Arrow Down still change the value."
      />
    </div>
  ),
};

/* States */
export const States: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={column}>
      <OhmyuiNumberInput label="Empty" placeholder="0" />
      <OhmyuiNumberInput
        label="Hint"
        hint="From 1 to 8 people."
        min={1}
        max={8}
        defaultValue={2}
      />
      <OhmyuiNumberInput
        label="Tickets"
        errorMessage="Only 4 tickets are left."
        defaultValue={6}
      />
      <OhmyuiNumberInput
        label="Rooms"
        successMessage="Available."
        defaultValue={2}
      />
      <OhmyuiNumberInput
        label="At the limit"
        min={0}
        max={5}
        defaultValue={5}
      />
      <OhmyuiNumberInput label="Read-only" readonly defaultValue={7} />
      <OhmyuiNumberInput label="Disabled" disabled defaultValue={7} />
    </div>
  ),
};

/* Content */
export const PrefixSuffix: Story = {
  name: 'Content / Prefix and suffix',
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={column}>
      <OhmyuiNumberInput
        label="Price"
        prefix="€"
        min={0}
        step={0.5}
        precision={2}
        defaultValue={12.5}
        controls="end"
      />
      <OhmyuiNumberInput
        label="Weight"
        suffix="kg"
        min={0}
        max={200}
        step={0.1}
        defaultValue={72.4}
      />
      <OhmyuiNumberInput
        label="Discount"
        suffix="%"
        min={0}
        max={100}
        step={5}
        defaultValue={15}
      />
    </div>
  ),
};

/* Behavior */
export const Decimals: Story = {
  name: 'Behavior / Decimals',
  args: {
    label: 'Temperature',
    suffix: '°C',
    min: -20,
    max: 40,
    step: 0.5,
    precision: 1,
    defaultValue: 21.5,
    hint: 'Type 21,75 or 21.75: it is rounded to one decimal.',
  },
};
export const InAForm: Story = {
  name: 'Behavior / In a form',
  parameters: { controls: { disable: true } },
  render: () => <AgeForm />,
};

/* Accessibility */
export const Accessibility: Story = {
  name: 'Accessibility / Spin button',
  args: { hint: 'Arrow Up and Arrow Down add or remove one guest.' },
  parameters: {
    docs: {
      description: {
        story:
          'The field is a text input with `role="spinbutton"` and its value, lowest and highest value (`aria-valuenow`, `aria-valuemin`, `aria-valuemax`), named by its label. Arrow Up and Arrow Down change the value by one step, Page Up and Page Down by ten, Home and End go to the limits. The buttons are left out of the Tab order, as the pattern asks, but screen readers can still press them; they are disabled at the limits. A prefix or a suffix is read with the value (`aria-valuetext`, such as "€ 12.50"). The typed text is read when the field loses focus or on Enter, with `.` or `,` as the decimal separator, and the value is shown with the separator of the current language.',
      },
    },
  },
};
