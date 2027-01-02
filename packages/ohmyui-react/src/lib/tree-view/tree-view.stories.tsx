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
 * @file tree-view.stories.tsx
 * @description Storybook stories of TreeView: files with icons, one chosen
 * file, checkboxes that follow their children, children loaded on demand,
 * disabled nodes, the colors, the sizes, without guides, an empty tree and
 * accessibility.
 */

import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { action } from 'storybook/actions';
import {
  BookOpen,
  FileBraces,
  FileCode,
  FileText,
  Folder,
  FolderOpen,
  GraduationCap,
  Image,
} from 'lucide-react';
import { OhmyuiText } from '../text/text.js';
import {
  OhmyuiTreeView,
  type OhmyuiTreeNode,
  type OhmyuiTreeViewSelection,
  type OhmyuiTreeViewSize,
  type OhmyuiTreeViewVariant,
} from './tree-view.js';

const variants: OhmyuiTreeViewVariant[] = [
  'primary',
  'secondary',
  'tertiary',
  'success',
  'warning',
  'error',
  'info',
  'neutral',
];
const sizes: OhmyuiTreeViewSize[] = ['sm', 'md', 'lg'];
const selections: OhmyuiTreeViewSelection[] = ['none', 'single', 'multiple'];

const folder = { icon: <Folder />, openIcon: <FolderOpen /> };

/** Files of a small React project. */
const files: OhmyuiTreeNode[] = [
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
                id: 'students-card',
                label: 'student-card.tsx',
                icon: <FileCode />,
                description: '1.2 KB',
              },
              {
                id: 'students-spec',
                label: 'student-card.spec.tsx',
                icon: <FileCode />,
                description: '640 B',
              },
            ],
          },
          {
            id: 'app-routes',
            label: 'routes.tsx',
            icon: <FileCode />,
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
            icon: <Image />,
            description: '4 KB',
          },
        ],
      },
      {
        id: 'main',
        label: 'main.tsx',
        icon: <FileCode />,
        description: '310 B',
      },
    ],
  },
  {
    id: 'package',
    label: 'package.json',
    icon: <FileBraces />,
    description: '2 KB',
  },
  { id: 'readme', label: 'README.md', icon: <FileText />, description: '5 KB' },
];

/** Degree courses of a department, with their modules. */
const courses: OhmyuiTreeNode[] = [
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
          { id: 'thesis', label: 'Thesis (not open yet)', disabled: true },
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

const departments: OhmyuiTreeNode[] = [
  'Engineering',
  'Humanities',
  'Medicine',
].map((name) => ({
  id: name,
  label: name,
  icon: <GraduationCap />,
  hasChildren: true,
}));

/** A tree whose departments load their courses when opened. */
function LazyTree() {
  const [nodes, setNodes] = useState(departments);

  /** Loads the courses of a department in a second and a half. */
  function load({ id, label }: OhmyuiTreeNode): void {
    const children: OhmyuiTreeNode[] = ['Bachelor', 'Master'].map((level) => ({
      id: `${id}-${level}`,
      label: `${level} in ${label}`,
      icon: <BookOpen />,
    }));
    setTimeout(() => {
      setNodes((current) =>
        current.map((node) => (node.id === id ? { ...node, children } : node)),
      );
    }, 1500);
  }

  return (
    <div style={{ display: 'grid', gap: 12, maxWidth: 420 }}>
      <OhmyuiTreeView label="Departments" nodes={nodes} onLoadChildren={load} />
      <OhmyuiText as="p" variant="body-sm" color="muted">
        Each department loads its courses in a second and a half.
      </OhmyuiText>
    </div>
  );
}

const meta: Meta<typeof OhmyuiTreeView> = {
  title: 'Components/TreeView',
  component: OhmyuiTreeView,
  argTypes: {
    nodes: { control: false },
    expanded: { control: false },
    defaultExpanded: { control: false },
    selected: { control: false },
    defaultSelected: { control: false },
    selection: { control: 'select', options: selections },
    variant: { control: 'select', options: variants },
    size: { control: 'select', options: sizes },
  },
  args: {
    nodes: files,
    label: 'Project files',
    defaultExpanded: ['src', 'app'],
    selection: 'none',
    expandOnClick: true,
    guides: true,
    variant: 'primary',
    size: 'md',
    onExpandedChange: action('onExpandedChange'),
    onSelectedChange: action('onSelectedChange'),
    onActivated: action('onActivated'),
    onLoadChildren: action('onLoadChildren'),
  },
  render: (args) => (
    <div style={{ maxWidth: 420 }}>
      <OhmyuiTreeView {...args} />
    </div>
  ),
};
export default meta;
type Story = StoryObj<typeof meta>;

/* Playground */
export const Playground: Story = {};

/* Selection */
export const Single: Story = {
  name: 'Selection / One node',
  parameters: {
    docs: {
      description: {
        story:
          'With `selection="single"` a click, Enter or Space chooses a node. With `expandOnClick` off, only the arrow, or the arrow keys, open the folders. The tree keeps the chosen node, from `defaultSelected`, or the application sets it with `selected` and `onSelectedChange`; so do the open nodes, with `defaultExpanded` or with `expanded` and `onExpandedChange`.',
      },
    },
  },
  args: {
    selection: 'single',
    defaultSelected: ['students-card'],
    defaultExpanded: ['src', 'app', 'students'],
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
    defaultExpanded: ['cs', 'cs-1', 'cs-2'],
    defaultSelected: ['prog-1', 'calculus'],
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
          'A node with `hasChildren` and no `children` calls `onLoadChildren` when opened and shows a spinner until its `children` arrive; screen readers hear "Loading" and the name of the node.',
      },
    },
  },
  render: () => <LazyTree />,
};

/* Variants */
export const Variants: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
        gap: 24,
      }}
    >
      {variants.map((variant) => (
        <OhmyuiTreeView
          key={variant}
          selection="multiple"
          label={variant}
          nodes={courses}
          defaultExpanded={['cs', 'cs-1']}
          defaultSelected={['prog-1']}
          variant={variant}
        />
      ))}
    </div>
  ),
};

/* Sizes */
export const Sizes: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
        gap: 24,
      }}
    >
      {sizes.map((size) => (
        <OhmyuiTreeView
          key={size}
          selection="single"
          label={`Files ${size}`}
          nodes={files}
          defaultExpanded={['src', 'app']}
          defaultSelected={['app-routes']}
          size={size}
        />
      ))}
    </div>
  ),
};

/* Guides */
export const WithoutGuides: Story = {
  name: 'Guides / Without guides',
  args: {
    guides: false,
    defaultExpanded: ['src', 'app', 'students', 'assets'],
  },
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
