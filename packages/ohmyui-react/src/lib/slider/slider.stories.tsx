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
 * @file slider.stories.tsx
 * @description Storybook stories of Slider: the playground, the colors, the
 * sizes, the states, a range with two thumbs, marks, a slider without a
 * visible label, a form and the accessibility notes.
 */

import { useState, type CSSProperties } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { action } from 'storybook/actions';
import { OhmyuiButton } from '../button/button.js';
import {
  OhmyuiSlider,
  type OhmyuiSliderMark,
  type OhmyuiSliderSize,
  type OhmyuiSliderVariant,
} from './slider.js';

const variants: OhmyuiSliderVariant[] = [
  'primary',
  'secondary',
  'tertiary',
  'success',
  'warning',
  'error',
  'info',
  'neutral',
];
const sizes: OhmyuiSliderSize[] = ['xs', 'sm', 'md', 'lg'];

const levels: OhmyuiSliderMark[] = [
  { value: 0, label: 'Off' },
  { value: 25, label: 'Low' },
  { value: 50, label: 'Medium' },
  { value: 75, label: 'High' },
  { value: 100, label: 'Max' },
];
const hours: OhmyuiSliderMark[] = [
  { value: 0, label: '0:00' },
  { value: 6 },
  { value: 12, label: '12:00' },
  { value: 18 },
  { value: 24, label: '24:00' },
];

/** Column of sliders. */
const column: CSSProperties = { display: 'grid', gap: 20, maxWidth: 420 };

/** Form with a controlled slider and a range that keeps its own values. */
function SettingsForm() {
  const [volume, setVolume] = useState(35);
  const [sent, setSent] = useState('');
  return (
    <form
      style={column}
      action={(data) => {
        setSent(
          `volume ${data.get('volume')}, budget ${data.get('budget-start')} to ${data.get('budget-end')}`,
        );
      }}
    >
      <OhmyuiSlider
        label="Volume"
        name="volume"
        value={volume}
        onValueChange={setVolume}
        showValue
      />
      <OhmyuiSlider
        label="Budget"
        name="budget"
        range
        max={1000}
        step={50}
        defaultValue={[200, 800]}
        showValue
      />
      <span>
        <OhmyuiButton type="submit" label="Save" size="sm" />
      </span>
      <code>sent: {sent || 'nothing yet'}</code>
    </form>
  );
}

const meta: Meta<typeof OhmyuiSlider> = {
  title: 'Components/Slider',
  component: OhmyuiSlider,
  argTypes: {
    variant: { control: 'select', options: variants },
    size: { control: 'select', options: sizes },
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
    marks: { control: 'object' },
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
    defaultValue: 40,
    showValue: true,
    disabled: false,
    onValueChange: action('onValueChange'),
    onCommitted: action('onCommitted'),
  },
  render: (args) => (
    <div style={column}>
      <OhmyuiSlider {...args} />
    </div>
  ),
};
export default meta;
type Story = StoryObj<typeof OhmyuiSlider>;

/* Playground */
export const Playground: Story = {};

/* Variants */
export const Variants: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={column}>
      {variants.map((variant, index) => (
        <OhmyuiSlider
          key={variant}
          label={variant}
          variant={variant}
          defaultValue={30 + index * 8}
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
        <OhmyuiSlider
          key={size}
          label={`Size ${size}`}
          size={size}
          defaultValue={60}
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
      <OhmyuiSlider
        label="Hint"
        hint="Applies to every speaker."
        defaultValue={40}
      />
      <OhmyuiSlider
        label="Volume"
        errorMessage="Too loud for this room."
        defaultValue={95}
        showValue
      />
      <OhmyuiSlider
        label="Brightness"
        successMessage="Saved."
        defaultValue={70}
      />
      <OhmyuiSlider label="Disabled" disabled defaultValue={30} />
      <OhmyuiSlider
        label="Disabled range"
        disabled
        range
        defaultValue={[20, 70]}
      />
    </div>
  ),
};

/* Content */
export const Range: Story = {
  name: 'Content / Range',
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={column}>
      <OhmyuiSlider
        label="Price"
        range
        max={500}
        step={10}
        defaultValue={[100, 350]}
        showValue
        formatValue={(value) => `€ ${value}`}
        hint="Drag a thumb, or press the track to move the nearest one."
        onValueChange={action('onValueChange')}
        onCommitted={action('onCommitted')}
      />
    </div>
  ),
};
export const Marks: Story = {
  name: 'Content / Marks',
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={column}>
      <OhmyuiSlider
        label="Fan speed"
        variant="info"
        step={25}
        defaultValue={50}
        marks={levels}
      />
      <OhmyuiSlider
        label="Opening hours"
        variant="tertiary"
        range
        max={24}
        defaultValue={[9, 18]}
        marks={hours}
        showValue
      />
    </div>
  ),
};
export const NoVisibleLabel: Story = {
  name: 'Content / Without a visible label',
  args: { label: '', ariaLabel: 'Zoom', showValue: false, defaultValue: 70 },
};

/* Behavior */
export const InAForm: Story = {
  name: 'Behavior / In a form',
  parameters: { controls: { disable: true } },
  render: () => <SettingsForm />,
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
