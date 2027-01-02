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
 * @file toggle-group.stories.tsx
 * @description Storybook stories of ToggleGroup: the playground, the
 * appearances, the colors, the sizes, the states, several choices, icons only,
 * the full width, a form and the accessibility notes.
 */

import { useState, type CSSProperties } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import {
  Italic,
  LayoutGrid,
  LetterB,
  List,
  TextAlignCenter,
  TextAlignEnd,
  TextAlignJustify,
  TextAlignStart,
  Underline,
} from 'lucide-react';
import { action } from 'storybook/actions';
import { OhmyuiButton } from '../button/button.js';
import {
  OhmyuiToggleGroup,
  type OhmyuiToggleGroupAppearance,
  type OhmyuiToggleGroupOption,
  type OhmyuiToggleGroupSize,
  type OhmyuiToggleGroupValue,
  type OhmyuiToggleGroupVariant,
} from './toggle-group.js';

const variants: OhmyuiToggleGroupVariant[] = [
  'primary',
  'secondary',
  'tertiary',
  'success',
  'warning',
  'error',
  'info',
  'neutral',
];
const appearances: OhmyuiToggleGroupAppearance[] = [
  'filled',
  'outline',
  'ghost',
];
const sizes: OhmyuiToggleGroupSize[] = ['xs', 'sm', 'md', 'lg'];

const periods: OhmyuiToggleGroupOption[] = [
  { label: 'Day', value: 'day' },
  { label: 'Week', value: 'week' },
  { label: 'Month', value: 'month' },
  { label: 'Year', value: 'year' },
];
const views: OhmyuiToggleGroupOption[] = [
  { label: 'List', value: 'list', icon: <List /> },
  { label: 'Grid', value: 'grid', icon: <LayoutGrid /> },
];
const textStyles: OhmyuiToggleGroupOption[] = [
  { label: 'Bold', value: 'bold', icon: <LetterB /> },
  { label: 'Italic', value: 'italic', icon: <Italic /> },
  { label: 'Underline', value: 'underline', icon: <Underline /> },
];
const alignments: OhmyuiToggleGroupOption[] = [
  { label: 'Align left', value: 'left', icon: <TextAlignStart /> },
  { label: 'Align center', value: 'center', icon: <TextAlignCenter /> },
  { label: 'Align right', value: 'right', icon: <TextAlignEnd /> },
  { label: 'Justify', value: 'justify', icon: <TextAlignJustify /> },
];

/** Column of groups. */
const column: CSSProperties = { display: 'grid', gap: 20 };

/** Form with a required period and the styles that the group keeps. */
function ChartForm() {
  const [period, setPeriod] = useState<OhmyuiToggleGroupValue | null>(null);
  const [sent, setSent] = useState('');
  return (
    <form
      noValidate
      style={column}
      action={(data) => {
        setSent(
          `period ${data.get('period') ?? 'null'}, styles ${data.getAll('style').join(', ')}`,
        );
      }}
    >
      <OhmyuiToggleGroup
        label="Period"
        name="period"
        required
        options={periods}
        value={period}
        errorMessage={sent && period === null ? 'Choose a period.' : ''}
        onValueChange={setPeriod}
      />
      <OhmyuiToggleGroup
        label="Text style"
        name="style"
        multiple
        options={textStyles}
        defaultValue={['italic']}
      />
      <span>
        <OhmyuiButton type="submit" label="Save" size="sm" />
      </span>
      <code>sent: {sent || 'nothing yet'}</code>
    </form>
  );
}

const meta: Meta<typeof OhmyuiToggleGroup> = {
  title: 'Components/ToggleGroup',
  component: OhmyuiToggleGroup,
  argTypes: {
    variant: { control: 'select', options: variants },
    appearance: { control: 'select', options: appearances },
    size: { control: 'select', options: sizes },
    multiple: { control: 'boolean' },
    iconOnly: { control: 'boolean' },
    fullWidth: { control: 'boolean' },
    label: { control: 'text' },
    ariaLabel: { control: 'text' },
    hint: { control: 'text' },
    errorMessage: { control: 'text' },
    successMessage: { control: 'text' },
    disabled: { control: 'boolean' },
    required: { control: 'boolean' },
    options: { control: false },
  },
  args: {
    label: 'Period',
    ariaLabel: '',
    hint: '',
    errorMessage: '',
    successMessage: '',
    variant: 'primary',
    appearance: 'filled',
    size: 'md',
    iconOnly: false,
    fullWidth: false,
    disabled: false,
    required: false,
    options: periods,
    defaultValue: 'week',
    onValueChange: action('onValueChange'),
  },
};
export default meta;
type Story = StoryObj<typeof OhmyuiToggleGroup>;

/* Playground */
export const Playground: Story = {};

/* Appearances */
export const Appearances: Story = {
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          '`filled` puts the options on a track, like the pill tabs; `outline` joins them inside a border, like a group of buttons; `ghost` keeps them apart without a border.',
      },
    },
  },
  render: () => (
    <div style={column}>
      {appearances.map((appearance) => (
        <OhmyuiToggleGroup
          key={appearance}
          label={appearance}
          appearance={appearance}
          options={periods}
          defaultValue="week"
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
          'The chosen options take the gradient of the color, as the active pill tab; `neutral` is a white option on the track.',
      },
    },
  },
  render: () => (
    <div
      style={{
        ...column,
        gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
      }}
    >
      {variants.map((variant) => (
        <OhmyuiToggleGroup
          key={variant}
          label={variant}
          variant={variant}
          options={views}
          defaultValue="grid"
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
        <OhmyuiToggleGroup
          key={size}
          label={`Size ${size}`}
          size={size}
          options={views}
          defaultValue="list"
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
      <OhmyuiToggleGroup
        label="Error"
        errorMessage="Choose a period."
        required
        options={periods}
      />
      <OhmyuiToggleGroup
        label="Success"
        successMessage="The chart shows this period."
        options={periods}
        defaultValue="month"
      />
      <OhmyuiToggleGroup
        label="Disabled option"
        hint="Monthly data is not ready yet."
        options={[periods[0], periods[1], { ...periods[2], disabled: true }]}
        defaultValue="day"
      />
      <OhmyuiToggleGroup
        label="Disabled"
        disabled
        options={periods}
        defaultValue="week"
      />
    </div>
  ),
};

/* Behavior */
export const Multiple: Story = {
  name: 'Behavior / Several choices',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'With `multiple` each option is on or off, and `value`, `defaultValue` and `onValueChange` work with the list of the chosen values, in the order of the options.',
      },
    },
  },
  render: () => (
    <OhmyuiToggleGroup
      label="Text style"
      multiple
      appearance="outline"
      variant="neutral"
      options={textStyles}
      defaultValue={['bold']}
      onValueChange={action('onValueChange')}
    />
  ),
};
export const IconOnly: Story = {
  name: 'Behavior / Icons only',
  args: {
    label: 'Alignment',
    iconOnly: true,
    options: alignments,
    defaultValue: 'left',
  },
  parameters: {
    docs: {
      description: {
        story:
          'With `iconOnly` the options show only their icons, as square buttons, and screen readers still read their text ("Align left").',
      },
    },
  },
};
export const FullWidth: Story = {
  name: 'Behavior / Full width',
  args: { fullWidth: true, label: 'Range of the chart' },
  parameters: {
    docs: {
      description: {
        story:
          'With `fullWidth` the options share the width of the container in equal parts.',
      },
    },
  },
};
export const InAForm: Story = {
  name: 'Behavior / In a form',
  parameters: { controls: { disable: true } },
  render: () => <ChartForm />,
};

/* Accessibility */
export const Accessibility: Story = {
  name: 'Accessibility / Native inputs',
  parameters: {
    docs: {
      description: {
        story:
          'Each option is a native input hidden behind its button. Without `multiple` the inputs are radio buttons in a fieldset with the radio group role: Tab goes to the chosen option, the arrow keys move between the options and choose them. With `multiple` they are checkboxes, each in the Tab order and switched with Space. Screen readers read the name of the group from the label and the state of each option ("Week, radio button, checked"). The focus ring is on the button of the input that has the focus. With `iconOnly` the text of each option stays in the page, hidden, as its name.',
      },
    },
  },
};
