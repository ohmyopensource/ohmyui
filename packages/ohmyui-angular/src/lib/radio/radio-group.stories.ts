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
 * @file radio-group.stories.ts
 * @description Storybook stories of RadioGroupComponent: the playground, the
 * colors, the sizes, the orientations, the cards, the states, the label on
 * the left, a reactive form and the accessibility notes.
 */

import type { Meta, StoryObj } from '@storybook/angular-vite';
import { moduleMetadata } from '@storybook/angular-vite';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { fn } from 'storybook/test';
import { RadioGroupComponent } from './radio-group';
import type { RadioOption, RadioVariant } from './radio-group';

const frequencies: RadioOption[] = [
  { label: 'Daily', value: 'daily' },
  { label: 'Weekly', value: 'weekly' },
  { label: 'Monthly', value: 'monthly' },
  { label: 'Never', value: 'never', disabled: true },
];

const plans: RadioOption[] = [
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

const variants: RadioVariant[] = [
  'primary',
  'secondary',
  'tertiary',
  'success',
  'warning',
  'error',
  'info',
  'neutral',
];

const meta: Meta<RadioGroupComponent> = {
  title: 'Components/RadioGroup',
  component: RadioGroupComponent,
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
    valueChange: { action: 'valueChange' },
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
    valueChange: fn(),
  },
};
export default meta;
type Story = StoryObj<RadioGroupComponent>;

/* Playground */
export const Playground: Story = {};

/* Variants */
export const Variants: Story = {
  parameters: { controls: { disable: true } },
  render: () => ({
    props: { variants, options: frequencies.slice(0, 2) },
    template: `
      <div style="display: grid; gap: 16px">
        @for (variant of variants; track variant) {
          <ohmyui-radio-group
            orientation="horizontal"
            size="sm"
            [label]="variant"
            [variant]="variant"
            [options]="options"
            value="daily"
          />
        }
      </div>
    `,
  }),
};

/* Sizes */
export const Sizes: Story = {
  parameters: { controls: { disable: true } },
  render: () => ({
    props: { sizes: ['xs', 'sm', 'md', 'lg'], options: frequencies },
    template: `
      <div style="display: grid; gap: 24px">
        @for (size of sizes; track size) {
          <ohmyui-radio-group
            orientation="horizontal"
            [label]="size"
            [size]="size"
            [options]="options"
            value="weekly"
          />
        }
      </div>
    `,
  }),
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
  render: () => ({
    props: { options: frequencies },
    template: `
      <div style="display: grid; gap: 28px">
        <ohmyui-radio-group label="Hint" hint="You can change it later." [options]="options" value="daily" />
        <ohmyui-radio-group label="Error" errorMessage="Choose how often." [options]="options" [required]="true" />
        <ohmyui-radio-group label="Success" successMessage="Preference saved." [options]="options" value="monthly" />
        <ohmyui-radio-group label="Disabled" [options]="options" value="weekly" [disabled]="true" />
      </div>
    `,
  }),
};

/* Label positions */
export const LabelLeft: Story = {
  name: 'Label / Left',
  args: { labelPosition: 'left' },
};

/* Behavior */
export const ReactiveForm: Story = {
  name: 'Behavior / Reactive form',
  decorators: [moduleMetadata({ imports: [ReactiveFormsModule] })],
  parameters: { controls: { disable: true } },
  render: () => ({
    props: {
      options: plans,
      control: new FormControl<string | null>(null, Validators.required),
    },
    template: `
      <div style="display: grid; gap: 12px; max-width: 420px">
        <ohmyui-radio-group
          label="Plan"
          appearance="card"
          [required]="true"
          [options]="options"
          [formControl]="control"
          [errorMessage]="control.touched && control.invalid ? 'Choose a plan.' : ''"
        />
        <code>value: {{ control.value === null ? 'null' : control.value }}</code>
      </div>
    `,
  }),
};

/* Accessibility */
export const Accessibility: Story = {
  name: 'Accessibility / Native radio group',
  args: { options: plans, label: 'Plan', required: true },
  parameters: {
    docs: {
      description: {
        story:
          'The options are native radio buttons with one name inside a `fieldset` with `role="radiogroup"`, named by its legend: Tab reaches the chosen option, the arrow keys move between options and choose them, and disabled options are skipped. `aria-required`, `aria-invalid` and `aria-describedby` sit on the group; each description is linked to its radio button.',
      },
    },
  },
};
