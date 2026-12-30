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
 * @file tree-view.stories.ts
 * @description Storybook stories of TreeViewComponent: files with icons,
 * one chosen folder, checkboxes that follow their children, children loaded
 * on demand, disabled nodes, the colors, the sizes, without guides, an
 * empty tree and accessibility.
 */

import { Component, signal } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular-vite';
import { moduleMetadata } from '@storybook/angular-vite';
import { fn } from 'storybook/test';
import {
  LucideBookOpen,
  LucideFileBraces,
  LucideFileCode,
  LucideFileText,
  LucideFolder,
  LucideFolderOpen,
  LucideGraduationCap,
  LucideImage,
} from '@lucide/angular';
import { TreeViewComponent } from './tree-view';
import type { TreeNode, TreeViewSize, TreeViewVariant } from './tree-view';

const variants: TreeViewVariant[] = [
  'primary',
  'secondary',
  'tertiary',
  'success',
  'warning',
  'error',
  'info',
  'neutral',
];
const sizes: TreeViewSize[] = ['sm', 'md', 'lg'];

const folder = {
  icon: LucideFolder.icon,
  openIcon: LucideFolderOpen.icon,
};

/** Files of a small Angular project. */
const files: TreeNode[] = [
  {
    id: 'src',
    label: 'src',
    ...folder,
    children: [
      {
        id: 'app',
        label: 'app',
        ...folder,
        children: [
          {
            id: 'students',
            label: 'students',
            ...folder,
            children: [
              {
                id: 'students-ts',
                label: 'student-card.ts',
                icon: LucideFileCode.icon,
                description: '1.2 KB',
              },
              {
                id: 'students-html',
                label: 'student-card.html',
                icon: LucideFileCode.icon,
                description: '640 B',
              },
            ],
          },
          {
            id: 'app-routes',
            label: 'app.routes.ts',
            icon: LucideFileCode.icon,
            description: '820 B',
          },
        ],
      },
      {
        id: 'assets',
        label: 'assets',
        ...folder,
        children: [
          {
            id: 'logo',
            label: 'logo.svg',
            icon: LucideImage.icon,
            description: '4 KB',
          },
        ],
      },
      {
        id: 'main',
        label: 'main.ts',
        icon: LucideFileCode.icon,
        description: '310 B',
      },
    ],
  },
  {
    id: 'package',
    label: 'package.json',
    icon: LucideFileBraces.icon,
    description: '2 KB',
  },
  {
    id: 'readme',
    label: 'README.md',
    icon: LucideFileText.icon,
    description: '5 KB',
  },
];

/** Degree courses of a department, with their modules. */
const courses: TreeNode[] = [
  {
    id: 'cs',
    label: 'Computer Science',
    children: [
      {
        id: 'cs-1',
        label: 'First year',
        children: [
          { id: 'prog-1', label: 'Programming 1' },
          { id: 'calculus', label: 'Calculus' },
          { id: 'logic', label: 'Logic' },
        ],
      },
      {
        id: 'cs-2',
        label: 'Second year',
        children: [
          { id: 'databases', label: 'Databases' },
          { id: 'networks', label: 'Networks' },
          {
            id: 'thesis',
            label: 'Thesis (not open yet)',
            disabled: true,
          },
        ],
      },
    ],
  },
  {
    id: 'math',
    label: 'Mathematics',
    children: [
      { id: 'algebra', label: 'Algebra' },
      { id: 'geometry', label: 'Geometry' },
    ],
  },
];

/** A tree whose departments load their courses when opened. */
@Component({
  selector: 'ohmyui-story-tree-lazy',
  standalone: true,
  imports: [TreeViewComponent],
  template: `
    <div style="display: grid; gap: 12px; max-width: 420px">
      <ohmyui-tree-view
        label="Departments"
        [nodes]="nodes()"
        (loadChildren)="load($event)"
      />
      <p
        style="margin: 0; font: 13px var(--ohmyui-font-family-body); color: var(--ohmyui-color-text-subtle)"
      >
        Each department loads its courses in a second and a half.
      </p>
    </div>
  `,
})
class LazyTreeComponent {
  readonly nodes = signal<TreeNode[]>(
    ['Engineering', 'Humanities', 'Medicine'].map((name) => ({
      id: name,
      label: name,
      icon: LucideGraduationCap.icon,
      hasChildren: true,
    })),
  );

  load(node: TreeNode): void {
    setTimeout(() => {
      const children: TreeNode[] = ['Bachelor', 'Master'].map((level) => ({
        id: `${node.id}-${level}`,
        label: `${level} in ${node.label}`,
        icon: LucideBookOpen.icon,
      }));
      this.nodes.update((nodes) =>
        nodes.map((item) =>
          item.id === node.id ? { ...item, children } : item,
        ),
      );
    }, 1500);
  }
}

const meta: Meta<TreeViewComponent> = {
  title: 'Components/TreeView',
  component: TreeViewComponent,
  decorators: [moduleMetadata({ imports: [LazyTreeComponent] })],
  argTypes: {
    selection: { control: 'select', options: ['none', 'single', 'multiple'] },
    variant: { control: 'select', options: variants },
    size: { control: 'select', options: sizes },
    expandedChange: { action: 'expandedChange' },
    selectedChange: { action: 'selectedChange' },
    activated: { action: 'activated' },
    loadChildren: { action: 'loadChildren' },
  },
  args: {
    nodes: files,
    label: 'Project files',
    expanded: ['src', 'app'],
    selection: 'none',
    selected: [],
    expandOnClick: true,
    guides: true,
    variant: 'primary',
    size: 'md',
    expandedChange: fn(),
    selectedChange: fn(),
    activated: fn(),
    loadChildren: fn(),
  },
  render: (args) => ({
    props: args,
    template: `
      <div style="max-width: 420px">
        <ohmyui-tree-view
          [nodes]="nodes"
          [label]="label"
          [expanded]="expanded"
          [selection]="selection"
          [selected]="selected"
          [expandOnClick]="expandOnClick"
          [guides]="guides"
          [variant]="variant"
          [size]="size"
          (expandedChange)="expandedChange($event)"
          (selectedChange)="selectedChange($event)"
          (activated)="activated($event)"
          (loadChildren)="loadChildren($event)"
        />
      </div>
    `,
  }),
};
export default meta;
type Story = StoryObj<TreeViewComponent>;

/* Playground */
export const Playground: Story = {};

/* Selection */
export const Single: Story = {
  name: 'Selection / One node',
  parameters: {
    docs: {
      description: {
        story:
          'With `selection="single"` a click, Enter or Space chooses a node. With `expandOnClick` off, only the arrow, or the arrow keys, open the folders.',
      },
    },
  },
  args: {
    selection: 'single',
    selected: ['students-ts'],
    expanded: ['src', 'app', 'students'],
    expandOnClick: false,
  },
};

export const Multiple: Story = {
  name: 'Selection / Checkboxes',
  parameters: {
    docs: {
      description: {
        story:
          'With `selection="multiple"` each node has a checkbox. Checking a node checks its children; a node with some children checked is mixed, and checked when all of them are. Disabled nodes keep their state and can still get the focus.',
      },
    },
  },
  args: {
    nodes: courses,
    label: 'Courses',
    selection: 'multiple',
    expanded: ['cs', 'cs-1', 'cs-2'],
    selected: ['prog-1', 'calculus'],
    variant: 'success',
  },
};

/* Loading */
export const Lazy: Story = {
  name: 'Loading / On demand',
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        story:
          'A node with `hasChildren` and no `children` emits `loadChildren` when opened and shows a spinner until its `children` arrive; screen readers hear "Loading" and the name of the node.',
      },
    },
  },
  render: () => ({ template: `<ohmyui-story-tree-lazy />` }),
};

/* Variants */
export const Variants: Story = {
  parameters: { controls: { disable: true } },
  render: () => ({
    props: { variants, courses },
    template: `
      <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); gap: 24px">
        @for (variant of variants; track variant) {
          <ohmyui-tree-view
            selection="multiple"
            [label]="variant"
            [nodes]="courses"
            [expanded]="['cs', 'cs-1']"
            [selected]="['prog-1']"
            [variant]="variant"
          />
        }
      </div>
    `,
  }),
};

/* Sizes */
export const Sizes: Story = {
  parameters: { controls: { disable: true } },
  render: () => ({
    props: { sizes, files },
    template: `
      <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 24px">
        @for (size of sizes; track size) {
          <ohmyui-tree-view
            selection="single"
            [label]="'Files ' + size"
            [nodes]="files"
            [expanded]="['src', 'app']"
            [selected]="['app-routes']"
            [size]="size"
          />
        }
      </div>
    `,
  }),
};

/* Guides */
export const WithoutGuides: Story = {
  name: 'Guides / Without guides',
  args: { guides: false, expanded: ['src', 'app', 'students', 'assets'] },
};

/* Empty */
export const Empty: Story = {
  name: 'States / Empty',
  args: { nodes: [] },
};

/* Accessibility */
export const Accessibility: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'A `tree` of `treeitem`s with their level, position and size, as in the WAI-ARIA tree pattern. One node is in the Tab order. Up and Down move between the shown nodes, Right opens a node or enters it, Left closes it or goes to its parent, Home and End go to the first and the last node, `*` opens the nodes of the same level and letters go to the next node that starts with them. Enter activates, Space chooses. Chosen nodes have `aria-selected`, checkboxes `aria-checked` with `mixed`, disabled nodes `aria-disabled` and loading nodes `aria-busy`. Give the tree a name with `label`.',
      },
    },
  },
};
