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
 * @file select.stories.tsx
 * @description Storybook stories of Select: the playground, the appearances,
 * the colors, the sizes and the states, search, groups, multiple choice, a
 * form and the accessibility notes.
 */

import { useState, type CSSProperties } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { action } from 'storybook/actions';
import { OhmyuiButton } from '../button/button.js';
import {
  OhmyuiSelect,
  type OhmyuiSelectAppearance,
  type OhmyuiSelectOption,
  type OhmyuiSelectSize,
  type OhmyuiSelectValue,
  type OhmyuiSelectVariant,
} from './select.js';

const languages: OhmyuiSelectOption[] = [
  { label: 'TypeScript', value: 'ts' },
  { label: 'Dart', value: 'dart' },
  { label: 'Java', value: 'java' },
  { label: 'Kotlin', value: 'kotlin' },
  { label: 'COBOL', value: 'cobol', disabled: true },
  { label: 'Python', value: 'python' },
  { label: 'Rust', value: 'rust' },
];

const cities: OhmyuiSelectOption[] = [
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

const stack: OhmyuiSelectOption[] = [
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

const variants: OhmyuiSelectVariant[] = [
  'primary',
  'secondary',
  'tertiary',
  'success',
  'warning',
  'error',
  'info',
];
const appearances: OhmyuiSelectAppearance[] = ['outline', 'filled', 'ghost'];
const sizes: OhmyuiSelectSize[] = ['xs', 'sm', 'md', 'lg', 'xl'];

/** Column of fields. */
const column: CSSProperties = { display: 'grid', gap: 16, maxWidth: 360 };

/** Form that shows an error message until a language is chosen. */
function LanguageForm() {
  const [language, setLanguage] = useState<OhmyuiSelectValue | null>(null);
  const [sent, setSent] = useState(false);
  return (
    <form noValidate style={column} action={() => setSent(true)}>
      <OhmyuiSelect
        label="Language"
        name="language"
        required
        options={languages}
        value={language}
        errorMessage={sent && language === null ? 'Choose a language.' : ''}
        onValueChange={setLanguage}
      />
      <span>
        <OhmyuiButton type="submit" label="Continue" size="sm" />
      </span>
      <code>value: {language ?? 'null'}</code>
    </form>
  );
}

const meta: Meta<typeof OhmyuiSelect> = {
  title: 'Components/Select',
  component: OhmyuiSelect,
  argTypes: {
    variant: { control: 'select', options: variants },
    appearance: { control: 'select', options: appearances },
    size: { control: 'select', options: sizes },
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
    searchable: false,
    clearable: true,
    disabled: false,
    required: false,
    loading: false,
    maxHeight: 260,
    onValueChange: action('onValueChange'),
    onSelectChange: action('onSelectChange'),
    onCleared: action('onCleared'),
    onOpened: action('onOpened'),
    onClosed: action('onClosed'),
  },
};
export default meta;
type Story = StoryObj<typeof OhmyuiSelect>;

/* Playground */
export const Playground: Story = {};

/* Appearances */
export const Appearances: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={column}>
      {appearances.map((appearance) => (
        <OhmyuiSelect
          key={appearance}
          label={appearance}
          appearance={appearance}
          options={languages}
          defaultValue="ts"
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
          'The color shows on the focused field, on the check of the chosen options and on the search field.',
      },
    },
  },
  render: () => (
    <div style={column}>
      {variants.map((variant) => (
        <OhmyuiSelect
          key={variant}
          size="sm"
          label={variant}
          variant={variant}
          options={languages}
          defaultValue="ts"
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
        <OhmyuiSelect
          key={size}
          size={size}
          ariaLabel={size}
          options={languages}
          defaultValue="ts"
          clearable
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
      <OhmyuiSelect
        label="Hint"
        hint="Main language of the project."
        options={languages}
      />
      <OhmyuiSelect
        label="Error"
        errorMessage="Choose a language."
        options={languages}
        required
      />
      <OhmyuiSelect
        label="Success"
        successMessage="Supported language."
        options={languages}
        defaultValue="dart"
      />
      <OhmyuiSelect
        label="Disabled"
        options={languages}
        defaultValue="ts"
        disabled
      />
      <OhmyuiSelect label="Loading" loading />
    </div>
  ),
};

/* Behavior */
export const Searchable: Story = {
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
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'With `multiple` the list stays open while the options are chosen, and `value`, `defaultValue` and `onValueChange` work with an array.',
      },
    },
  },
  render: () => (
    <OhmyuiSelect
      label="Stack"
      multiple
      clearable
      options={stack}
      defaultValue={['angular', 'spring']}
      onValueChange={action('onValueChange')}
    />
  ),
};
export const InAForm: Story = {
  name: 'Behavior / In a form',
  parameters: { controls: { disable: true } },
  render: () => <LanguageForm />,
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
