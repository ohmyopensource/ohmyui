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
 * @file card-review.stories.ts
 * @description Storybook stories of CardReviewComponent: ratings with full and
 * half stars, the verified reviewer, a row of testimonials and the
 * accessibility notes.
 */

import type { Meta, StoryObj } from '@storybook/angular-vite';
import { CardReviewComponent } from './card-review';

const meta: Meta<CardReviewComponent> = {
  title: 'Components/CardReview',
  component: CardReviewComponent,
  argTypes: {
    padding: { control: 'select', options: ['none', 'sm', 'md', 'lg'] },
    shadow: { control: 'select', options: ['none', 'sm', 'md', 'lg'] },
    rating: { control: { type: 'number', min: 0, max: 5, step: 0.5 } },
    body: { control: 'text' },
    reviewer: { control: 'object' },
    verified: { control: 'boolean' },
    showRatingNumber: { control: 'boolean' },
    bordered: { control: 'boolean' },
    hoverable: { control: 'boolean' },
    stretchHeight: { control: 'boolean' },
  },
  args: {
    rating: 5,
    body: 'The setup took minutes and the components fit our design from day one.',
    reviewer: { name: 'Ada Lovelace', detail: 'Lead engineer, Analytical' },
    verified: false,
    showRatingNumber: true,
    padding: 'md',
    shadow: 'md',
    bordered: true,
    hoverable: false,
    stretchHeight: false,
  },
  render: (args) => ({
    props: args,
    template: `
      <div style="max-width: 360px">
        <ohmyui-card-review
          [rating]="rating" [body]="body" [reviewer]="reviewer"
          [verified]="verified" [showRatingNumber]="showRatingNumber"
          [padding]="padding" [shadow]="shadow" [bordered]="bordered"
          [hoverable]="hoverable" [stretchHeight]="stretchHeight"
        ></ohmyui-card-review>
      </div>
    `,
  }),
};
export default meta;
type Story = StoryObj<CardReviewComponent>;

/* Playground */
export const Playground: Story = {};

/* Rating */
export const HalfStar: Story = {
  name: 'Rating / Half star',
  args: { rating: 3.5 },
};
export const WithoutNumber: Story = {
  name: 'Rating / Without number',
  args: { rating: 4, showRatingNumber: false },
};

/* Reviewer */
export const Verified: Story = {
  name: 'Reviewer / Verified',
  args: { verified: true },
};
export const WithoutDetail: Story = {
  name: 'Reviewer / Without detail',
  args: { reviewer: { name: 'Grace Hopper' } },
};

/* Layout */
export const TestimonialRow: Story = {
  name: 'Layout / Testimonial row',
  render: () => ({
    props: {
      first: { name: 'Ada Lovelace', detail: 'Lead engineer' },
      second: { name: 'Grace Hopper', detail: 'Product designer' },
    },
    template: `
      <div style="display: grid; grid-template-columns: repeat(2, 280px); gap: 16px">
        <ohmyui-card-review
          [rating]="5" [reviewer]="first" [verified]="true" [stretchHeight]="true"
          body="Clear documentation and components that just work."
        />
        <ohmyui-card-review
          [rating]="4.5" [reviewer]="second" [stretchHeight]="true"
          body="The dark theme saved us a week. The tokens make every screen consistent, and the components follow them everywhere."
        />
      </div>
    `,
  }),
};

/* Accessibility */
export const AccessibleRating: Story = {
  name: 'Accessibility / Rating is read as text',
  args: { rating: 4.5, verified: true },
  parameters: {
    docs: {
      description: {
        story:
          'The stars form an image (`role="img"`) labeled with the rating in the current language ("Rated 4.5 out of 5"), so screen readers do not read five separate icons. The verified mark has a hidden text ("Verified"), and the avatar is hidden because the name follows it.',
      },
    },
  },
};
