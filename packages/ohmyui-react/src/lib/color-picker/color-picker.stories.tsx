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
 * @file color-picker.stories.tsx
 * @description Storybook stories of ColorPicker: the playground, the
 * appearances, the colors, the sizes, the states, the forms of the value, the
 * opacity, a form and the accessibility notes.
 */

import { useState, type CSSProperties } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { action } from 'storybook/actions';
import { OhmyuiButton } from '../button/button.js';
import {
  OhmyuiColorPicker,
  type OhmyuiColorPickerAppearance,
  type OhmyuiColorPickerFormat,
  type OhmyuiColorPickerSize,
  type OhmyuiColorPickerSwatch,
  type OhmyuiColorPickerValue,
  type OhmyuiColorPickerVariant,
} from './color-picker.js';

const variants: OhmyuiColorPickerVariant[] = [
  'primary',
  'secondary',
  'tertiary',
  'success',
  'warning',
  'error',
  'info',
];
const appearances: OhmyuiColorPickerAppearance[] = [
  'outline',
  'filled',
  'ghost',
];
const sizes: OhmyuiColorPickerSize[] = ['xs', 'sm', 'md', 'lg', 'xl'];
const formats: OhmyuiColorPickerFormat[] = ['hex', 'rgb', 'hsl'];

/** Suggested colors with their names. */
const palette: OhmyuiColorPickerSwatch[] = [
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

/** Column of fields. */
const column: CSSProperties = { display: 'grid', gap: 20, maxWidth: 320 };

/** Form that shows an error message until a color is chosen. */
function BrandForm() {
  const [color, setColor] = useState<OhmyuiColorPickerValue>(null);
  const [sent, setSent] = useState(false);
  return (
    <form noValidate style={column} action={() => setSent(true)}>
      <OhmyuiColorPicker
        label="Brand color"
        name="brand"
        required
        swatches={palette}
        value={color}
        errorMessage={sent && color === null ? 'Choose a color.' : ''}
        onValueChange={setColor}
      />
      <span>
        <OhmyuiButton type="submit" label="Save" size="sm" />
      </span>
      <code>value: {color ?? 'null'}</code>
    </form>
  );
}

const meta: Meta<typeof OhmyuiColorPicker> = {
  title: 'Components/ColorPicker',
  component: OhmyuiColorPicker,
  argTypes: {
    variant: { control: 'select', options: variants },
    appearance: { control: 'select', options: appearances },
    size: { control: 'select', options: sizes },
    format: { control: 'select', options: formats },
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
    swatches: { control: 'object' },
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
    defaultValue: '#3b82f6',
    swatches: palette,
    onValueChange: action('onValueChange'),
    onCleared: action('onCleared'),
    onOpened: action('onOpened'),
    onClosed: action('onClosed'),
  },
  render: (args) => (
    <div style={column}>
      <OhmyuiColorPicker {...args} />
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
        <OhmyuiColorPicker
          key={appearance}
          label={appearance}
          appearance={appearance}
          defaultValue="#14b8a6"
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
          'The color of the component shows on the border and the ring of the focused field, on the button while the dialog is open, on the focus rings of the dialog and around the chosen suggested color; the swatch always shows the chosen color.',
      },
    },
  },
  render: () => (
    <div style={column}>
      {variants.map((variant) => (
        <OhmyuiColorPicker
          key={variant}
          label={variant}
          variant={variant}
          defaultValue="#a855f7"
        />
      ))}
    </div>
  ),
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
  render: () => (
    <div style={column}>
      {sizes.map((size) => (
        <OhmyuiColorPicker
          key={size}
          label={`Size ${size}`}
          size={size}
          defaultValue="#f97316"
          clearable
          swatches={palette}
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
      <OhmyuiColorPicker label="Hint" hint="Type a color or open the dialog." />
      <OhmyuiColorPicker
        label="Error"
        errorMessage="Choose a darker color for the text."
        defaultValue="#fde68a"
      />
      <OhmyuiColorPicker
        label="Success"
        successMessage="The text is readable on this color."
        defaultValue="#1e3a8a"
      />
      <OhmyuiColorPicker label="Required" required />
      <OhmyuiColorPicker label="Disabled" disabled defaultValue="#22c55e" />
    </div>
  ),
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
  render: () => (
    <div style={column}>
      {formats.map((format) => (
        <OhmyuiColorPicker
          key={format}
          label={format}
          format={format}
          defaultValue="#3b82f6"
        />
      ))}
    </div>
  ),
};
export const Opacity: Story = {
  name: 'Behavior / Opacity',
  args: {
    label: 'Overlay',
    alpha: true,
    format: 'rgb',
    defaultValue: 'rgba(17, 24, 39, 0.6)',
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
export const InAForm: Story = {
  name: 'Behavior / In a form',
  parameters: { controls: { disable: true } },
  render: () => <BrandForm />,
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
