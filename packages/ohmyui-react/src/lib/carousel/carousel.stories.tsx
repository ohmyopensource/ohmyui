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
 * @file carousel.stories.tsx
 * @description Storybook stories of Carousel: photos with a caption, cards with
 * more slides in view, automatic rotation, looping, dots only, a position set by
 * the page, the colors and accessibility.
 */

import { useState, type CSSProperties } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { action } from 'storybook/actions';
import { OhmyuiButton } from '../button/button.js';
import {
  OhmyuiCarousel,
  type OhmyuiCarouselSlide,
  type OhmyuiCarouselVariant,
} from './carousel.js';

const variants: OhmyuiCarouselVariant[] = [
  'primary',
  'secondary',
  'tertiary',
  'success',
  'warning',
  'error',
  'info',
  'neutral',
];

const places = [
  {
    seed: 'campus-library',
    title: 'Library',
    text: 'Open every day until midnight during the exam session.',
  },
  {
    seed: 'campus-lab',
    title: 'Computer lab',
    text: 'Forty workstations, free to book from the student portal.',
  },
  {
    seed: 'campus-canteen',
    title: 'Canteen',
    text: 'Lunch from noon to three, with a menu that changes every week.',
  },
  {
    seed: 'campus-garden',
    title: 'Garden',
    text: 'Quiet tables in the shade, with Wi-Fi all over the lawn.',
  },
  {
    seed: 'campus-gym',
    title: 'Gym',
    text: 'Courses at a reduced price for students and staff.',
  },
];

const courses = [
  { code: 'INF-01', name: 'Programming 1', credits: 12 },
  { code: 'MAT-03', name: 'Calculus', credits: 9 },
  { code: 'INF-04', name: 'Databases', credits: 9 },
  { code: 'INF-07', name: 'Computer networks', credits: 6 },
  { code: 'INF-09', name: 'Software engineering', credits: 9 },
  { code: 'INF-12', name: 'Machine learning', credits: 6 },
  { code: 'FIS-01', name: 'Physics', credits: 6 },
];

const text: CSSProperties = {
  fontFamily: 'var(--ohmyui-font-family-body)',
  color: 'var(--ohmyui-color-text-default)',
};
const subtle: CSSProperties = {
  fontSize: 13,
  color: 'var(--ohmyui-color-text-subtle)',
};

const photoSlides: OhmyuiCarouselSlide[] = places.map((place) => ({
  id: place.seed,
  label: place.title,
  content: (
    <figure
      style={{
        margin: 0,
        borderRadius: 16,
        overflow: 'hidden',
        background: 'var(--ohmyui-color-neutral-100)',
      }}
    >
      <img
        src={`https://picsum.photos/seed/${place.seed}/960/540`}
        alt={place.title}
        style={{
          display: 'block',
          width: '100%',
          aspectRatio: '16 / 9',
          objectFit: 'cover',
        }}
      />
      <figcaption style={{ ...text, padding: '12px 16px 16px' }}>
        <strong style={{ display: 'block', fontSize: 15 }}>
          {place.title}
        </strong>
        <span style={subtle}>{place.text}</span>
      </figcaption>
    </figure>
  ),
}));

const courseSlides: OhmyuiCarouselSlide[] = courses.map((course) => ({
  id: course.code,
  content: (
    <article
      style={{
        ...text,
        height: '100%',
        boxSizing: 'border-box',
        padding: 16,
        border: '1.5px solid var(--ohmyui-color-border-default)',
        borderRadius: 16,
      }}
    >
      <span style={subtle}>{course.code}</span>
      <h3 style={{ margin: '4px 0 12px', fontSize: 16 }}>{course.name}</h3>
      <span style={{ fontSize: 13 }}>{course.credits} credits</span>
    </article>
  ),
}));

/** A carousel with the position in the state of the page. */
function PositionExample() {
  const [index, setIndex] = useState(0);
  return (
    <div style={{ display: 'grid', gap: 16 }}>
      <OhmyuiCarousel
        label="Campus places"
        slides={photoSlides}
        index={index}
        onIndexChange={setIndex}
      />
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <OhmyuiButton
          size="sm"
          variant="outline"
          label="Show the garden"
          onClicked={() => setIndex(3)}
        />
        <span style={text}>{places[index].title}</span>
      </div>
    </div>
  );
}

const meta: Meta<typeof OhmyuiCarousel> = {
  title: 'Components/Carousel',
  component: OhmyuiCarousel,
  decorators: [
    (Story) => (
      <div style={{ maxWidth: 640 }}>
        <Story />
      </div>
    ),
  ],
  argTypes: {
    variant: { control: 'select', options: variants },
    arrowPlacement: { control: 'select', options: ['sides', 'below'] },
    slides: { control: false },
    index: { control: false },
  },
  args: {
    slides: photoSlides,
    label: 'Campus places',
    perView: 1,
    defaultIndex: 0,
    loop: false,
    autoplay: 0,
    arrows: true,
    arrowPlacement: 'sides',
    indicators: true,
    variant: 'primary',
    onIndexChange: action('onIndexChange'),
  },
};
export default meta;
type Story = StoryObj<typeof meta>;

/* Playground */
export const Playground: Story = {};

/* Layout */
export const SeveralInView: Story = {
  name: 'Layout / Several in view',
  parameters: {
    docs: {
      description: {
        story:
          '`perView` shows more slides at once; the dots are the positions, not the slides. With `arrowPlacement="below"` the arrows go after the dots, so they cover no card. The CSS variables `--ohmyui-carousel-gap` and `--ohmyui-carousel-peek`, set on the `ohmyui-carousel` element, are the space between the slides and how much of the next one shows; they can change with media queries, and the carousel counts the positions again.',
      },
    },
  },
  args: {
    slides: courseSlides,
    label: 'Courses of the first year',
    perView: 3,
    arrowPlacement: 'below',
  },
  render: (args) => (
    <div className="story-courses">
      <style>
        {'.story-courses ohmyui-carousel { --ohmyui-carousel-peek: 48px; }'}
      </style>
      <OhmyuiCarousel {...args} />
    </div>
  ),
};

/* Rotation */
export const Autoplay: Story = {
  name: 'Rotation / Automatic',
  parameters: {
    docs: {
      description: {
        story:
          'With `autoplay` the slides change every given milliseconds and wrap at the end. The rotation pauses while the mouse is over the carousel and stops when the focus enters it; the button before the slides starts and stops it. It does not start when the system asks for less motion.',
      },
    },
  },
  args: { autoplay: 5000 },
};
export const Loop: Story = {
  name: 'Rotation / Loop',
  args: { loop: true, defaultIndex: 4 },
};

/* Controls */
export const DotsOnly: Story = {
  name: 'Controls / Dots only',
  args: { arrows: false, variant: 'secondary' },
};
export const Position: Story = {
  name: 'Controls / Position of the page',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'With `index` and `onIndexChange` the page knows the position and changes it. The slides still move when the user swipes them.',
      },
    },
  },
  render: () => <PositionExample />,
};

/* Variants */
export const Variants: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={{ display: 'grid', gap: 24 }}>
      {variants.map((variant) => (
        <OhmyuiCarousel
          key={variant}
          slides={courseSlides}
          arrowPlacement="below"
          label={`Courses, ${variant}`}
          variant={variant}
          defaultIndex={1}
        />
      ))}
    </div>
  ),
};

/* Accessibility */
export const Accessibility: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'A `section` with `aria-roledescription="carousel"` named by `label`, as in the WAI-ARIA carousel pattern. Each slide is a group with `aria-roledescription="slide"` named "2 of 5", after its `label`. The arrows and the dots are buttons; the current dot has `aria-current`, and a live region says "Slide 3 of 5" after each move. The row of the slides can get the focus and moves with Left, Right, Home and End. The rotation button comes first, so that the rotation can stop before the slides are read, and the rotation stops when the focus enters the carousel.',
      },
    },
  },
  args: { autoplay: 6000 },
};
