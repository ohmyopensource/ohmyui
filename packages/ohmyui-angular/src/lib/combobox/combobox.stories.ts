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
 * @file combobox.stories.ts
 * @description Storybook stories of ComboboxComponent: the playground, the
 * appearances, the colors, the sizes, the states, groups and second lines,
 * free text, options from a server, a reactive form and the accessibility
 * notes.
 */

import type { Meta, StoryObj } from '@storybook/angular-vite';
import { moduleMetadata } from '@storybook/angular-vite';
import { Component, OnDestroy, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { fn } from 'storybook/test';
import { ComboboxComponent } from './combobox';
import type { ComboboxOption, ComboboxVariant } from './combobox';

const cities: ComboboxOption[] = [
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
  'Isernia',
  'Milano',
  'Napoli',
  'Palermo',
  'Perugia',
  'Roma',
  'Termoli',
  'Torino',
  'Venezia',
].map((city) => ({ label: city, value: city.toLowerCase() }));

const stack: ComboboxOption[] = [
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
    label: 'COBOL',
    value: 'cobol',
    group: 'Backend',
    description: 'Not available',
    disabled: true,
  },
  {
    label: 'PostgreSQL',
    value: 'postgres',
    group: 'Database',
    description: 'Relational',
  },
];

const variants: ComboboxVariant[] = [
  'primary',
  'secondary',
  'tertiary',
  'success',
  'warning',
  'error',
  'info',
];

/** Loads the cities that match the typed text after a short wait. */
@Component({
  selector: 'ohmyui-combobox-server-story',
  standalone: true,
  imports: [ComboboxComponent],
  template: `
    <div style="display: grid; gap: 12px; max-width: 320px">
      <ohmyui-combobox
        label="City"
        placeholder="Type at least two letters"
        filter="none"
        hint="The options come from a simulated server, 600 ms after the last key."
        [minLength]="2"
        [options]="options()"
        [loading]="loading()"
        [(value)]="value"
        (searchChange)="search($event)"
      />
      <code>value: {{ value ?? 'null' }}</code>
    </div>
  `,
})
class ComboboxServerStoryComponent implements OnDestroy {
  readonly options = signal<ComboboxOption[]>([]);
  readonly loading = signal(false);
  value: string | number | null = null;
  private timer?: ReturnType<typeof setTimeout>;

  search(term: string): void {
    clearTimeout(this.timer);
    const text = term.trim().toLowerCase();
    if (text.length < 2) {
      this.loading.set(false);
      this.options.set([]);
      return;
    }
    this.loading.set(true);
    this.timer = setTimeout(() => {
      this.options.set(
        cities.filter((city) => city.label.toLowerCase().includes(text)),
      );
      this.loading.set(false);
    }, 600);
  }

  ngOnDestroy(): void {
    clearTimeout(this.timer);
  }
}

const meta: Meta<ComboboxComponent> = {
  title: 'Components/Combobox',
  component: ComboboxComponent,
  argTypes: {
    variant: { control: 'select', options: variants },
    appearance: {
      control: 'select',
      options: ['outline', 'filled', 'ghost'],
    },
    size: { control: 'select', options: ['xs', 'sm', 'md', 'lg', 'xl'] },
    filter: {
      control: 'select',
      options: ['contains', 'startsWith', 'none'],
    },
    label: { control: 'text' },
    ariaLabel: { control: 'text' },
    placeholder: { control: 'text' },
    hint: { control: 'text' },
    errorMessage: { control: 'text' },
    successMessage: { control: 'text' },
    allowCustom: { control: 'boolean' },
    clearable: { control: 'boolean' },
    disabled: { control: 'boolean' },
    required: { control: 'boolean' },
    loading: { control: 'boolean' },
    minLength: { control: 'number' },
    maxHeight: { control: 'number' },
    value: { control: 'text' },
    valueChange: { action: 'valueChange' },
    searchChange: { action: 'searchChange' },
  },
  args: {
    options: cities,
    label: 'City',
    ariaLabel: '',
    placeholder: 'Search a city',
    hint: '',
    errorMessage: '',
    successMessage: '',
    variant: 'primary',
    appearance: 'outline',
    size: 'md',
    filter: 'contains',
    allowCustom: false,
    clearable: true,
    disabled: false,
    required: false,
    loading: false,
    minLength: 0,
    maxHeight: 280,
    value: null,
    valueChange: fn(),
    searchChange: fn(),
  },
  render: (args) => ({
    props: args,
    template: `
      <div style="max-width: 320px">
        <ohmyui-combobox
          [options]="options" [label]="label" [ariaLabel]="ariaLabel"
          [placeholder]="placeholder" [hint]="hint" [errorMessage]="errorMessage"
          [successMessage]="successMessage" [variant]="variant"
          [appearance]="appearance" [size]="size" [filter]="filter"
          [allowCustom]="allowCustom" [clearable]="clearable" [disabled]="disabled"
          [required]="required" [loading]="loading" [minLength]="minLength"
          [maxHeight]="maxHeight" [value]="value"
          (valueChange)="valueChange($event)" (searchChange)="searchChange($event)"
        />
      </div>
    `,
  }),
};
export default meta;
type Story = StoryObj<ComboboxComponent>;

/* Playground */
export const Playground: Story = {};

/* Appearances */
export const Appearances: Story = {
  parameters: { controls: { disable: true } },
  render: () => ({
    props: { cities },
    template: `
      <div style="display: grid; gap: 24px; max-width: 320px">
        <ohmyui-combobox label="Outline" appearance="outline" placeholder="Search a city" [options]="cities" />
        <ohmyui-combobox label="Filled" appearance="filled" placeholder="Search a city" [options]="cities" />
        <ohmyui-combobox label="Ghost" appearance="ghost" placeholder="Search a city" [options]="cities" />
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
          'The color shows on the border and the ring of the focused field and on the chosen option of the list.',
      },
    },
  },
  render: () => ({
    props: { variants, cities },
    template: `
      <div style="display: grid; gap: 16px; max-width: 320px">
        @for (variant of variants; track variant) {
          <ohmyui-combobox [label]="variant" [variant]="variant" [options]="cities" value="roma" />
        }
      </div>
    `,
  }),
};

/* Sizes */
export const Sizes: Story = {
  parameters: { controls: { disable: true } },
  render: () => ({
    props: { sizes: ['xs', 'sm', 'md', 'lg', 'xl'], cities },
    template: `
      <div style="display: grid; gap: 16px; max-width: 320px">
        @for (size of sizes; track size) {
          <ohmyui-combobox [label]="'Size ' + size" [size]="size" [options]="cities" value="milano" [clearable]="true" />
        }
      </div>
    `,
  }),
};

/* States */
export const States: Story = {
  parameters: { controls: { disable: true } },
  render: () => ({
    props: { cities },
    template: `
      <div style="display: grid; gap: 20px; max-width: 320px">
        <ohmyui-combobox label="Hint" hint="Start typing to filter the cities." placeholder="Search a city" [options]="cities" />
        <ohmyui-combobox label="Error" errorMessage="Choose a city of the list." [options]="cities" value="bari" />
        <ohmyui-combobox label="Success" successMessage="Delivery available." [options]="cities" value="torino" />
        <ohmyui-combobox label="Loading" [loading]="true" placeholder="Loading cities" [options]="[]" />
        <ohmyui-combobox label="Disabled" [disabled]="true" [options]="cities" value="napoli" />
      </div>
    `,
  }),
};

/* Content */
export const Groups: Story = {
  name: 'Content / Groups and second lines',
  args: {
    options: stack,
    label: 'Technology',
    placeholder: 'Search a technology',
    value: 'spring',
  },
};

/* Behavior */
export const FreeText: Story = {
  name: 'Behavior / Free text',
  args: {
    label: 'Department',
    placeholder: 'Choose or type a department',
    options: [
      'Engineering',
      'Design',
      'Marketing',
      'Sales',
      'Customer support',
    ].map((name) => ({ label: name, value: name })),
    allowCustom: true,
    hint: 'A name that is not in the list is kept as it is typed.',
  },
};

export const ServerSearch: Story = {
  name: 'Behavior / Options from a server',
  decorators: [moduleMetadata({ imports: [ComboboxServerStoryComponent] })],
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'With `filter="none"` the combobox shows the options as they arrive. `searchChange` emits the typed text after `debounce` milliseconds; the page loads the options and sets `loading` meanwhile. `minLength` keeps the list closed until enough letters are typed.',
      },
    },
  },
  render: () => ({
    template: `<ohmyui-combobox-server-story />`,
  }),
};

export const ReactiveForm: Story = {
  name: 'Behavior / Reactive form',
  decorators: [moduleMetadata({ imports: [ReactiveFormsModule] })],
  parameters: { controls: { disable: true } },
  render: () => ({
    props: {
      cities,
      control: new FormControl<string | number | null>(null, [
        Validators.required,
      ]),
    },
    template: `
      <div style="display: grid; gap: 12px; max-width: 320px">
        <ohmyui-combobox
          label="City of birth"
          placeholder="Search a city"
          [required]="true"
          [options]="cities"
          [formControl]="control"
          [errorMessage]="control.touched && control.invalid ? 'Choose a city.' : ''"
        />
        <code>value: {{ control.value ?? 'null' }}</code>
      </div>
    `,
  }),
};

/* Accessibility */
export const Accessibility: Story = {
  name: 'Accessibility / Editable combobox',
  args: { hint: 'Arrow Down opens the list; Enter chooses the option.' },
  parameters: {
    docs: {
      description: {
        story:
          'The field is a text input with `role="combobox"` and `aria-autocomplete="list"`, named by its label, with `aria-expanded`, `aria-controls` and `aria-activedescendant`: the focus stays in the field while Arrow Down and Arrow Up move through the options. Typing filters the options and highlights the first match, so that Enter chooses it; Alt + Arrow Down opens the list without moving, Alt + Arrow Up closes it. Escape closes the list, then gives back the chosen option, then clears the field. When the focus leaves, a text that matches a label chooses that option; any other text becomes the value with `allowCustom`, otherwise the field goes back to the chosen option. The button at the end is out of the Tab order, as the pattern asks. A status region reads how many options match, or that they are loading. The list opens in the top layer of the page, so a dialog or a scrolling container does not cut it.',
      },
    },
  },
};
