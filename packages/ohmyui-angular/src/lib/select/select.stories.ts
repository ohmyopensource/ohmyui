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
 * @file select.stories.ts
 * @description Storybook stories of SelectComponent: the playground, the
 * appearances, the colors, the sizes and the states, search, groups, multiple
 * choice, a reactive form and the accessibility notes.
 */

import type { Meta, StoryObj } from '@storybook/angular-vite';
import { moduleMetadata } from '@storybook/angular-vite';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { fn } from 'storybook/test';
import { SelectComponent } from './select';
import type { SelectOption, SelectVariant } from './select';

const languages: SelectOption[] = [
  { label: 'TypeScript', value: 'ts' },
  { label: 'Dart', value: 'dart' },
  { label: 'Java', value: 'java' },
  { label: 'Kotlin', value: 'kotlin' },
  { label: 'COBOL', value: 'cobol', disabled: true },
  { label: 'Python', value: 'python' },
  { label: 'Rust', value: 'rust' },
];

const cities: SelectOption[] = [
  'Ancona',
  'Bari',
  'Bologna',
  'Cagliari',
  'Campobasso',
  'Cantù',
  'Catanzaro',
  'Chieti',
  'Città di Castello',
  'Firenze',
  'Foggia',
  'Forlì',
  'Genova',
  'Milano',
  'Napoli',
  'Palermo',
  'Perugia',
  'Roma',
  'Torino',
  'Venezia',
].map((city) => ({ label: city, value: city.toLowerCase() }));

const stack: SelectOption[] = [
  {
    label: 'Angular',
    value: 'angular',
    group: 'Frontend',
    description: 'Signals, standalone components',
  },
  {
    label: 'React',
    value: 'react',
    group: 'Frontend',
    description: 'Hooks and server components',
  },
  {
    label: 'Flutter',
    value: 'flutter',
    group: 'Frontend',
    description: 'One code base for mobile and web',
  },
  {
    label: 'Spring Boot',
    value: 'spring',
    group: 'Backend',
    description: 'Java and Kotlin services',
  },
  {
    label: 'NestJS',
    value: 'nest',
    group: 'Backend',
    description: 'TypeScript on Node.js',
  },
  {
    label: 'PostgreSQL',
    value: 'postgres',
    group: 'Database',
    description: 'Relational',
  },
  {
    label: 'MongoDB',
    value: 'mongo',
    group: 'Database',
    description: 'Documents',
  },
];

const variants: SelectVariant[] = [
  'primary',
  'secondary',
  'tertiary',
  'success',
  'warning',
  'error',
  'info',
];

const meta: Meta<SelectComponent> = {
  title: 'Components/Select',
  component: SelectComponent,
  argTypes: {
    variant: { control: 'select', options: variants },
    appearance: { control: 'select', options: ['outline', 'filled', 'ghost'] },
    size: { control: 'select', options: ['xs', 'sm', 'md', 'lg', 'xl'] },
    label: { control: 'text' },
    placeholder: { control: 'text' },
    hint: { control: 'text' },
    errorMessage: { control: 'text' },
    successMessage: { control: 'text' },
    multiple: { control: 'boolean' },
    searchable: { control: 'boolean' },
    clearable: { control: 'boolean' },
    disabled: { control: 'boolean' },
    required: { control: 'boolean' },
    loading: { control: 'boolean' },
    maxHeight: { control: { type: 'number', min: 80, step: 20 } },
    options: { control: 'object' },
    valueChange: { action: 'valueChange' },
    selectChange: { action: 'selectChange' },
    cleared: { action: 'cleared' },
    opened: { action: 'opened' },
    closed: { action: 'closed' },
  },
  args: {
    options: languages,
    label: 'Language',
    placeholder: '',
    hint: '',
    errorMessage: '',
    successMessage: '',
    variant: 'primary',
    appearance: 'outline',
    size: 'md',
    multiple: false,
    searchable: false,
    clearable: true,
    disabled: false,
    required: false,
    loading: false,
    maxHeight: 260,
    valueChange: fn(),
    selectChange: fn(),
    cleared: fn(),
    opened: fn(),
    closed: fn(),
  },
};
export default meta;
type Story = StoryObj<SelectComponent>;

/* Playground */
export const Playground: Story = {};

/* Appearances */
export const Appearances: Story = {
  parameters: { controls: { disable: true } },
  render: () => ({
    props: { options: languages },
    template: `
      <div style="display: grid; gap: 24px; max-width: 360px">
        <ohmyui-select label="Outline" appearance="outline" [options]="options" value="ts" />
        <ohmyui-select label="Filled" appearance="filled" [options]="options" value="dart" />
        <ohmyui-select label="Ghost" appearance="ghost" [options]="options" value="java" />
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
          'The color shows on the focused field, on the check of the chosen options and on the search field.',
      },
    },
  },
  render: () => ({
    props: { variants, options: languages },
    template: `
      <div style="display: grid; gap: 16px; max-width: 360px">
        @for (variant of variants; track variant) {
          <ohmyui-select
            size="sm"
            [label]="variant"
            [variant]="variant"
            [options]="options"
            value="ts"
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
    props: { sizes: ['xs', 'sm', 'md', 'lg', 'xl'], options: languages },
    template: `
      <div style="display: grid; gap: 16px; max-width: 360px">
        @for (size of sizes; track size) {
          <ohmyui-select [size]="size" [options]="options" value="ts" [clearable]="true" />
        }
      </div>
    `,
  }),
};

/* States */
export const States: Story = {
  parameters: { controls: { disable: true } },
  render: () => ({
    props: { options: languages },
    template: `
      <div style="display: grid; gap: 24px; max-width: 360px">
        <ohmyui-select label="Hint" hint="Main language of the project." [options]="options" />
        <ohmyui-select label="Error" errorMessage="Choose a language." [options]="options" [required]="true" />
        <ohmyui-select label="Success" successMessage="Supported language." [options]="options" value="dart" />
        <ohmyui-select label="Disabled" [options]="options" value="ts" [disabled]="true" />
        <ohmyui-select label="Loading" [options]="[]" [loading]="true" />
      </div>
    `,
  }),
};

/* Behavior */
export const Search: Story = {
  name: 'Behavior / Search',
  args: {
    options: cities,
    label: 'City',
    searchable: true,
    maxHeight: 220,
  },
  parameters: {
    docs: {
      description: {
        story:
          'The search ignores case and accents: "cantu" finds Cantù. Typing on the closed field opens the list and starts the search.',
      },
    },
  },
};

export const Multiple: Story = {
  name: 'Behavior / Multiple',
  args: {
    options: stack,
    label: 'Stack',
    multiple: true,
    value: ['angular', 'spring'],
  },
};

export const ReactiveForm: Story = {
  name: 'Behavior / Reactive form',
  decorators: [moduleMetadata({ imports: [ReactiveFormsModule] })],
  parameters: { controls: { disable: true } },
  render: () => ({
    props: {
      options: languages,
      control: new FormControl<string | null>(null, Validators.required),
    },
    template: `
      <div style="display: grid; gap: 12px; max-width: 360px">
        <ohmyui-select
          label="Language"
          [required]="true"
          [options]="options"
          [formControl]="control"
          [errorMessage]="control.touched && control.invalid ? 'Choose a language.' : ''"
        />
        <code>value: {{ control.value === null ? 'null' : control.value }}</code>
      </div>
    `,
  }),
};

/* Content */
export const Groups: Story = {
  name: 'Content / Groups and second lines',
  args: { options: stack, label: 'Technology', searchable: true },
  parameters: {
    docs: {
      description: {
        story:
          'Options with a `group` gather under its name; a `description` adds a second line. The search shows the typed text in bold.',
      },
    },
  },
};

/* Accessibility */
export const Accessibility: Story = {
  name: 'Accessibility / Combobox and listbox',
  args: { options: stack, label: 'Technology' },
  parameters: {
    docs: {
      description: {
        story:
          'The field is a `combobox` named by its label, with `aria-expanded` and `aria-activedescendant`: the focus stays on it while the arrow keys, Home, End and typed letters move through the options, Enter or Space chooses and Escape closes. The list is a `listbox`, with `aria-multiselectable` for multiple choice; each group is a `group` named by its label. With search the focus moves to the search field, and a status region reads how many options match. Messages are linked with `aria-describedby`, and an error sets `aria-invalid`. The list opens in the top layer of the page, so a dialog or a scrolling container does not cut it.',
      },
    },
  },
};
