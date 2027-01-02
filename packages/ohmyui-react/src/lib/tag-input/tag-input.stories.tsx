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
 * @file tag-input.stories.tsx
 * @description Storybook stories of TagInput: the playground, the appearances,
 * the colors, the sizes, the states, suggestions, a limit with its counter,
 * pasted lists, a form and the accessibility notes.
 */

import { useState, type CSSProperties } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { action } from 'storybook/actions';
import { OhmyuiButton } from '../button/button.js';
import {
  OhmyuiTagInput,
  type OhmyuiTagInputAppearance,
  type OhmyuiTagInputSize,
  type OhmyuiTagInputVariant,
} from './tag-input.js';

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

const variants: OhmyuiTagInputVariant[] = [
  'primary',
  'secondary',
  'tertiary',
  'success',
  'warning',
  'error',
  'info',
];
const appearances: OhmyuiTagInputAppearance[] = ['outline', 'filled', 'ghost'];
const sizes: OhmyuiTagInputSize[] = ['xs', 'sm', 'md', 'lg', 'xl'];

/** Column of fields. */
const column: CSSProperties = { display: 'grid', gap: 20, maxWidth: 420 };

/** Form that shows an error message until a skill is added. */
function SkillsForm() {
  const [tags, setTags] = useState<string[]>([]);
  const [sent, setSent] = useState(false);
  return (
    <form noValidate style={column} action={() => setSent(true)}>
      <OhmyuiTagInput
        label="Skills"
        name="skill"
        placeholder="Add a skill"
        required
        suggestions={skills}
        value={tags}
        errorMessage={
          sent && tags.length === 0 ? 'Add at least one skill.' : ''
        }
        onValueChange={setTags}
      />
      <span>
        <OhmyuiButton type="submit" label="Save" size="sm" />
      </span>
      <code>value: [{tags.join(', ')}]</code>
    </form>
  );
}

const meta: Meta<typeof OhmyuiTagInput> = {
  title: 'Components/TagInput',
  component: OhmyuiTagInput,
  argTypes: {
    variant: { control: 'select', options: variants },
    appearance: { control: 'select', options: appearances },
    size: { control: 'select', options: sizes },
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
    suggestions: { control: 'object' },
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
    defaultValue: ['Angular', 'Spring Boot'],
    onValueChange: action('onValueChange'),
    onAdded: action('onAdded'),
    onRemoved: action('onRemoved'),
  },
  render: (args) => (
    <div style={column}>
      <OhmyuiTagInput {...args} />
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
        <OhmyuiTagInput
          key={appearance}
          label={appearance}
          appearance={appearance}
          defaultValue={['Angular', 'Java']}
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
          'The color shows on the border and the ring of the focused field and on the tag whose remove button has the focus.',
      },
    },
  },
  render: () => (
    <div style={column}>
      {variants.map((variant) => (
        <OhmyuiTagInput
          key={variant}
          label={variant}
          variant={variant}
          defaultValue={['Design', 'Tokens']}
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
        <OhmyuiTagInput
          key={size}
          label={`Size ${size}`}
          size={size}
          defaultValue={['Angular', 'Flutter']}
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
      <OhmyuiTagInput
        label="Empty"
        placeholder="Add a skill"
        hint="Press Enter to add a skill."
      />
      <OhmyuiTagInput label="More rows" defaultValue={skills} clearable />
      <OhmyuiTagInput
        label="Error"
        errorMessage="Add at least one skill."
        placeholder="Add a skill"
      />
      <OhmyuiTagInput
        label="Success"
        successMessage="Your profile is complete."
        defaultValue={['Java', 'Kotlin']}
      />
      <OhmyuiTagInput
        label="Disabled"
        disabled
        defaultValue={['Java', 'Kotlin']}
      />
    </div>
  ),
};

/* Content */
export const Suggestions: Story = {
  name: 'Content / Suggestions',
  args: {
    suggestions: skills,
    defaultValue: ['Angular'],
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
    defaultValue: ['Italian'],
    hint: 'Only the languages of the list can be added.',
  },
};
export const Limit: Story = {
  name: 'Content / Limit and counter',
  args: {
    label: 'Topics',
    placeholder: 'Add a topic',
    maxTags: 5,
    defaultValue: ['Design', 'Tokens', 'Angular'],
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
    defaultValue: [],
    hint: 'A pasted list becomes one tag for each item: commas, semicolons, spaces and new lines separate them.',
  },
};
export const InAForm: Story = {
  name: 'Behavior / In a form',
  parameters: { controls: { disable: true } },
  render: () => <SkillsForm />,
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
