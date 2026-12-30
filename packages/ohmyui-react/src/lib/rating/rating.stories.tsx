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
 * @file rating.stories.tsx
 * @description Storybook stories of Rating: the playground, the colors, the
 * sizes, the states, half values, the texts of the values, read-only averages,
 * another icon, a form and the accessibility notes.
 */

import { useState, type CSSProperties } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Heart, ThumbsUp } from 'lucide-react';
import { action } from 'storybook/actions';
import { Button } from '../button/button.js';
import { Rating, type RatingSize, type RatingVariant } from './rating.js';

const variants: RatingVariant[] = [
  'primary',
  'secondary',
  'tertiary',
  'success',
  'warning',
  'error',
  'info',
  'neutral',
];
const sizes: RatingSize[] = ['xs', 'sm', 'md', 'lg', 'xl'];

/** Column of ratings. */
const column: CSSProperties = { display: 'grid', gap: 20 };

/** Form that shows an error message until a rating is chosen. */
function CourseForm() {
  const [rating, setRating] = useState<number | null>(null);
  const [sent, setSent] = useState(false);
  return (
    <form noValidate style={column} action={() => setSent(true)}>
      <Rating
        label="Rate the course"
        name="rating"
        required
        allowHalf
        value={rating}
        errorMessage={sent && rating === null ? 'Choose a rating.' : ''}
        onValueChange={setRating}
      />
      <span>
        <Button type="submit" label="Send" size="sm" />
      </span>
      <code>value: {rating ?? 'null'}</code>
    </form>
  );
}

const meta: Meta<typeof Rating> = {
  title: 'Components/Rating',
  component: Rating,
  argTypes: {
    variant: { control: 'select', options: variants },
    size: { control: 'select', options: sizes },
    max: { control: { type: 'number', min: 1, max: 10 } },
    allowHalf: { control: 'boolean' },
    showValue: { control: 'boolean' },
    clearable: { control: 'boolean' },
    readonly: { control: 'boolean' },
    label: { control: 'text' },
    ariaLabel: { control: 'text' },
    hint: { control: 'text' },
    errorMessage: { control: 'text' },
    successMessage: { control: 'text' },
    disabled: { control: 'boolean' },
    required: { control: 'boolean' },
    icon: { control: false },
    labels: { control: 'object' },
  },
  args: {
    label: 'Rate the course',
    ariaLabel: '',
    hint: 'Click a star, or use the arrow keys.',
    errorMessage: '',
    successMessage: '',
    variant: 'warning',
    size: 'md',
    max: 5,
    allowHalf: false,
    showValue: false,
    clearable: true,
    readonly: false,
    disabled: false,
    required: false,
    defaultValue: 3,
    labels: [],
    onValueChange: action('onValueChange'),
  },
};
export default meta;
type Story = StoryObj<typeof meta>;

/* Playground */
export const Playground: Story = {};

/* Variants */
export const Variants: Story = {
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'The filled icons take the color of the variant, with an outline that keeps them apart from the empty ones. `warning` is the default, the golden stars of most ratings.',
      },
    },
  },
  render: () => (
    <div
      style={{
        ...column,
        gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))',
      }}
    >
      {variants.map((variant) => (
        <Rating
          key={variant}
          label={variant}
          variant={variant}
          defaultValue={3.5}
          allowHalf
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
        <Rating
          key={size}
          label={`Size ${size}`}
          size={size}
          defaultValue={4}
          showValue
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
      <Rating
        label="Error"
        errorMessage="Choose a rating before you send."
        required
      />
      <Rating
        label="Success"
        successMessage="Thank you for your rating."
        defaultValue={5}
      />
      <Rating label="Disabled" disabled defaultValue={2} />
      <Rating label="Read-only" readonly value={4} />
    </div>
  ),
};

/* Behavior */
export const Half: Story = {
  name: 'Behavior / Half values',
  args: {
    label: 'Rate the lesson',
    hint: 'Click the left half of a star for a half value.',
    allowHalf: true,
    showValue: true,
    defaultValue: 3.5,
  },
  parameters: {
    docs: {
      description: {
        story:
          'With `allowHalf` the left half of each star is a value too, so the rating goes by 0.5. The arrow keys move by half a star.',
      },
    },
  },
};
export const Labels: Story = {
  name: 'Behavior / Texts of the values',
  args: {
    label: 'How was the exam?',
    hint: '',
    labels: ['Very hard', 'Hard', 'Fair', 'Easy', 'Very easy'],
    defaultValue: null,
  },
  parameters: {
    docs: {
      description: {
        story:
          '`labels` gives a text to each value. The text of the value under the pointer, or of the chosen one, shows next to the stars, and screen readers read it with the value ("4 stars, Easy").',
      },
    },
  },
};
export const ReadOnly: Story = {
  name: 'Behavior / Read-only averages',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'With `readonly` the rating is an image that shows any fraction of a star, such as the average of many ratings, and screen readers read it as "Rated 4.3 out of 5".',
      },
    },
  },
  render: () => (
    <div style={column}>
      <Rating label="Course average" readonly value={4.3} showValue />
      <Rating
        ariaLabel="Teacher average"
        size="sm"
        readonly
        value={3.75}
        showValue
      />
      <Rating ariaLabel="Not rated yet" size="sm" readonly value={null} />
    </div>
  ),
};
export const Icons: Story = {
  name: 'Behavior / Other icons',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          '`icon` replaces the star with any icon. With another icon screen readers read the values as numbers ("3 out of 5").',
      },
    },
  },
  render: () => (
    <div style={column}>
      <Rating
        label="How much did you like it?"
        variant="error"
        icon={<Heart />}
        defaultValue={4}
      />
      <Rating
        label="Was it useful?"
        variant="primary"
        icon={<ThumbsUp />}
        max={3}
        defaultValue={2}
      />
    </div>
  ),
};
export const InAForm: Story = {
  name: 'Behavior / In a form',
  parameters: { controls: { disable: true } },
  render: () => <CourseForm />,
};

/* Accessibility */
export const Accessibility: Story = {
  name: 'Accessibility / Radio group',
  parameters: {
    docs: {
      description: {
        story:
          'Each value is a native radio button, hidden behind its star, in a fieldset named by the label, so screen readers read a radio group ("3 stars, radio button, 3 of 5") and the form submits the value. Tab goes to the chosen value, the arrow keys move between the values and choose them, Space on the chosen value clears it (with `clearable`, the default). The star whose value has the keyboard focus has the focus ring. The click areas cover the stars and the space between them, so a click never falls in a gap. The empty stars keep an outline with the contrast of a form control, and the filled ones an outline in the strong color of the variant, so the rating does not rely on the fill color alone.',
      },
    },
  },
};
