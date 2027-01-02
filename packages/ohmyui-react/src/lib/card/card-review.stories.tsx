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
 * @file card-review.stories.tsx
 * @description Storybook stories of CardReview: ratings with full and half
 * stars, the verified reviewer, a row of testimonials and the accessibility
 * notes.
 */

import type { Meta, StoryObj } from '@storybook/react-vite';
import { OhmyuiCardReview } from './card-review.js';

const meta: Meta<typeof OhmyuiCardReview> = {
  title: 'Components/CardReview',
  component: OhmyuiCardReview,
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
  },
  render: (args) => (
    <div style={{ maxWidth: 360 }}>
      <OhmyuiCardReview {...args} />
    </div>
  ),
};
export default meta;
type Story = StoryObj<typeof meta>;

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
  render: () => (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(2, 280px)',
        gap: 16,
      }}
    >
      <OhmyuiCardReview
        rating={5}
        body="Clear documentation and components that just work."
        reviewer={{ name: 'Ada Lovelace', detail: 'Lead engineer' }}
        verified
        stretchHeight
      />
      <OhmyuiCardReview
        rating={4.5}
        body="The dark theme saved us a week. The tokens make every screen consistent, and the components follow them everywhere."
        reviewer={{ name: 'Grace Hopper', detail: 'Product designer' }}
        stretchHeight
      />
    </div>
  ),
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
