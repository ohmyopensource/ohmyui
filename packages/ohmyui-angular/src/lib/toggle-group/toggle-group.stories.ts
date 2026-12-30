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
 * @file toggle-group.stories.ts
 * @description Storybook stories of ToggleGroupComponent: the playground,
 * the appearances, the colors, the sizes, the states, several choices,
 * icons only, the full width, a reactive form and the accessibility notes.
 */

import type { Meta, StoryObj } from '@storybook/angular-vite';
import { moduleMetadata } from '@storybook/angular-vite';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  LucideTextAlignCenter,
  LucideTextAlignJustify,
  LucideTextAlignStart,
  LucideTextAlignEnd,
  LucideLetterB,
  LucideItalic,
  LucideLayoutGrid,
  LucideList,
  LucideUnderline,
} from '@lucide/angular';
import { fn } from 'storybook/test';
import { ToggleGroupComponent } from './toggle-group';
import type {
  ToggleGroupOption,
  ToggleGroupValue,
  ToggleGroupVariant,
} from './toggle-group';

const variants: ToggleGroupVariant[] = [
  'primary',
  'secondary',
  'tertiary',
  'success',
  'warning',
  'error',
  'info',
  'neutral',
];

const periods: ToggleGroupOption[] = [
  { label: 'Day', value: 'day' },
  { label: 'Week', value: 'week' },
  { label: 'Month', value: 'month' },
  { label: 'Year', value: 'year' },
];

const views: ToggleGroupOption[] = [
  { label: 'List', value: 'list', icon: LucideList.icon },
  { label: 'Grid', value: 'grid', icon: LucideLayoutGrid.icon },
];

const textStyles: ToggleGroupOption[] = [
  { label: 'Bold', value: 'bold', icon: LucideLetterB.icon },
  { label: 'Italic', value: 'italic', icon: LucideItalic.icon },
  { label: 'Underline', value: 'underline', icon: LucideUnderline.icon },
];

const alignments: ToggleGroupOption[] = [
  { label: 'Align left', value: 'left', icon: LucideTextAlignStart.icon },
  { label: 'Align center', value: 'center', icon: LucideTextAlignCenter.icon },
  { label: 'Align right', value: 'right', icon: LucideTextAlignEnd.icon },
  { label: 'Justify', value: 'justify', icon: LucideTextAlignJustify.icon },
];

const meta: Meta<ToggleGroupComponent> = {
  title: 'Components/ToggleGroup',
  component: ToggleGroupComponent,
  argTypes: {
    variant: { control: 'select', options: variants },
    appearance: {
      control: 'select',
      options: ['filled', 'outline', 'ghost'],
    },
    size: { control: 'select', options: ['xs', 'sm', 'md', 'lg'] },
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
    options: { control: 'object' },
    value: { control: 'object' },
    valueChange: { action: 'valueChange' },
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
    multiple: false,
    iconOnly: false,
    fullWidth: false,
    disabled: false,
    required: false,
    options: periods,
    value: 'week',
    valueChange: fn(),
  },
  render: (args) => ({
    props: args,
    template: `
      <ohmyui-toggle-group
        [label]="label" [ariaLabel]="ariaLabel" [hint]="hint"
        [errorMessage]="errorMessage" [successMessage]="successMessage"
        [variant]="variant" [appearance]="appearance" [size]="size"
        [multiple]="multiple" [iconOnly]="iconOnly" [fullWidth]="fullWidth"
        [disabled]="disabled" [required]="required" [options]="options"
        [value]="value"
        (valueChange)="value = $event; valueChange($event)"
      />
    `,
  }),
};
export default meta;
type Story = StoryObj<ToggleGroupComponent>;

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
  render: () => ({
    props: { periods },
    template: `
      <div style="display: grid; gap: 20px">
        <ohmyui-toggle-group label="Filled" appearance="filled" [options]="periods" value="week" />
        <ohmyui-toggle-group label="Outline" appearance="outline" [options]="periods" value="week" />
        <ohmyui-toggle-group label="Ghost" appearance="ghost" [options]="periods" value="week" />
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
          'The chosen options take the gradient of the color, as the active pill tab; `neutral` is a white option on the track.',
      },
    },
  },
  render: () => ({
    props: { variants, views },
    template: `
      <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 20px">
        @for (variant of variants; track variant) {
          <ohmyui-toggle-group [label]="variant" [variant]="variant" [options]="views" value="grid" />
        }
      </div>
    `,
  }),
};

/* Sizes */
export const Sizes: Story = {
  parameters: { controls: { disable: true } },
  render: () => ({
    props: { sizes: ['xs', 'sm', 'md', 'lg'], views },
    template: `
      <div style="display: grid; gap: 16px">
        @for (size of sizes; track size) {
          <ohmyui-toggle-group [label]="'Size ' + size" [size]="size" [options]="views" value="list" />
        }
      </div>
    `,
  }),
};

/* States */
export const States: Story = {
  parameters: { controls: { disable: true } },
  render: () => ({
    props: {
      periods,
      partly: [periods[0], periods[1], { ...periods[2], disabled: true }],
    },
    template: `
      <div style="display: grid; gap: 20px">
        <ohmyui-toggle-group label="Error" errorMessage="Choose a period." [required]="true" [options]="periods" />
        <ohmyui-toggle-group label="Success" successMessage="The chart shows this period." [options]="periods" value="month" />
        <ohmyui-toggle-group label="Disabled option" hint="Monthly data is not ready yet." [options]="partly" value="day" />
        <ohmyui-toggle-group label="Disabled" [disabled]="true" [options]="periods" value="week" />
      </div>
    `,
  }),
};

/* Behavior */
export const Multiple: Story = {
  name: 'Behavior / Several choices',
  args: {
    label: 'Text style',
    multiple: true,
    appearance: 'outline',
    variant: 'neutral',
    options: textStyles,
    value: ['bold'],
  },
  parameters: {
    docs: {
      description: {
        story:
          'With `multiple` each option is on or off and the value is the list of the chosen values, in the order of the options.',
      },
    },
  },
};

export const IconOnly: Story = {
  name: 'Behavior / Icons only',
  args: {
    label: 'Alignment',
    iconOnly: true,
    options: alignments,
    value: 'left',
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

export const ReactiveForm: Story = {
  name: 'Behavior / Reactive form',
  decorators: [moduleMetadata({ imports: [ReactiveFormsModule] })],
  parameters: { controls: { disable: true } },
  render: () => ({
    props: {
      periods,
      textStyles,
      period: new FormControl<ToggleGroupValue | null>(null, [
        Validators.required,
      ]),
      styles: new FormControl<ToggleGroupValue[]>(['italic']),
    },
    template: `
      <div style="display: grid; gap: 16px">
        <ohmyui-toggle-group
          label="Period"
          [required]="true"
          [options]="periods"
          [formControl]="period"
          [errorMessage]="period.touched && period.invalid ? 'Choose a period.' : ''"
        />
        <ohmyui-toggle-group label="Text style" [multiple]="true" [options]="textStyles" [formControl]="styles" />
        <code>period: {{ period.value }}, styles: {{ styles.value?.join(', ') }}</code>
      </div>
    `,
  }),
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
