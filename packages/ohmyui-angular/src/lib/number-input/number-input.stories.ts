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
 * @file number-input.stories.ts
 * @description Storybook stories of NumberInputComponent: the playground, the
 * appearances, the colors, the sizes, the places of the buttons, the states,
 * a prefix and a suffix, decimals, a reactive form and the accessibility
 * notes.
 */

import type { Meta, StoryObj } from '@storybook/angular-vite';
import { moduleMetadata } from '@storybook/angular-vite';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { fn } from 'storybook/test';
import { NumberInputComponent } from './number-input';
import type { NumberInputVariant } from './number-input';

const variants: NumberInputVariant[] = [
  'primary',
  'secondary',
  'tertiary',
  'success',
  'warning',
  'error',
  'info',
];

const meta: Meta<NumberInputComponent> = {
  title: 'Components/NumberInput',
  component: NumberInputComponent,
  argTypes: {
    variant: { control: 'select', options: variants },
    appearance: {
      control: 'select',
      options: ['outline', 'filled', 'ghost'],
    },
    size: { control: 'select', options: ['xs', 'sm', 'md', 'lg', 'xl'] },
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
    value: { control: 'number' },
    valueChange: { action: 'valueChange' },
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
    value: 2,
    valueChange: fn(),
  },
  render: (args) => ({
    props: args,
    template: `
      <div style="max-width: 280px">
        <ohmyui-number-input
          [label]="label" [ariaLabel]="ariaLabel" [placeholder]="placeholder"
          [hint]="hint" [errorMessage]="errorMessage" [successMessage]="successMessage"
          [variant]="variant" [appearance]="appearance" [size]="size" [controls]="controls"
          [min]="min" [max]="max" [step]="step" [precision]="precision"
          [prefix]="prefix" [suffix]="suffix" [disabled]="disabled"
          [readonly]="readonly" [required]="required" [value]="value"
          (valueChange)="valueChange($event)"
        />
      </div>
    `,
  }),
};
export default meta;
type Story = StoryObj<NumberInputComponent>;

/* Playground */
export const Playground: Story = {};

/* Appearances */
export const Appearances: Story = {
  parameters: { controls: { disable: true } },
  render: () => ({
    template: `
      <div style="display: grid; gap: 24px; max-width: 280px">
        <ohmyui-number-input label="Outline" appearance="outline" [value]="3" />
        <ohmyui-number-input label="Filled" appearance="filled" [value]="3" />
        <ohmyui-number-input label="Ghost" appearance="ghost" [value]="3" />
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
          'The color shows on the border and the ring of the focused field.',
      },
    },
  },
  render: () => ({
    props: { variants },
    template: `
      <div style="display: grid; gap: 16px; max-width: 280px">
        @for (variant of variants; track variant) {
          <ohmyui-number-input [label]="variant" [variant]="variant" [value]="5" />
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
      <div style="display: grid; gap: 16px; max-width: 280px">
        @for (size of sizes; track size) {
          <ohmyui-number-input [label]="'Size ' + size" [size]="size" [value]="8" />
        }
      </div>
    `,
  }),
};

/* Controls */
export const Controls: Story = {
  parameters: { controls: { disable: true } },
  render: () => ({
    template: `
      <div style="display: grid; gap: 24px; max-width: 280px">
        <ohmyui-number-input label="Buttons on the sides" controls="sides" [value]="4" />
        <ohmyui-number-input label="Buttons at the end" controls="end" [value]="4" />
        <ohmyui-number-input label="No buttons" controls="none" [value]="4" hint="Arrow Up and Arrow Down still change the value." />
      </div>
    `,
  }),
};

/* States */
export const States: Story = {
  parameters: { controls: { disable: true } },
  render: () => ({
    template: `
      <div style="display: grid; gap: 20px; max-width: 280px">
        <ohmyui-number-input label="Empty" placeholder="0" />
        <ohmyui-number-input label="Hint" hint="From 1 to 8 people." [min]="1" [max]="8" [value]="2" />
        <ohmyui-number-input label="Tickets" errorMessage="Only 4 tickets are left." [value]="6" />
        <ohmyui-number-input label="Rooms" successMessage="Available." [value]="2" />
        <ohmyui-number-input label="At the limit" [min]="0" [max]="5" [value]="5" />
        <ohmyui-number-input label="Read-only" [readonly]="true" [value]="7" />
        <ohmyui-number-input label="Disabled" [disabled]="true" [value]="7" />
      </div>
    `,
  }),
};

/* Content */
export const PrefixSuffix: Story = {
  name: 'Content / Prefix and suffix',
  parameters: { controls: { disable: true } },
  render: () => ({
    template: `
      <div style="display: grid; gap: 20px; max-width: 280px">
        <ohmyui-number-input label="Price" prefix="€" [min]="0" [step]="0.5" [precision]="2" [value]="12.5" controls="end" />
        <ohmyui-number-input label="Weight" suffix="kg" [min]="0" [max]="200" [step]="0.1" [value]="72.4" />
        <ohmyui-number-input label="Discount" suffix="%" [min]="0" [max]="100" [step]="5" [value]="15" />
      </div>
    `,
  }),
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
    value: 21.5,
    hint: 'Type 21,75 or 21.75: it is rounded to one decimal.',
  },
};

export const ReactiveForm: Story = {
  name: 'Behavior / Reactive form',
  decorators: [moduleMetadata({ imports: [ReactiveFormsModule] })],
  parameters: { controls: { disable: true } },
  render: () => ({
    props: {
      control: new FormControl<number | null>(null, [
        Validators.required,
        Validators.min(18),
      ]),
    },
    template: `
      <div style="display: grid; gap: 12px; max-width: 280px">
        <ohmyui-number-input
          label="Age"
          [required]="true"
          [formControl]="control"
          [errorMessage]="control.touched && control.invalid ? 'Enter an age of 18 or more.' : ''"
        />
        <code>value: {{ control.value === null ? 'null' : control.value }}</code>
      </div>
    `,
  }),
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
