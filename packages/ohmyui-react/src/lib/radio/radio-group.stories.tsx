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
 * @file radio-group.stories.tsx
 * @description Storybook stories of RadioGroup: the playground, the colors,
 * the sizes, the orientations, the cards, the states, the label on the left, a
 * form and the accessibility notes.
 */

import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { action } from 'storybook/actions';
import { useArgs } from 'storybook/preview-api';
import { OhmyuiButton } from '../button/button.js';
import {
  OhmyuiRadioGroup,
  type OhmyuiRadioGroupProps,
  type OhmyuiRadioOption,
  type OhmyuiRadioVariant,
} from './radio-group.js';

const valueChange = action('onValueChange');

const frequencies: OhmyuiRadioOption[] = [
  { label: 'Daily', value: 'daily' },
  { label: 'Weekly', value: 'weekly' },
  { label: 'Monthly', value: 'monthly' },
  { label: 'Never', value: 'never', disabled: true },
];

const plans: OhmyuiRadioOption[] = [
  {
    label: 'Free',
    value: 'free',
    description: 'Up to 3 projects, community support.',
  },
  {
    label: 'Pro',
    value: 'pro',
    description: 'Unlimited projects, priority support.',
  },
  {
    label: 'Team',
    value: 'team',
    description: 'Everything in Pro, with shared workspaces.',
  },
];

const variants: OhmyuiRadioVariant[] = [
  'primary',
  'secondary',
  'tertiary',
  'success',
  'warning',
  'error',
  'info',
  'neutral',
];

/** Form that shows an error message until a plan is chosen. */
function PlanForm() {
  const [plan, setPlan] = useState<string | number | null>(null);
  const [sent, setSent] = useState(false);
  return (
    <form
      noValidate
      style={{
        display: 'grid',
        justifyItems: 'start',
        gap: 16,
        maxWidth: 420,
      }}
      action={() => setSent(true)}
    >
      <OhmyuiRadioGroup
        label="Plan"
        name="plan"
        appearance="card"
        required
        options={plans}
        value={plan}
        errorMessage={sent && plan === null ? 'Choose a plan.' : ''}
        onValueChange={setPlan}
      />
      <OhmyuiButton type="submit" label="Continue" size="sm" />
      <code>value: {plan ?? 'null'}</code>
    </form>
  );
}

const meta: Meta<typeof OhmyuiRadioGroup> = {
  title: 'Components/RadioGroup',
  component: OhmyuiRadioGroup,
  argTypes: {
    variant: { control: 'select', options: variants },
    size: { control: 'select', options: ['xs', 'sm', 'md', 'lg'] },
    orientation: { control: 'select', options: ['vertical', 'horizontal'] },
    appearance: { control: 'select', options: ['default', 'card'] },
    labelPosition: { control: 'select', options: ['right', 'left'] },
    label: { control: 'text' },
    hint: { control: 'text' },
    errorMessage: { control: 'text' },
    successMessage: { control: 'text' },
    required: { control: 'boolean' },
    disabled: { control: 'boolean' },
    options: { control: 'object' },
    value: { control: 'text' },
  },
  args: {
    options: frequencies,
    label: 'Email digest',
    hint: '',
    errorMessage: '',
    successMessage: '',
    variant: 'primary',
    size: 'md',
    orientation: 'vertical',
    appearance: 'default',
    labelPosition: 'right',
    required: false,
    disabled: false,
    value: 'weekly',
  },
  render: function Render(args) {
    const [, updateArgs] = useArgs<OhmyuiRadioGroupProps>();
    return (
      <OhmyuiRadioGroup
        {...args}
        onValueChange={(value) => {
          valueChange(value);
          updateArgs({ value });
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
    <div style={{ display: 'grid', gap: 16 }}>
      {variants.map((variant) => (
        <OhmyuiRadioGroup
          key={variant}
          orientation="horizontal"
          size="sm"
          label={variant}
          variant={variant}
          options={frequencies.slice(0, 2)}
          defaultValue="daily"
        />
      ))}
    </div>
  ),
};

/* Sizes */
export const Sizes: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={{ display: 'grid', gap: 24 }}>
      {(['xs', 'sm', 'md', 'lg'] as const).map((size) => (
        <OhmyuiRadioGroup
          key={size}
          orientation="horizontal"
          label={size}
          size={size}
          options={frequencies}
          defaultValue="weekly"
        />
      ))}
    </div>
  ),
};

/* Orientations */
export const Horizontal: Story = {
  name: 'Orientation / Horizontal',
  args: { orientation: 'horizontal' },
};

/* Cards */
export const Cards: Story = {
  name: 'Appearance / Cards',
  args: {
    options: plans,
    label: 'Plan',
    appearance: 'card',
    value: 'pro',
  },
};
export const CardsHorizontal: Story = {
  name: 'Appearance / Cards in a row',
  args: {
    options: plans,
    label: 'Plan',
    appearance: 'card',
    orientation: 'horizontal',
    value: 'pro',
  },
};

/* States */
export const States: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={{ display: 'grid', gap: 28 }}>
      <OhmyuiRadioGroup
        label="Hint"
        hint="You can change it later."
        options={frequencies}
        defaultValue="daily"
      />
      <OhmyuiRadioGroup
        label="Error"
        errorMessage="Choose how often."
        options={frequencies}
        required
      />
      <OhmyuiRadioGroup
        label="Success"
        successMessage="Preference saved."
        options={frequencies}
        defaultValue="monthly"
      />
      <OhmyuiRadioGroup
        label="Disabled"
        options={frequencies}
        defaultValue="weekly"
        disabled
      />
    </div>
  ),
};

/* Label positions */
export const LabelLeft: Story = {
  name: 'Label / Left',
  args: { labelPosition: 'left' },
};

/* Behavior */
export const InAForm: Story = {
  name: 'Behavior / In a form',
  parameters: { controls: { disable: true } },
  render: () => <PlanForm />,
};

/* Accessibility */
export const Accessibility: Story = {
  name: 'Accessibility / Native radio group',
  args: { options: plans, label: 'Plan', value: 'free', required: true },
  parameters: {
    docs: {
      description: {
        story:
          'The options are native radio buttons with one name inside a `fieldset` with `role="radiogroup"`, named by its legend: Tab reaches the chosen option, the arrow keys move between options and choose them, and disabled options are skipped. `aria-required`, `aria-invalid` and `aria-describedby` sit on the group; each description is linked to its radio button.',
      },
    },
  },
};
