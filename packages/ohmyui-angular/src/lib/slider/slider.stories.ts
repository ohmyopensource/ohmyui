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
 * @file slider.stories.ts
 * @description Storybook stories of SliderComponent: the playground, the
 * colors, the sizes, the states, a range with two thumbs, marks, a slider
 * without a visible label, a reactive form and the accessibility notes.
 */

import type { Meta, StoryObj } from '@storybook/angular-vite';
import { moduleMetadata } from '@storybook/angular-vite';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { fn } from 'storybook/test';
import { SliderComponent } from './slider';
import type { SliderMark, SliderVariant } from './slider';

const variants: SliderVariant[] = [
  'primary',
  'secondary',
  'tertiary',
  'success',
  'warning',
  'error',
  'info',
  'neutral',
];

const levels: SliderMark[] = [
  { value: 0, label: 'Off' },
  { value: 25, label: 'Low' },
  { value: 50, label: 'Medium' },
  { value: 75, label: 'High' },
  { value: 100, label: 'Max' },
];

const meta: Meta<SliderComponent> = {
  title: 'Components/Slider',
  component: SliderComponent,
  argTypes: {
    variant: { control: 'select', options: variants },
    size: { control: 'select', options: ['xs', 'sm', 'md', 'lg'] },
    label: { control: 'text' },
    ariaLabel: { control: 'text' },
    hint: { control: 'text' },
    errorMessage: { control: 'text' },
    successMessage: { control: 'text' },
    min: { control: 'number' },
    max: { control: 'number' },
    step: { control: 'number' },
    range: { control: 'boolean' },
    showValue: { control: 'boolean' },
    disabled: { control: 'boolean' },
    formatValue: { control: false },
    marks: { control: false },
    valueChange: { action: 'valueChange' },
    committed: { action: 'committed' },
  },
  args: {
    label: 'Volume',
    ariaLabel: '',
    hint: '',
    errorMessage: '',
    successMessage: '',
    variant: 'primary',
    size: 'md',
    min: 0,
    max: 100,
    step: 1,
    range: false,
    value: 40,
    showValue: true,
    disabled: false,
    valueChange: fn(),
    committed: fn(),
  },
  render: (args) => ({
    props: args,
    template: `
      <div style="max-width: 420px">
        <ohmyui-slider
          [label]="label" [ariaLabel]="ariaLabel" [hint]="hint"
          [errorMessage]="errorMessage" [successMessage]="successMessage"
          [variant]="variant" [size]="size" [min]="min" [max]="max" [step]="step"
          [range]="range" [value]="value" [showValue]="showValue" [disabled]="disabled"
          (valueChange)="valueChange($event)" (committed)="committed($event)"
        />
      </div>
    `,
  }),
};
export default meta;
type Story = StoryObj<SliderComponent>;

/* Playground */
export const Playground: Story = {};

/* Variants */
export const Variants: Story = {
  parameters: { controls: { disable: true } },
  render: () => ({
    props: { variants },
    template: `
      <div style="display: grid; gap: 16px; max-width: 420px">
        @for (variant of variants; track variant; let i = $index) {
          <ohmyui-slider [label]="variant" [variant]="variant" [value]="30 + i * 8" />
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
      <div style="display: grid; gap: 16px; max-width: 420px">
        @for (size of sizes; track size) {
          <ohmyui-slider [label]="'Size ' + size" [size]="size" [value]="60" />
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
      <div style="display: grid; gap: 20px; max-width: 420px">
        <ohmyui-slider label="Hint" hint="Applies to every speaker." [value]="40" />
        <ohmyui-slider label="Volume" errorMessage="Too loud for this room." [value]="95" [showValue]="true" />
        <ohmyui-slider label="Brightness" successMessage="Saved." [value]="70" />
        <ohmyui-slider label="Disabled" [disabled]="true" [value]="30" />
        <ohmyui-slider label="Disabled range" [disabled]="true" [range]="true" [value]="[20, 70]" />
      </div>
    `,
  }),
};

/* Content */
export const Range: Story = {
  name: 'Content / Range',
  parameters: { controls: { disable: true } },
  render: () => ({
    props: { euro: (value: number) => `€ ${value}` },
    template: `
      <div style="max-width: 420px">
      <ohmyui-slider
        label="Price"
        [range]="true"
        [min]="0"
        [max]="500"
        [step]="10"
        [value]="[100, 350]"
        [showValue]="true"
        [formatValue]="euro"
        hint="Drag a thumb, or press the track to move the nearest one."
      />
      </div>
    `,
  }),
};

export const Marks: Story = {
  name: 'Content / Marks',
  parameters: { controls: { disable: true } },
  render: () => ({
    props: { levels },
    template: `
      <div style="display: grid; gap: 24px; max-width: 420px">
        <ohmyui-slider label="Fan speed" [step]="25" [value]="50" [marks]="levels" variant="info" />
        <ohmyui-slider label="Opening hours" [range]="true" [min]="0" [max]="24" [step]="1" [value]="[9, 18]" [showValue]="true" [marks]="[{ value: 0, label: '0:00' }, { value: 6 }, { value: 12, label: '12:00' }, { value: 18 }, { value: 24, label: '24:00' }]" variant="tertiary" />
      </div>
    `,
  }),
};

export const NoVisibleLabel: Story = {
  name: 'Content / Without a visible label',
  args: { label: '', ariaLabel: 'Zoom', showValue: false, value: 70 },
};

/* Behavior */
export const ReactiveForm: Story = {
  name: 'Behavior / Reactive form',
  decorators: [moduleMetadata({ imports: [ReactiveFormsModule] })],
  parameters: { controls: { disable: true } },
  render: () => ({
    props: {
      volume: new FormControl(35),
      budget: new FormControl<[number, number]>([200, 800]),
    },
    template: `
      <div style="display: grid; gap: 16px; max-width: 420px">
        <ohmyui-slider label="Volume" [formControl]="volume" />
        <ohmyui-slider label="Budget" [range]="true" [min]="0" [max]="1000" [step]="50" [formControl]="budget" />
        <code>volume: {{ volume.value }}, budget: {{ budget.value }}</code>
      </div>
    `,
  }),
};

/* Accessibility */
export const Accessibility: Story = {
  name: 'Accessibility / Native sliders',
  args: { hint: 'Arrows move by one step, Page Up and Page Down by more.' },
  parameters: {
    docs: {
      description: {
        story:
          'Each thumb is a native `<input type="range">`: arrows, Page Up, Page Down, Home and End move it, and screen readers read it as a slider with its value. A single slider is named by its label; the two thumbs of a range are named by the label followed by "Minimum" and "Maximum" in the current language. `formatValue` gives the text that screen readers read, such as "€ 350" instead of 350. The message is linked with `aria-describedby`, and an error sets `aria-invalid`. The area of each thumb is at least 24 pixels high.',
      },
    },
  },
};
