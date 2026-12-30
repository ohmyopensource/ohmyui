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
 * @file carousel.stories.ts
 * @description Storybook stories of CarouselComponent: photos with a
 * caption, cards with more slides in view, automatic rotation, looping,
 * dots only, the colors and accessibility.
 */

import type { Meta, StoryObj } from '@storybook/angular-vite';
import { moduleMetadata } from '@storybook/angular-vite';
import { fn } from 'storybook/test';
import { CarouselComponent } from './carousel';
import type { CarouselVariant } from './carousel';
import { CarouselSlideComponent } from './carousel-slide';

const variants: CarouselVariant[] = [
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

const photoSlides = `
  @for (place of places; track place.seed) {
    <ohmyui-carousel-slide [label]="place.title">
      <figure style="margin: 0; border-radius: 16px; overflow: hidden; background: var(--ohmyui-color-neutral-100)">
        <img
          [src]="'https://picsum.photos/seed/' + place.seed + '/960/540'"
          [alt]="place.title"
          style="display: block; width: 100%; aspect-ratio: 16 / 9; object-fit: cover"
        />
        <figcaption style="padding: 12px 16px 16px; font-family: var(--ohmyui-font-family-body); color: var(--ohmyui-color-text-default)">
          <strong style="display: block; font-size: 15px">{{ place.title }}</strong>
          <span style="font-size: 13px; color: var(--ohmyui-color-text-subtle)">{{ place.text }}</span>
        </figcaption>
      </figure>
    </ohmyui-carousel-slide>
  }
`;

const courseSlides = `
  @for (course of courses; track course.code) {
    <ohmyui-carousel-slide>
      <article style="height: 100%; box-sizing: border-box; padding: 16px; border: 1.5px solid var(--ohmyui-color-border-default); border-radius: 16px; font-family: var(--ohmyui-font-family-body); color: var(--ohmyui-color-text-default)">
        <span style="font-size: 12px; color: var(--ohmyui-color-text-subtle)">{{ course.code }}</span>
        <h3 style="margin: 4px 0 12px; font-size: 16px">{{ course.name }}</h3>
        <span style="font-size: 13px">{{ course.credits }} credits</span>
      </article>
    </ohmyui-carousel-slide>
  }
`;

const meta: Meta<CarouselComponent> = {
  title: 'Components/Carousel',
  component: CarouselComponent,
  decorators: [moduleMetadata({ imports: [CarouselSlideComponent] })],
  argTypes: {
    variant: { control: 'select', options: variants },
    arrowPlacement: { control: 'select', options: ['sides', 'below'] },
    indexChange: { action: 'indexChange' },
  },
  args: {
    label: 'Campus places',
    perView: 1,
    index: 0,
    loop: false,
    autoplay: 0,
    arrows: true,
    arrowPlacement: 'sides',
    indicators: true,
    variant: 'primary',
    indexChange: fn(),
  },
  render: (args) => ({
    props: { ...args, places },
    template: `
      <div style="max-width: 640px">
        <ohmyui-carousel
          [label]="label"
          [perView]="perView"
          [index]="index"
          [loop]="loop"
          [autoplay]="autoplay"
          [arrows]="arrows"
          [arrowPlacement]="arrowPlacement"
          [indicators]="indicators"
          [variant]="variant"
          (indexChange)="indexChange($event)"
        >
          ${photoSlides}
        </ohmyui-carousel>
      </div>
    `,
  }),
};
export default meta;
type Story = StoryObj<CarouselComponent>;

/* Playground */
export const Playground: Story = {};

/* Layout */
export const SeveralInView: Story = {
  name: 'Layout / Several in view',
  parameters: {
    docs: {
      description: {
        story:
          '`perView` shows more slides at once; the dots are the positions, not the slides. With `arrowPlacement="below"` the arrows go after the dots, so they cover no card. The CSS variables `--ohmyui-carousel-gap` and `--ohmyui-carousel-peek` set the space between the slides and how much of the next one shows; they can change with media queries, and the carousel counts the positions again.',
      },
    },
  },
  args: {
    label: 'Courses of the first year',
    perView: 3,
    arrowPlacement: 'below',
  },
  render: (args) => ({
    props: { ...args, courses },
    template: `
      <div style="max-width: 760px">
        <ohmyui-carousel
          style="--ohmyui-carousel-peek: 48px"
          [label]="label"
          [perView]="perView"
          [loop]="loop"
          [arrows]="arrows"
          [arrowPlacement]="arrowPlacement"
          [indicators]="indicators"
          [variant]="variant"
          (indexChange)="indexChange($event)"
        >
          ${courseSlides}
        </ohmyui-carousel>
      </div>
    `,
  }),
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
  args: { loop: true, index: 4 },
};

/* Controls */
export const DotsOnly: Story = {
  name: 'Controls / Dots only',
  args: { arrows: false, variant: 'secondary' },
};

/* Variants */
export const Variants: Story = {
  parameters: { controls: { disable: true } },
  render: () => ({
    props: { variants, courses },
    template: `
      <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(320px, 1fr)); gap: 24px">
        @for (variant of variants; track variant) {
          <ohmyui-carousel arrowPlacement="below" [label]="'Courses, ' + variant" [variant]="variant" [index]="1">
            ${courseSlides}
          </ohmyui-carousel>
        }
      </div>
    `,
  }),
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
