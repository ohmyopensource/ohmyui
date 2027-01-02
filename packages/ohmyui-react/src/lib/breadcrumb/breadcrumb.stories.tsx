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
 * @file breadcrumb.stories.tsx
 * @description Storybook stories of Breadcrumb: appearances, colors, sizes,
 * separators, icons, collapsed pages, long labels, external links, a
 * right-to-left page and accessibility.
 */

import type { Meta, StoryObj } from '@storybook/react-vite';
import { action } from 'storybook/actions';
import { BookOpen, Folder, GraduationCap, House } from 'lucide-react';
import { OhmyuiRouterProvider } from '../router/router.js';
import {
  OhmyuiBreadcrumb,
  type OhmyuiBreadcrumbAppearance,
  type OhmyuiBreadcrumbItem,
  type OhmyuiBreadcrumbSeparator,
  type OhmyuiBreadcrumbSize,
  type OhmyuiBreadcrumbVariant,
} from './breadcrumb.js';

const variants: OhmyuiBreadcrumbVariant[] = [
  'primary',
  'secondary',
  'tertiary',
  'success',
  'warning',
  'error',
  'info',
  'neutral',
];
const sizes: OhmyuiBreadcrumbSize[] = ['xs', 'sm', 'md', 'lg'];
const appearances: OhmyuiBreadcrumbAppearance[] = ['plain', 'soft', 'pill'];
const separators: OhmyuiBreadcrumbSeparator[] = [
  'chevron',
  'slash',
  'dot',
  'arrow',
];

const project: OhmyuiBreadcrumbItem[] = [
  { label: 'Home', href: '/' },
  { label: 'Projects', href: '/projects' },
  { label: 'OhMyUI!', href: '/projects/ohmyui' },
  { label: 'Settings' },
];
const withIcons: OhmyuiBreadcrumbItem[] = [
  { label: 'Home', href: '/', icon: <House />, iconOnly: true },
  { label: 'Courses', href: '/courses', icon: <GraduationCap /> },
  { label: 'Algorithms', href: '/courses/algorithms', icon: <BookOpen /> },
  { label: 'Lesson 4', icon: <Folder /> },
];
const long: OhmyuiBreadcrumbItem[] = [
  { label: 'Home', href: '/', icon: <House />, iconOnly: true },
  { label: 'University', href: '/university' },
  { label: 'Department of Computer Science', href: '/university/cs' },
  { label: 'Courses', href: '/university/cs/courses' },
  { label: 'Algorithms and data structures', href: '/courses/algorithms' },
  { label: 'Lesson 4: graphs and shortest paths' },
];
const external: OhmyuiBreadcrumbItem[] = [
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

const meta: Meta<typeof OhmyuiBreadcrumb> = {
  title: 'Components/Breadcrumb',
  component: OhmyuiBreadcrumb,
  decorators: [
    (Story) => (
      <OhmyuiRouterProvider navigate={action('navigate')}>
        <Story />
      </OhmyuiRouterProvider>
    ),
  ],
  argTypes: {
    variant: { control: 'select', options: variants },
    appearance: { control: 'select', options: appearances },
    size: { control: 'select', options: sizes },
    separator: { control: 'select', options: separators },
    maxItems: { control: 'number' },
    itemsBeforeCollapse: { control: 'number' },
    itemsAfterCollapse: { control: 'number' },
    ariaLabel: { control: 'text' },
    items: { control: false },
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
    onClicked: ({ item, index }) => action('onClicked')(item.label, index),
  },
};
export default meta;
type Story = StoryObj<typeof meta>;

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
  render: () => (
    <div style={{ display: 'grid', gap: 24 }}>
      {appearances.map((appearance) => (
        <OhmyuiBreadcrumb
          key={appearance}
          ariaLabel={`Path, ${appearance}`}
          appearance={appearance}
          items={project}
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
          'The color tints the soft bar and its accent bar, fills the current pill and colors the links on hover and the focus ring.',
      },
    },
  },
  render: () => (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))',
        gap: 20,
      }}
    >
      {variants.flatMap((variant) =>
        (['soft', 'pill'] as const).map((appearance) => (
          <OhmyuiBreadcrumb
            key={`${variant} ${appearance}`}
            ariaLabel={`Path, ${variant} ${appearance}`}
            appearance={appearance}
            variant={variant}
            items={project}
          />
        )),
      )}
    </div>
  ),
};

/* Sizes */
export const Sizes: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={{ display: 'grid', gap: 20 }}>
      {sizes.flatMap((size) =>
        (['plain', 'pill'] as const).map((appearance) => (
          <OhmyuiBreadcrumb
            key={`${size} ${appearance}`}
            ariaLabel={`Path, size ${size}, ${appearance}`}
            appearance={appearance}
            size={size}
            items={withIcons}
          />
        )),
      )}
    </div>
  ),
};

/* Separators */
export const Separators: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={{ display: 'grid', gap: 16 }}>
      {separators.map((separator) => (
        <OhmyuiBreadcrumb
          key={separator}
          ariaLabel={`Path, ${separator}`}
          separator={separator}
          items={project}
        />
      ))}
    </div>
  ),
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
          'The path wraps on narrow screens. The CSS variable `--ohmyui-breadcrumb-label-max-width`, set on `ohmyui-breadcrumb`, cuts long labels with an ellipsis; the full label stays the name of the link.',
      },
    },
  },
  render: () => (
    <div style={{ display: 'grid', gap: 24, maxWidth: 360 }}>
      <style>
        {
          '.story-short ohmyui-breadcrumb { --ohmyui-breadcrumb-label-max-width: 9em; }'
        }
      </style>
      <OhmyuiBreadcrumb ariaLabel="Path that wraps" items={long} />
      <div className="story-short">
        <OhmyuiBreadcrumb
          ariaLabel="Path with short labels"
          appearance="pill"
          items={long}
        />
      </div>
    </div>
  ),
};
export const External: Story = {
  name: 'Content / External links',
  parameters: {
    docs: {
      description: {
        story:
          'Pages with `external` are plain links to another site; the others open with the router of OhmyuiRouterProvider.',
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
  render: () => (
    <div dir="rtl" style={{ display: 'grid', gap: 16 }}>
      <OhmyuiBreadcrumb ariaLabel="Path with chevrons" items={project} />
      <OhmyuiBreadcrumb
        ariaLabel="Path with arrows"
        appearance="pill"
        separator="arrow"
        items={project}
      />
    </div>
  ),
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
