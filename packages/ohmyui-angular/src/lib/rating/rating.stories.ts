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
 * @file rating.stories.ts
 * @description Storybook stories of RatingComponent: the playground, the
 * colors, the sizes, the states, half values, the texts of the values,
 * read-only averages, another icon, a reactive form and the accessibility
 * notes.
 */

import type { Meta, StoryObj } from '@storybook/angular-vite';
import { moduleMetadata } from '@storybook/angular-vite';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { LucideHeart, LucideThumbsUp } from '@lucide/angular';
import { fn } from 'storybook/test';
import { RatingComponent } from './rating';
import type { RatingVariant } from './rating';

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

const meta: Meta<RatingComponent> = {
  title: 'Components/Rating',
  component: RatingComponent,
  argTypes: {
    variant: { control: 'select', options: variants },
    size: { control: 'select', options: ['xs', 'sm', 'md', 'lg', 'xl'] },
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
    value: { control: 'number' },
    icon: { control: false },
    labels: { control: 'object' },
    valueChange: { action: 'valueChange' },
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
    value: 3,
    icon: null,
    labels: [],
    valueChange: fn(),
  },
  render: (args) => ({
    props: args,
    template: `
      <ohmyui-rating
        [label]="label" [ariaLabel]="ariaLabel" [hint]="hint"
        [errorMessage]="errorMessage" [successMessage]="successMessage"
        [variant]="variant" [size]="size" [max]="max" [allowHalf]="allowHalf"
        [showValue]="showValue" [clearable]="clearable" [readonly]="readonly"
        [disabled]="disabled" [required]="required" [icon]="icon"
        [labels]="labels" [value]="value"
        (valueChange)="value = $event; valueChange($event)"
      />
    `,
  }),
};
export default meta;
type Story = StoryObj<RatingComponent>;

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
  render: () => ({
    props: { variants },
    template: `
      <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(180px, 1fr)); gap: 20px">
        @for (variant of variants; track variant) {
          <ohmyui-rating [label]="variant" [variant]="variant" [value]="3.5" [allowHalf]="true" />
        }
      </div>
    `,
  }),
};

/* Sizes */
export const Sizes: Story = {
  parameters: { controls: { disable: true } },
  render: () => ({
    props: { sizes: ['xs', 'sm', 'md', 'lg', 'xl'] },
    template: `
      <div style="display: grid; gap: 16px">
        @for (size of sizes; track size) {
          <ohmyui-rating [label]="'Size ' + size" [size]="size" [value]="4" [showValue]="true" />
        }
      </div>
    `,
  }),
};

/* States */
export const States: Story = {
  parameters: { controls: { disable: true } },
  render: () => ({
    template: `
      <div style="display: grid; gap: 20px">
        <ohmyui-rating label="Error" errorMessage="Choose a rating before you send." [required]="true" />
        <ohmyui-rating label="Success" successMessage="Thank you for your rating." [value]="5" />
        <ohmyui-rating label="Disabled" [disabled]="true" [value]="2" />
        <ohmyui-rating label="Read-only" [readonly]="true" [value]="4" />
      </div>
    `,
  }),
};

/* Behavior */
export const Half: Story = {
  name: 'Behavior / Half values',
  args: {
    label: 'Rate the lesson',
    hint: 'Click the left half of a star for a half value.',
    allowHalf: true,
    showValue: true,
    value: 3.5,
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
    value: null,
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
  render: () => ({
    template: `
      <div style="display: grid; gap: 16px">
        <ohmyui-rating label="Course average" [readonly]="true" [value]="4.3" [showValue]="true" />
        <ohmyui-rating ariaLabel="Teacher average" size="sm" [readonly]="true" [value]="3.75" [showValue]="true" />
        <ohmyui-rating ariaLabel="Not rated yet" size="sm" [readonly]="true" [value]="null" />
      </div>
    `,
  }),
};

export const Icons: Story = {
  name: 'Behavior / Other icons',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          '`icon` replaces the star with any Lucide icon. With another icon screen readers read the values as numbers ("3 out of 5").',
      },
    },
  },
  render: () => ({
    props: { heart: LucideHeart.icon, thumb: LucideThumbsUp.icon },
    template: `
      <div style="display: grid; gap: 16px">
        <ohmyui-rating label="How much did you like it?" variant="error" [icon]="heart" [value]="4" />
        <ohmyui-rating label="Was it useful?" variant="primary" [icon]="thumb" [max]="3" [value]="2" />
      </div>
    `,
  }),
};

export const ReactiveForm: Story = {
  name: 'Behavior / Reactive form',
  decorators: [moduleMetadata({ imports: [ReactiveFormsModule] })],
  parameters: { controls: { disable: true } },
  render: () => ({
    props: {
      control: new FormControl<number | null>(null, [Validators.required]),
    },
    template: `
      <div style="display: grid; gap: 12px">
        <ohmyui-rating
          label="Rate the course"
          [required]="true"
          [allowHalf]="true"
          [formControl]="control"
          [errorMessage]="control.touched && control.invalid ? 'Choose a rating.' : ''"
        />
        <code>value: {{ control.value }}</code>
      </div>
    `,
  }),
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
