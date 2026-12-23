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
 * @file skeleton.stories.ts
 * @description Storybook stories of SkeletonComponent and SkeletonIfDirective:
 * the shapes, a paragraph, the animations and the spinner, the sizes and the
 * radii, a row and a composed placeholder, the directive that swaps the
 * skeleton for the content, and the accessibility notes.
 */

import {
  moduleMetadata,
  type Meta,
  type StoryObj,
} from '@storybook/angular-vite';
import { SkeletonComponent } from './skeleton';
import { SkeletonIfDirective } from './skeleton-if';
import { ButtonComponent } from '../button/button';

const meta: Meta<SkeletonComponent> = {
  title: 'Components/Skeleton',
  component: SkeletonComponent,
  decorators: [
    moduleMetadata({ imports: [SkeletonIfDirective, ButtonComponent] }),
  ],
  argTypes: {
    variant: {
      control: 'select',
      options: ['text', 'circle', 'rect', 'button', 'badge'],
    },
    animation: {
      control: 'select',
      options: ['shimmer', 'pulse', 'wave', 'spinner', 'none'],
    },
    size: { control: 'select', options: ['sm', 'md', 'lg', 'full'] },
    rounded: {
      control: 'select',
      options: ['none', 'sm', 'md', 'lg', 'full'],
    },
    width: { control: 'text' },
    height: { control: 'text' },
    count: { control: { type: 'number', min: 1, max: 10 } },
    gap: { control: 'text' },
    lastLineWidth: { control: 'text' },
    inline: { control: 'boolean' },
    ariaLabel: { control: 'text' },
  },
  args: {
    variant: 'text',
    animation: 'shimmer',
    size: 'md',
    width: '',
    height: '',
    rounded: 'md',
    count: 3,
    gap: '',
    lastLineWidth: '70%',
    inline: false,
    ariaLabel: '',
  },
  render: (args) => ({
    props: args,
    template: `
      <div style="max-width: 360px">
        <ohmyui-skeleton
          [variant]="variant" [animation]="animation" [size]="size"
          [width]="width" [height]="height" [rounded]="rounded"
          [count]="count" [gap]="gap" [lastLineWidth]="lastLineWidth"
          [inline]="inline" [ariaLabel]="ariaLabel"
        ></ohmyui-skeleton>
      </div>
    `,
  }),
};
export default meta;
type Story = StoryObj<SkeletonComponent>;

/* Playground */
export const Playground: Story = {};

/* Variants */
export const Variants: Story = {
  render: () => ({
    template: `
      <div style="display: grid; gap: 24px; max-width: 360px">
        <ohmyui-skeleton variant="text" [count]="2" />
        <ohmyui-skeleton variant="circle" />
        <ohmyui-skeleton variant="rect" size="sm" />
        <ohmyui-skeleton variant="button" />
        <ohmyui-skeleton variant="badge" rounded="full" />
      </div>
    `,
  }),
};
export const Paragraph: Story = {
  name: 'Variants / Paragraph',
  args: { count: 5, lastLineWidth: '45%' },
};

/* Animations */
export const Animations: Story = {
  render: () => ({
    template: `
      <div style="display: grid; gap: 24px; max-width: 360px">
        <ohmyui-skeleton animation="shimmer" [count]="2" />
        <ohmyui-skeleton animation="pulse" [count]="2" />
        <ohmyui-skeleton animation="wave" [count]="2" />
        <ohmyui-skeleton animation="none" [count]="2" />
      </div>
    `,
  }),
};
export const Spinner: Story = {
  name: 'Animations / Spinner',
  render: () => ({
    template: `
      <div style="display: flex; align-items: center; gap: 24px">
        <ohmyui-skeleton animation="spinner" size="sm" />
        <ohmyui-skeleton animation="spinner" size="md" />
        <ohmyui-skeleton animation="spinner" size="lg" />
        <ohmyui-skeleton animation="spinner" size="full" />
      </div>
    `,
  }),
};

/* Sizes */
export const Sizes: Story = {
  render: () => ({
    template: `
      <div style="display: grid; gap: 24px; max-width: 360px">
        <div style="display: flex; align-items: center; gap: 16px">
          <ohmyui-skeleton variant="circle" size="sm" />
          <ohmyui-skeleton variant="circle" size="md" />
          <ohmyui-skeleton variant="circle" size="lg" />
        </div>
        <ohmyui-skeleton variant="text" size="sm" />
        <ohmyui-skeleton variant="text" size="md" />
        <ohmyui-skeleton variant="text" size="lg" />
        <div style="display: flex; align-items: center; gap: 16px">
          <ohmyui-skeleton variant="button" size="sm" />
          <ohmyui-skeleton variant="button" size="md" />
          <ohmyui-skeleton variant="button" size="lg" />
        </div>
      </div>
    `,
  }),
};

/* Rounded */
export const Rounded: Story = {
  render: () => ({
    template: `
      <div style="display: flex; gap: 16px">
        <ohmyui-skeleton variant="rect" size="sm" [width]="80" rounded="none" />
        <ohmyui-skeleton variant="rect" size="sm" [width]="80" rounded="sm" />
        <ohmyui-skeleton variant="rect" size="sm" [width]="80" rounded="md" />
        <ohmyui-skeleton variant="rect" size="sm" [width]="80" rounded="lg" />
        <ohmyui-skeleton variant="rect" size="sm" [width]="80" rounded="full" />
      </div>
    `,
  }),
};

/* Layout */
export const Inline: Story = {
  name: 'Layout / Inline',
  args: { variant: 'badge', rounded: 'full', count: 4, inline: true },
};
export const Composition: Story = {
  name: 'Layout / Composition',
  render: () => ({
    template: `
      <div style="display: flex; gap: 16px; max-width: 360px">
        <ohmyui-skeleton variant="circle" />
        <div style="flex: 1">
          <ohmyui-skeleton variant="text" width="50%" />
          <ohmyui-skeleton variant="text" size="sm" [count]="2" style="margin-top: 10px" />
        </div>
      </div>
    `,
  }),
};

/* Directive */
export const Directive: Story = {
  name: 'Directive / Swap for the content',
  render: () => ({
    props: { loading: true },
    template: `
      <div style="display: grid; gap: 16px; max-width: 360px">
        <div style="justify-self: start">
          <ohmyui-button
            [label]="loading ? 'Show the content' : 'Show the skeleton'"
            variant="outline" (clicked)="loading = !loading"
          />
        </div>
        <p *ohmyuiSkeleton="loading; skeleton: paragraph" style="margin: 0; line-height: 1.6">
          The content replaces the skeleton as soon as the condition turns
          false, and the skeleton comes back when it turns true again.
        </p>
        <ng-template #paragraph>
          <ohmyui-skeleton [count]="3" />
        </ng-template>
        <p *ohmyuiSkeleton="loading" style="margin: 0; line-height: 1.6">
          Without a template the directive shows three lines of text.
        </p>
      </div>
    `,
  }),
};

/* Accessibility */
export const Accessibility: Story = {
  name: 'Accessibility / Loading message',
  args: { ariaLabel: 'Loading the comments' },
  parameters: {
    docs: {
      description: {
        story:
          'Each skeleton is a status (`role="status"`) with a loading message for screen readers only: "Loading content" in the current language, or `ariaLabel`. The shapes and the spinner are hidden from them, so a paragraph of lines is announced once. A group of skeletons inside a bigger placeholder is hidden with `aria-hidden="true"`, and the placeholder itself carries the status.',
      },
    },
  },
};
