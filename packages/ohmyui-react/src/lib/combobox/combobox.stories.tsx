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
 * @file combobox.stories.tsx
 * @description Storybook stories of Combobox: the playground, the appearances,
 * the colors, the sizes, the states, groups and second lines, free text,
 * options from a server, a form and the accessibility notes.
 */

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { action } from 'storybook/actions';
import { OhmyuiButton } from '../button/button.js';
import {
  OhmyuiCombobox,
  type OhmyuiComboboxAppearance,
  type OhmyuiComboboxOption,
  type OhmyuiComboboxSize,
  type OhmyuiComboboxValue,
  type OhmyuiComboboxVariant,
} from './combobox.js';

const cities: OhmyuiComboboxOption[] = [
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

const stack: OhmyuiComboboxOption[] = [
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

const departments: OhmyuiComboboxOption[] = [
  'Engineering',
  'Design',
  'Marketing',
  'Sales',
  'Customer support',
].map((name) => ({ label: name, value: name }));

const variants: OhmyuiComboboxVariant[] = [
  'primary',
  'secondary',
  'tertiary',
  'success',
  'warning',
  'error',
  'info',
];
const appearances: OhmyuiComboboxAppearance[] = ['outline', 'filled', 'ghost'];
const sizes: OhmyuiComboboxSize[] = ['xs', 'sm', 'md', 'lg', 'xl'];

/** Column of fields. */
const column: CSSProperties = { display: 'grid', gap: 20, maxWidth: 320 };

/** Loads the cities that match the typed text after a short wait. */
function ServerCombobox() {
  const [options, setOptions] = useState<OhmyuiComboboxOption[]>([]);
  const [loading, setLoading] = useState(false);
  const [city, setCity] = useState<OhmyuiComboboxValue | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  function search(text: string): void {
    clearTimeout(timer.current);
    const term = text.trim().toLowerCase();
    if (term.length < 2) {
      setLoading(false);
      setOptions([]);
      return;
    }
    setLoading(true);
    timer.current = setTimeout(() => {
      setOptions(
        cities.filter((item) => item.label.toLowerCase().includes(term)),
      );
      setLoading(false);
    }, 600);
  }

  return (
    <div style={column}>
      <OhmyuiCombobox
        label="City"
        placeholder="Type at least two letters"
        filter="none"
        hint="The options come from a simulated server, 600 ms after the last key."
        minLength={2}
        options={options}
        loading={loading}
        value={city}
        onValueChange={setCity}
        onSearchChange={search}
      />
      <code>value: {city ?? 'null'}</code>
    </div>
  );
}

/** Form that shows an error message until a city is chosen. */
function CityForm() {
  const [city, setCity] = useState<OhmyuiComboboxValue | null>(null);
  const [sent, setSent] = useState(false);
  return (
    <form noValidate style={column} action={() => setSent(true)}>
      <OhmyuiCombobox
        label="City of birth"
        name="city"
        placeholder="Search a city"
        required
        options={cities}
        value={city}
        errorMessage={sent && city === null ? 'Choose a city.' : ''}
        onValueChange={setCity}
      />
      <span>
        <OhmyuiButton type="submit" label="Continue" size="sm" />
      </span>
      <code>value: {city ?? 'null'}</code>
    </form>
  );
}

const meta: Meta<typeof OhmyuiCombobox> = {
  title: 'Components/Combobox',
  component: OhmyuiCombobox,
  argTypes: {
    variant: { control: 'select', options: variants },
    appearance: { control: 'select', options: appearances },
    size: { control: 'select', options: sizes },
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
    options: { control: 'object' },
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
    onValueChange: action('onValueChange'),
    onOptionChange: action('onOptionChange'),
    onSearchChange: action('onSearchChange'),
    onCleared: action('onCleared'),
    onOpened: action('onOpened'),
    onClosed: action('onClosed'),
  },
  render: (args) => (
    <div style={column}>
      <OhmyuiCombobox {...args} />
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
        <OhmyuiCombobox
          key={appearance}
          label={appearance}
          appearance={appearance}
          placeholder="Search a city"
          options={cities}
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
          'The color shows on the border and the ring of the focused field and on the chosen option of the list.',
      },
    },
  },
  render: () => (
    <div style={column}>
      {variants.map((variant) => (
        <OhmyuiCombobox
          key={variant}
          label={variant}
          variant={variant}
          options={cities}
          defaultValue="roma"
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
        <OhmyuiCombobox
          key={size}
          label={`Size ${size}`}
          size={size}
          options={cities}
          defaultValue="milano"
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
      <OhmyuiCombobox
        label="Hint"
        hint="Start typing to filter the cities."
        placeholder="Search a city"
        options={cities}
      />
      <OhmyuiCombobox
        label="Error"
        errorMessage="Choose a city of the list."
        options={cities}
        defaultValue="bari"
      />
      <OhmyuiCombobox
        label="Success"
        successMessage="Delivery available."
        options={cities}
        defaultValue="torino"
      />
      <OhmyuiCombobox label="Loading" loading placeholder="Loading cities" />
      <OhmyuiCombobox
        label="Disabled"
        disabled
        options={cities}
        defaultValue="napoli"
      />
    </div>
  ),
};

/* Content */
export const Groups: Story = {
  name: 'Content / Groups and second lines',
  args: {
    options: stack,
    label: 'Technology',
    placeholder: 'Search a technology',
    defaultValue: 'spring',
  },
};

/* Behavior */
export const FreeText: Story = {
  name: 'Behavior / Free text',
  args: {
    label: 'Department',
    placeholder: 'Choose or type a department',
    options: departments,
    allowCustom: true,
    hint: 'A name that is not in the list is kept as it is typed.',
  },
};
export const ServerSearch: Story = {
  name: 'Behavior / Options from a server',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'With `filter="none"` the combobox shows the options as they arrive. `onSearchChange` passes the typed text after `debounce` milliseconds; the page loads the options and sets `loading` meanwhile. `minLength` keeps the list closed until enough letters are typed.',
      },
    },
  },
  render: () => <ServerCombobox />,
};
export const InAForm: Story = {
  name: 'Behavior / In a form',
  parameters: { controls: { disable: true } },
  render: () => <CityForm />,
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
