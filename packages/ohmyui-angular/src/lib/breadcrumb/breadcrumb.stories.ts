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
 * @file breadcrumb.stories.ts
 * @description Storybook stories of BreadcrumbComponent: appearances, colors,
 * sizes, separators, icons, collapsed pages, long labels, external links, a
 * right-to-left page and accessibility.
 */

import type { Meta, StoryObj } from '@storybook/angular-vite';
import { applicationConfig } from '@storybook/angular-vite';
import {
  provideRouter,
  withDisabledInitialNavigation,
  withHashLocation,
} from '@angular/router';
import {
  LucideBookOpen,
  LucideFolder,
  LucideGraduationCap,
  LucideHouse,
} from '@lucide/angular';
import { fn } from 'storybook/test';
import { BreadcrumbComponent } from './breadcrumb';
import type { BreadcrumbItem, BreadcrumbVariant } from './breadcrumb';

const variants: BreadcrumbVariant[] = [
  'primary',
  'secondary',
  'tertiary',
  'success',
  'warning',
  'error',
  'info',
  'neutral',
];

const project: BreadcrumbItem[] = [
  { label: 'Home', href: '/' },
  { label: 'Projects', href: '/projects' },
  { label: 'OhMyUI!', href: '/projects/ohmyui' },
  { label: 'Settings' },
];

const withIcons: BreadcrumbItem[] = [
  { label: 'Home', href: '/', icon: LucideHouse.icon, iconOnly: true },
  { label: 'Courses', href: '/courses', icon: LucideGraduationCap.icon },
  {
    label: 'Algorithms',
    href: '/courses/algorithms',
    icon: LucideBookOpen.icon,
  },
  { label: 'Lesson 4', icon: LucideFolder.icon },
];

const long: BreadcrumbItem[] = [
  { label: 'Home', href: '/', icon: LucideHouse.icon, iconOnly: true },
  { label: 'University', href: '/university' },
  { label: 'Department of Computer Science', href: '/university/cs' },
  { label: 'Courses', href: '/university/cs/courses' },
  { label: 'Algorithms and data structures', href: '/courses/algorithms' },
  { label: 'Lesson 4: graphs and shortest paths' },
];

const external: BreadcrumbItem[] = [
  {
    label: 'GitHub',
    href: 'https://github.com/ohmyopensource',
    external: true,
  },
  {
    label: 'ohmyui',
    href: 'https://github.com/ohmyopensource/ohmyui',
    external: true,
  },
  { label: 'Releases' },
];

const meta: Meta<BreadcrumbComponent> = {
  title: 'Components/Breadcrumb',
  component: BreadcrumbComponent,
  decorators: [
    applicationConfig({
      providers: [
        provideRouter(
          [{ path: '**', children: [] }],
          withHashLocation(),
          withDisabledInitialNavigation(),
        ),
      ],
    }),
  ],
  argTypes: {
    variant: { control: 'select', options: variants },
    appearance: { control: 'select', options: ['plain', 'soft', 'pill'] },
    size: { control: 'select', options: ['xs', 'sm', 'md', 'lg'] },
    separator: {
      control: 'select',
      options: ['chevron', 'slash', 'dot', 'arrow'],
    },
    maxItems: { control: 'number' },
    itemsBeforeCollapse: { control: 'number' },
    itemsAfterCollapse: { control: 'number' },
    ariaLabel: { control: 'text' },
    items: { control: 'object' },
    clicked: { action: 'clicked' },
  },
  args: {
    items: project,
    variant: 'primary',
    appearance: 'plain',
    size: 'md',
    separator: 'chevron',
    maxItems: 0,
    itemsBeforeCollapse: 1,
    itemsAfterCollapse: 2,
    ariaLabel: '',
    clicked: fn(),
  },
  render: (args) => ({
    props: args,
    template: `
      <ohmyui-breadcrumb
        [items]="items" [variant]="variant" [appearance]="appearance"
        [size]="size" [separator]="separator" [maxItems]="maxItems"
        [itemsBeforeCollapse]="itemsBeforeCollapse"
        [itemsAfterCollapse]="itemsAfterCollapse" [ariaLabel]="ariaLabel"
        (clicked)="clicked($event)"
      />
    `,
  }),
};
export default meta;
type Story = StoryObj<BreadcrumbComponent>;

/* Playground */
export const Playground: Story = {};

/* Appearances */
export const Appearances: Story = {
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          '`plain` shows the links on the page; `soft` puts them on a tinted bar with an accent bar; `pill` turns the pages into chips, with the current one in the gradient of the color, like the pill tabs.',
      },
    },
  },
  render: () => ({
    props: { project },
    template: `
      <div style="display: grid; gap: 24px">
        <ohmyui-breadcrumb ariaLabel="Plain path" appearance="plain" [items]="project" />
        <ohmyui-breadcrumb ariaLabel="Soft path" appearance="soft" [items]="project" />
        <ohmyui-breadcrumb ariaLabel="Pill path" appearance="pill" [items]="project" />
      </div>
    `,
  }),
};

/* Variants */
export const Variants: Story = {
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'The color tints the soft bar and its accent bar, fills the current pill and colors the links on hover and the focus ring.',
      },
    },
  },
  render: () => ({
    props: { variants, project },
    template: `
      <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(340px, 1fr)); gap: 20px">
        @for (variant of variants; track variant) {
          <ohmyui-breadcrumb [ariaLabel]="variant + ' soft path'" appearance="soft" [variant]="variant" [items]="project" />
          <ohmyui-breadcrumb [ariaLabel]="variant + ' pill path'" appearance="pill" [variant]="variant" [items]="project" />
        }
      </div>
    `,
  }),
};

/* Sizes */
export const Sizes: Story = {
  parameters: { controls: { disable: true } },
  render: () => ({
    props: { sizes: ['xs', 'sm', 'md', 'lg'], withIcons },
    template: `
      <div style="display: grid; gap: 20px">
        @for (size of sizes; track size) {
          <ohmyui-breadcrumb [ariaLabel]="'Size ' + size" [size]="size" [items]="withIcons" />
          <ohmyui-breadcrumb [ariaLabel]="'Pill size ' + size" appearance="pill" [size]="size" [items]="withIcons" />
        }
      </div>
    `,
  }),
};

/* Separators */
export const Separators: Story = {
  parameters: { controls: { disable: true } },
  render: () => ({
    props: { separators: ['chevron', 'slash', 'dot', 'arrow'], project },
    template: `
      <div style="display: grid; gap: 16px">
        @for (separator of separators; track separator) {
          <ohmyui-breadcrumb [ariaLabel]="separator + ' separators'" [separator]="separator" [items]="project" />
        }
      </div>
    `,
  }),
};

/* Content */
export const Icons: Story = {
  name: 'Content / Icons',
  parameters: {
    docs: {
      description: {
        story:
          'An `icon` shows before the label. With `iconOnly` the label is hidden on screen and stays as the name of the link, as in the home page here.',
      },
    },
  },
  args: { items: withIcons },
};

export const Collapsed: Story = {
  name: 'Content / Collapsed pages',
  parameters: {
    docs: {
      description: {
        story:
          'With `maxItems` a longer path keeps `itemsBeforeCollapse` pages at the start and `itemsAfterCollapse` at the end, and a button takes the place of the others. The button shows them and moves the focus to the first one.',
      },
    },
  },
  args: { items: long, maxItems: 4 },
};

export const LongLabels: Story = {
  name: 'Content / Long labels',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'The path wraps on narrow screens. `--ohmyui-breadcrumb-label-max-width` cuts long labels with an ellipsis; the full label stays the name of the link.',
      },
    },
  },
  render: () => ({
    props: { long },
    template: `
      <div style="display: grid; gap: 24px; max-width: 360px">
        <ohmyui-breadcrumb ariaLabel="Wrapped path" [items]="long" />
        <ohmyui-breadcrumb ariaLabel="Shortened path" appearance="pill" [items]="long"
          style="--ohmyui-breadcrumb-label-max-width: 9em" />
      </div>
    `,
  }),
};

export const External: Story = {
  name: 'Content / External links',
  parameters: {
    docs: {
      description: {
        story:
          'Pages with `external` are plain links to another site; the others use the router of the application.',
      },
    },
  },
  args: { items: external, appearance: 'soft', variant: 'neutral' },
};

export const RightToLeft: Story = {
  name: 'Content / Right to left',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'In a right-to-left page the path starts on the right and the chevrons and arrows point to the left.',
      },
    },
  },
  render: () => ({
    props: { project },
    template: `
      <div dir="rtl" style="display: grid; gap: 16px">
        <ohmyui-breadcrumb ariaLabel="Right to left chevrons" [items]="project" />
        <ohmyui-breadcrumb ariaLabel="Right to left arrows" appearance="pill" separator="arrow" [items]="project" />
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
          'The path is a `nav` landmark named "Breadcrumb" (or `ariaLabel`, needed when a page has more than one) with an ordered list, so screen readers say how many pages it has. The last page is text with `aria-current="page"`, not a link to the page already open. Separators are hidden from screen readers. The button of the collapsed pages is named "Show the full path" and, once pressed, gives the focus to the first page it shows.',
      },
    },
  },
  args: { items: long, maxItems: 4, appearance: 'soft' },
};
