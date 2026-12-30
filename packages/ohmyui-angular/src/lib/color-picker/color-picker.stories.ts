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
 * @file color-picker.stories.ts
 * @description Storybook stories of ColorPickerComponent: the playground, the
 * appearances, the colors, the sizes, the states, the forms of the value,
 * the opacity, suggested colors with names, a reactive form and the
 * accessibility notes.
 */

import type { Meta, StoryObj } from '@storybook/angular-vite';
import { moduleMetadata } from '@storybook/angular-vite';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { fn } from 'storybook/test';
import { ColorPickerComponent } from './color-picker';
import type {
  ColorPickerSwatch,
  ColorPickerValue,
  ColorPickerVariant,
} from './color-picker';

const variants: ColorPickerVariant[] = [
  'primary',
  'secondary',
  'tertiary',
  'success',
  'warning',
  'error',
  'info',
];

/** Suggested colors with their names. */
const palette: ColorPickerSwatch[] = [
  { color: '#ef4444', label: 'Red' },
  { color: '#f97316', label: 'Orange' },
  { color: '#eab308', label: 'Yellow' },
  { color: '#22c55e', label: 'Green' },
  { color: '#14b8a6', label: 'Teal' },
  { color: '#3b82f6', label: 'Blue' },
  { color: '#6366f1', label: 'Indigo' },
  { color: '#a855f7', label: 'Purple' },
  { color: '#ec4899', label: 'Pink' },
  { color: '#64748b', label: 'Slate' },
  { color: '#111827', label: 'Ink' },
  { color: '#ffffff', label: 'White' },
];

const meta: Meta<ColorPickerComponent> = {
  title: 'Components/ColorPicker',
  component: ColorPickerComponent,
  argTypes: {
    variant: { control: 'select', options: variants },
    appearance: {
      control: 'select',
      options: ['outline', 'filled', 'ghost'],
    },
    size: { control: 'select', options: ['xs', 'sm', 'md', 'lg', 'xl'] },
    format: { control: 'select', options: ['hex', 'rgb', 'hsl'] },
    label: { control: 'text' },
    ariaLabel: { control: 'text' },
    placeholder: { control: 'text' },
    hint: { control: 'text' },
    errorMessage: { control: 'text' },
    successMessage: { control: 'text' },
    alpha: { control: 'boolean' },
    eyeDropper: { control: 'boolean' },
    clearable: { control: 'boolean' },
    disabled: { control: 'boolean' },
    required: { control: 'boolean' },
    value: { control: 'text' },
    swatches: { control: 'object' },
    valueChange: { action: 'valueChange' },
  },
  args: {
    label: 'Accent color',
    ariaLabel: '',
    placeholder: '',
    hint: '',
    errorMessage: '',
    successMessage: '',
    variant: 'primary',
    appearance: 'outline',
    size: 'md',
    format: 'hex',
    alpha: false,
    eyeDropper: true,
    clearable: true,
    disabled: false,
    required: false,
    value: '#3b82f6',
    swatches: palette,
    valueChange: fn(),
  },
  render: (args) => ({
    props: args,
    template: `
      <div style="max-width: 320px">
        <ohmyui-color-picker
          [label]="label" [ariaLabel]="ariaLabel" [placeholder]="placeholder"
          [hint]="hint" [errorMessage]="errorMessage"
          [successMessage]="successMessage" [variant]="variant"
          [appearance]="appearance" [size]="size" [format]="format"
          [alpha]="alpha" [eyeDropper]="eyeDropper" [clearable]="clearable"
          [disabled]="disabled" [required]="required" [value]="value"
          [swatches]="swatches"
          (valueChange)="valueChange($event)"
        />
      </div>
    `,
  }),
};
export default meta;
type Story = StoryObj<ColorPickerComponent>;

/* Playground */
export const Playground: Story = {};

/* Appearances */
export const Appearances: Story = {
  parameters: { controls: { disable: true } },
  render: () => ({
    template: `
      <div style="display: grid; gap: 24px; max-width: 320px">
        <ohmyui-color-picker label="Outline" appearance="outline" value="#14b8a6" />
        <ohmyui-color-picker label="Filled" appearance="filled" value="#14b8a6" />
        <ohmyui-color-picker label="Ghost" appearance="ghost" value="#14b8a6" />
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
          'The color of the component shows on the border and the ring of the focused field, on the button while the dialog is open, on the focus rings of the dialog and around the chosen suggested color; the swatch always shows the chosen color.',
      },
    },
  },
  render: () => ({
    props: { variants },
    template: `
      <div style="display: grid; gap: 16px; max-width: 320px">
        @for (variant of variants; track variant) {
          <ohmyui-color-picker [label]="variant" [variant]="variant" value="#a855f7" />
        }
      </div>
    `,
  }),
};

/* Sizes */
export const Sizes: Story = {
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'The dialog follows the field: smaller for `xs` and `sm`, medium for `md` and `lg`, larger for `xl`.',
      },
    },
  },
  render: () => ({
    props: { sizes: ['xs', 'sm', 'md', 'lg', 'xl'], palette },
    template: `
      <div style="display: grid; gap: 16px; max-width: 320px">
        @for (size of sizes; track size) {
          <ohmyui-color-picker [label]="'Size ' + size" [size]="size" value="#f97316" [clearable]="true" [swatches]="palette" />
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
      <div style="display: grid; gap: 20px; max-width: 320px">
        <ohmyui-color-picker label="Hint" hint="Type a color or open the dialog." />
        <ohmyui-color-picker label="Error" errorMessage="Choose a darker color for the text." value="#fde68a" />
        <ohmyui-color-picker label="Success" successMessage="The text is readable on this color." value="#1e3a8a" />
        <ohmyui-color-picker label="Required" [required]="true" />
        <ohmyui-color-picker label="Disabled" [disabled]="true" value="#22c55e" />
      </div>
    `,
  }),
};

/* Behavior */
export const Formats: Story = {
  name: 'Behavior / Forms of the value',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'The field accepts a color in hex (with 3, 4, 6 or 8 digits), `rgb()` or `hsl()` form, and `format` decides the form of the value and of the text: `#3b82f6`, `rgb(59, 130, 246)` or `hsl(217, 91%, 60%)`.',
      },
    },
  },
  render: () => ({
    template: `
      <div style="display: grid; gap: 20px; max-width: 320px">
        <ohmyui-color-picker label="Hex" format="hex" value="#3b82f6" />
        <ohmyui-color-picker label="RGB" format="rgb" value="#3b82f6" />
        <ohmyui-color-picker label="HSL" format="hsl" value="#3b82f6" />
      </div>
    `,
  }),
};

export const Opacity: Story = {
  name: 'Behavior / Opacity',
  args: {
    label: 'Overlay',
    alpha: true,
    format: 'rgb',
    value: 'rgba(17, 24, 39, 0.6)',
  },
  parameters: {
    docs: {
      description: {
        story:
          'With `alpha` the dialog has an opacity slider over a checkerboard, and a color below full opacity is written with it: `#11182799`, `rgba(17, 24, 39, 0.6)` or `hsla(…)`.',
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
      control: new FormControl<ColorPickerValue>(null, [Validators.required]),
      palette,
    },
    template: `
      <div style="display: grid; gap: 12px; max-width: 320px">
        <ohmyui-color-picker
          label="Brand color"
          [required]="true"
          [swatches]="palette"
          [formControl]="control"
          [errorMessage]="control.touched && control.invalid ? 'Choose a color.' : ''"
        />
        <code>value: {{ control.value ?? 'null' }}</code>
      </div>
    `,
  }),
};

/* Accessibility */
export const Accessibility: Story = {
  name: 'Accessibility / Color dialog',
  args: { hint: 'Alt + Arrow Down opens the dialog from the field.' },
  parameters: {
    docs: {
      description: {
        story:
          'The field is a text input named by its label and described by the forms it accepts, so a color can be typed; Enter or leaving the field reads it, and Escape gives back the chosen color. The swatch is only a picture of the color. The button after the field has `aria-haspopup="dialog"` and `aria-expanded`, and its name says the chosen color, such as "Change color, #3b82f6". In the dialog the focus goes to the color area, a slider described as a "2D slider" whose value says the saturation and the brightness: Left and Right change the saturation, Up and Down the brightness, with Shift or Page Up and Page Down by ten. The hue and opacity sliders are native range inputs whose values say the degrees and the percent. The eye dropper button shows only where the browser has one. The suggested colors are a listbox named by their names, with one option in the Tab order. Enter closes the dialog, Escape closes it and gives back the color it had, and the focus goes back to the button or the field.',
      },
    },
  },
};
