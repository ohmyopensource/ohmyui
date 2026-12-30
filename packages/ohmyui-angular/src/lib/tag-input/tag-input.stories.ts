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
 * @file tag-input.stories.ts
 * @description Storybook stories of TagInputComponent: the playground, the
 * appearances, the colors, the sizes, the states, suggestions, a limit with
 * its counter, pasted lists, a reactive form and the accessibility notes.
 */

import type { Meta, StoryObj } from '@storybook/angular-vite';
import { moduleMetadata } from '@storybook/angular-vite';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { fn } from 'storybook/test';
import { TagInputComponent } from './tag-input';
import type { TagInputVariant } from './tag-input';

const skills = [
  'Angular',
  'Docker',
  'Flutter',
  'Java',
  'Kotlin',
  'Kubernetes',
  'NestJS',
  'PostgreSQL',
  'React',
  'Rust',
  'Spring Boot',
  'TypeScript',
];

const variants: TagInputVariant[] = [
  'primary',
  'secondary',
  'tertiary',
  'success',
  'warning',
  'error',
  'info',
];

const meta: Meta<TagInputComponent> = {
  title: 'Components/TagInput',
  component: TagInputComponent,
  argTypes: {
    variant: { control: 'select', options: variants },
    appearance: {
      control: 'select',
      options: ['outline', 'filled', 'ghost'],
    },
    size: { control: 'select', options: ['xs', 'sm', 'md', 'lg', 'xl'] },
    label: { control: 'text' },
    ariaLabel: { control: 'text' },
    placeholder: { control: 'text' },
    hint: { control: 'text' },
    errorMessage: { control: 'text' },
    successMessage: { control: 'text' },
    separators: { control: 'object' },
    maxTags: { control: 'number' },
    allowDuplicates: { control: 'boolean' },
    allowCustom: { control: 'boolean' },
    addOnBlur: { control: 'boolean' },
    clearable: { control: 'boolean' },
    disabled: { control: 'boolean' },
    required: { control: 'boolean' },
    loading: { control: 'boolean' },
    value: { control: 'object' },
    suggestions: { control: 'object' },
    valueChange: { action: 'valueChange' },
    added: { action: 'added' },
    removed: { action: 'removed' },
  },
  args: {
    label: 'Skills',
    ariaLabel: '',
    placeholder: 'Add a skill',
    hint: 'Press Enter or type a comma to add a skill.',
    errorMessage: '',
    successMessage: '',
    variant: 'primary',
    appearance: 'outline',
    size: 'md',
    separators: [','],
    maxTags: 0,
    allowDuplicates: false,
    allowCustom: true,
    addOnBlur: true,
    clearable: true,
    disabled: false,
    required: false,
    loading: false,
    value: ['Angular', 'Spring Boot'],
    suggestions: null,
    valueChange: fn(),
    added: fn(),
    removed: fn(),
  },
  render: (args) => ({
    props: args,
    template: `
      <div style="max-width: 420px">
        <ohmyui-tag-input
          [label]="label" [ariaLabel]="ariaLabel" [placeholder]="placeholder"
          [hint]="hint" [errorMessage]="errorMessage" [successMessage]="successMessage"
          [variant]="variant" [appearance]="appearance" [size]="size"
          [separators]="separators" [maxTags]="maxTags"
          [allowDuplicates]="allowDuplicates" [allowCustom]="allowCustom"
          [addOnBlur]="addOnBlur" [clearable]="clearable" [disabled]="disabled"
          [required]="required" [loading]="loading" [value]="value"
          [suggestions]="suggestions"
          (valueChange)="valueChange($event)" (added)="added($event)"
          (removed)="removed($event)"
        />
      </div>
    `,
  }),
};
export default meta;
type Story = StoryObj<TagInputComponent>;

/* Playground */
export const Playground: Story = {};

/* Appearances */
export const Appearances: Story = {
  parameters: { controls: { disable: true } },
  render: () => ({
    props: { tags: ['Angular', 'Java'] },
    template: `
      <div style="display: grid; gap: 24px; max-width: 420px">
        <ohmyui-tag-input label="Outline" appearance="outline" [value]="tags" />
        <ohmyui-tag-input label="Filled" appearance="filled" [value]="tags" />
        <ohmyui-tag-input label="Ghost" appearance="ghost" [value]="tags" />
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
          'The color shows on the border and the ring of the focused field and on the tag whose remove button has the focus.',
      },
    },
  },
  render: () => ({
    props: { variants, tags: ['Design', 'Tokens'] },
    template: `
      <div style="display: grid; gap: 16px; max-width: 420px">
        @for (variant of variants; track variant) {
          <ohmyui-tag-input [label]="variant" [variant]="variant" [value]="tags" />
        }
      </div>
    `,
  }),
};

/* Sizes */
export const Sizes: Story = {
  parameters: { controls: { disable: true } },
  render: () => ({
    props: {
      sizes: ['xs', 'sm', 'md', 'lg', 'xl'],
      tags: ['Angular', 'Flutter'],
    },
    template: `
      <div style="display: grid; gap: 16px; max-width: 420px">
        @for (size of sizes; track size) {
          <ohmyui-tag-input [label]="'Size ' + size" [size]="size" [value]="tags" placeholder="Add" />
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
      many: [
        'Angular',
        'Docker',
        'Flutter',
        'Java',
        'Kotlin',
        'Kubernetes',
        'PostgreSQL',
        'TypeScript',
      ],
    },
    template: `
      <div style="display: grid; gap: 20px; max-width: 420px">
        <ohmyui-tag-input label="Empty" placeholder="Add a skill" hint="Press Enter to add a skill." />
        <ohmyui-tag-input label="More rows" [value]="many" [clearable]="true" />
        <ohmyui-tag-input label="Error" errorMessage="Add at least one skill." placeholder="Add a skill" />
        <ohmyui-tag-input label="Success" successMessage="Your profile is complete." [value]="['Java', 'Kotlin']" />
        <ohmyui-tag-input label="Disabled" [disabled]="true" [value]="['Java', 'Kotlin']" />
      </div>
    `,
  }),
};

/* Content */
export const Suggestions: Story = {
  name: 'Content / Suggestions',
  args: {
    suggestions: skills,
    value: ['Angular'],
    hint: 'Type to see the matching skills, or Arrow Down to see them all.',
  },
};

export const OnlySuggestions: Story = {
  name: 'Content / Only suggestions',
  args: {
    label: 'Languages',
    placeholder: 'Add a language',
    suggestions: ['English', 'French', 'German', 'Italian', 'Spanish'],
    allowCustom: false,
    value: ['Italian'],
    hint: 'Only the languages of the list can be added.',
  },
};

export const Limit: Story = {
  name: 'Content / Limit and counter',
  args: {
    label: 'Topics',
    placeholder: 'Add a topic',
    maxTags: 5,
    value: ['Design', 'Tokens', 'Angular'],
    hint: 'Up to five topics.',
  },
};

/* Behavior */
export const Paste: Story = {
  name: 'Behavior / Pasted lists',
  args: {
    label: 'Emails',
    placeholder: 'Paste a list of emails',
    separators: [',', ';', ' '],
    value: [],
    hint: 'A pasted list becomes one tag for each item: commas, semicolons, spaces and new lines separate them.',
  },
};

export const ReactiveForm: Story = {
  name: 'Behavior / Reactive form',
  decorators: [moduleMetadata({ imports: [ReactiveFormsModule] })],
  parameters: { controls: { disable: true } },
  render: () => ({
    props: {
      skills,
      control: new FormControl<string[]>([], [Validators.required]),
    },
    template: `
      <div style="display: grid; gap: 12px; max-width: 420px">
        <ohmyui-tag-input
          label="Skills"
          placeholder="Add a skill"
          [required]="true"
          [suggestions]="skills"
          [formControl]="control"
          [errorMessage]="control.touched && control.invalid ? 'Add at least one skill.' : ''"
        />
        <code>value: [{{ control.value?.join(', ') }}]</code>
      </div>
    `,
  }),
};

/* Accessibility */
export const Accessibility: Story = {
  name: 'Accessibility / Tags and keyboard',
  args: { suggestions: skills },
  parameters: {
    docs: {
      description: {
        story:
          'The tags are a list before the text field, which is named by the label. Enter or a separator adds the typed text; Backspace in the empty field removes the last tag. Arrow Left in the empty field moves to the remove buttons of the tags, which are out of the Tab order: Arrow Left and Arrow Right move between them, Home and End go to the first and the last, Backspace or Delete removes a tag and moves to the next one, and Escape or Arrow Right after the last tag goes back to the field. Each remove button is named after its tag ("Remove Angular"). A status region reads the tags that are added or removed, and a repeated tag or the limit. With `suggestions` the field is a combobox with a list, as in Combobox. The counter is linked to the field with `aria-describedby` and read as "3 of 5 tags".',
      },
    },
  },
};
