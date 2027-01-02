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
 * @file tree-view.spec.tsx
 * @description Unit tests of TreeView: the tree items and their position, the
 * keyboard, clicks, one or more chosen nodes, checkboxes that follow the
 * children, nodes controlled by the application, children loaded on demand,
 * the icons, the empty tree, the classes, the texts and the ref.
 */

import { createRef } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render } from '@testing-library/react';
import { OhmyuiI18nProvider } from '../i18n/i18n.js';
import {
  OhmyuiTreeView,
  type OhmyuiTreeNode,
  type OhmyuiTreeViewProps,
} from './tree-view.js';

const tree: OhmyuiTreeNode[] = [
  {
    id: 'src',
    label: 'src',
    children: [
      {
        id: 'app',
        label: 'app',
        children: [
          { id: 'main', label: 'main.ts' },
          { id: 'routes', label: 'routes.ts' },
        ],
      },
      { id: 'styles', label: 'styles.css' },
    ],
  },
  { id: 'docs', label: 'docs', hasChildren: true },
  { id: 'readme', label: 'README.md', description: '2 KB' },
];

/** Text of the label of a tree item. */
const labelOf = (item: Element | null) =>
  item?.querySelector('.ohmyui-tree-view__label')?.textContent;

/** Renders a tree and returns functions that read its parts. */
function renderTree(
  props: OhmyuiTreeViewProps = {},
  locale: 'en' | 'it' = 'en',
) {
  const ui = (next: OhmyuiTreeViewProps) => (
    <OhmyuiI18nProvider locale={locale}>
      <OhmyuiTreeView label="Files" nodes={tree} {...next} />
    </OhmyuiI18nProvider>
  );
  const { container, rerender } = render(ui(props));
  const query = (selector: string) =>
    container.querySelector<HTMLElement>(selector) as HTMLElement;
  const items = () =>
    Array.from(container.querySelectorAll<HTMLElement>('[role="treeitem"]'));
  return {
    query,
    items,
    /** Tree item with a label. */
    item: (label: string) =>
      items().find((item) => labelOf(item) === label) as HTMLElement,
    labels: () => items().map(labelOf),
    status: () => query('[role="status"]').textContent,
    update: (next: OhmyuiTreeViewProps) => rerender(ui(next)),
  };
}

/** Moves the focus to an element. */
const focus = (element: HTMLElement) => act(() => element.focus());

/** Presses a key on the focused element. */
const press = (key: string) =>
  fireEvent.keyDown(document.activeElement as Element, { key });

/** Label of the node with the focus. */
const focused = () => labelOf(document.activeElement);

describe('TreeView', () => {
  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  it('should show the top nodes as tree items', () => {
    const { query, items, item, labels } = renderTree();
    expect(query('[role="tree"]').getAttribute('aria-label')).toBe('Files');
    expect(labels()).toEqual(['src', 'docs', 'README.md']);
    const src = item('src');
    expect(src.getAttribute('aria-level')).toBe('1');
    expect(src.getAttribute('aria-setsize')).toBe('3');
    expect(src.getAttribute('aria-posinset')).toBe('1');
    expect(src.getAttribute('aria-expanded')).toBe('false');
    expect(src.hasAttribute('aria-selected')).toBe(false);
    expect(src.hasAttribute('aria-checked')).toBe(false);
    expect(src.style.getPropertyValue('--ohmyui-tree-view-level')).toBe('0');
    expect(item('docs').getAttribute('aria-expanded')).toBe('false');
    expect(item('README.md').hasAttribute('aria-expanded')).toBe(false);
    expect(item('README.md').textContent).toContain('2 KB');
    expect(items().map(({ tabIndex }) => tabIndex)).toEqual([0, -1, -1]);
  });

  it('should open, enter, leave and close nodes with the arrows', () => {
    const onExpandedChange = vi.fn();
    const { item, labels } = renderTree({ onExpandedChange });
    focus(item('src'));
    expect(press('ArrowRight')).toBe(false);
    expect(onExpandedChange).toHaveBeenLastCalledWith(['src']);
    expect(labels()).toEqual(['src', 'app', 'styles.css', 'docs', 'README.md']);
    expect(item('src').getAttribute('aria-expanded')).toBe('true');
    expect(focused()).toBe('src');
    press('ArrowRight');
    expect(focused()).toBe('app');
    expect(item('app').getAttribute('aria-level')).toBe('2');
    expect(item('app').getAttribute('aria-setsize')).toBe('2');
    press('ArrowLeft');
    expect(focused()).toBe('src');
    press('ArrowLeft');
    expect(labels()).toEqual(['src', 'docs', 'README.md']);
    expect(onExpandedChange).toHaveBeenLastCalledWith([]);
  });

  it('should move with Up, Down, Home, End and the first letters', () => {
    vi.useFakeTimers();
    const { items, item } = renderTree({ defaultExpanded: ['src', 'app'] });
    focus(item('src'));
    press('ArrowDown');
    expect(focused()).toBe('app');
    press('End');
    expect(focused()).toBe('README.md');
    press('ArrowUp');
    expect(focused()).toBe('docs');
    press('Home');
    expect(focused()).toBe('src');
    press('r');
    expect(focused()).toBe('routes.ts');
    press('o');
    expect(focused()).toBe('routes.ts');
    vi.advanceTimersByTime(600);
    press('r');
    expect(focused()).toBe('README.md');
    press('r');
    expect(focused()).toBe('routes.ts');
    const inTabOrder = items().filter(({ tabIndex }) => tabIndex === 0);
    expect(inTabOrder.map(labelOf)).toEqual(['routes.ts']);
  });

  it('should leave the shortcuts of the browser alone', () => {
    const { item } = renderTree();
    focus(item('src'));
    const target = document.activeElement as Element;
    expect(fireEvent.keyDown(target, { key: 'r', ctrlKey: true })).toBe(true);
    expect(press('Tab')).toBe(true);
    expect(focused()).toBe('src');
  });

  it('should open all the nodes of a level with *', () => {
    const onLoadChildren = vi.fn();
    const { item, labels } = renderTree({ onLoadChildren });
    focus(item('README.md'));
    press('*');
    expect(labels()).toEqual(['src', 'app', 'styles.css', 'docs', 'README.md']);
    expect(onLoadChildren).toHaveBeenCalledExactlyOnceWith(tree[1]);
  });

  it('should open a node on a click and call onActivated', () => {
    const onActivated = vi.fn();
    const { item, labels } = renderTree({ onActivated });
    fireEvent.click(item('src'));
    expect(labels()).toContain('app');
    expect(onActivated).toHaveBeenCalledExactlyOnceWith(tree[0]);
    const arrow = item('src').querySelector('.ohmyui-tree-view__toggle');
    fireEvent.click(arrow as Element);
    expect(labels()).not.toContain('app');
    expect(onActivated).toHaveBeenCalledOnce();
  });

  it('should choose one node', () => {
    const onSelectedChange = vi.fn();
    const { item, labels } = renderTree({
      selection: 'single',
      expandOnClick: false,
      onSelectedChange,
    });
    expect(item('src').getAttribute('aria-selected')).toBe('false');
    fireEvent.click(item('README.md'));
    expect(onSelectedChange).toHaveBeenLastCalledWith(['readme']);
    expect(item('README.md').getAttribute('aria-selected')).toBe('true');
    expect(labels()).toEqual(['src', 'docs', 'README.md']);
    fireEvent.click(item('README.md'));
    expect(onSelectedChange).toHaveBeenCalledOnce();
    focus(item('docs'));
    press(' ');
    expect(onSelectedChange).toHaveBeenLastCalledWith(['docs']);
    expect(item('README.md').getAttribute('aria-selected')).toBe('false');
  });

  it('should check children with their parent and mix the parent', () => {
    const onSelectedChange = vi.fn();
    const { item, labels } = renderTree({
      selection: 'multiple',
      defaultExpanded: ['src', 'app'],
      onSelectedChange,
    });
    fireEvent.click(item('src'));
    expect(onSelectedChange).toHaveBeenLastCalledWith([
      'src',
      'app',
      'main',
      'routes',
      'styles',
    ]);
    expect(labels()).toContain('main.ts');
    const checked = (label: string) => item(label).getAttribute('aria-checked');
    expect(checked('main.ts')).toBe('true');
    focus(item('routes.ts'));
    press(' ');
    expect(checked('routes.ts')).toBe('false');
    expect(checked('app')).toBe('mixed');
    expect(checked('src')).toBe('mixed');
    press(' ');
    expect(checked('src')).toBe('true');
  });

  it('should not choose or activate a disabled node, which takes focus', () => {
    const onSelectedChange = vi.fn();
    const onActivated = vi.fn();
    const { item } = renderTree({
      nodes: [{ id: 'a', label: 'A', disabled: true }],
      selection: 'multiple',
      onSelectedChange,
      onActivated,
    });
    expect(item('A').getAttribute('aria-disabled')).toBe('true');
    focus(item('A'));
    press('Enter');
    press(' ');
    expect(onSelectedChange).not.toHaveBeenCalled();
    expect(onActivated).not.toHaveBeenCalled();
    expect(focused()).toBe('A');
  });

  it('should leave the open and chosen nodes to the application', () => {
    const onExpandedChange = vi.fn();
    const onSelectedChange = vi.fn();
    const props: OhmyuiTreeViewProps = {
      selection: 'single',
      expanded: [],
      selected: ['docs'],
      onExpandedChange,
      onSelectedChange,
    };
    const { item, items, labels, update } = renderTree(props);
    expect(items().map(({ tabIndex }) => tabIndex)).toEqual([-1, 0, -1]);
    fireEvent.click(item('src'));
    expect(onExpandedChange).toHaveBeenCalledExactlyOnceWith(['src']);
    expect(onSelectedChange).toHaveBeenCalledExactlyOnceWith(['src']);
    expect(labels()).toEqual(['src', 'docs', 'README.md']);
    expect(item('docs').getAttribute('aria-selected')).toBe('true');
    update({ ...props, expanded: ['src'], selected: ['src'] });
    expect(labels()).toContain('app');
    expect(item('src').getAttribute('aria-selected')).toBe('true');
  });

  it('should load the children of a node on demand', () => {
    const onLoadChildren = vi.fn();
    const { item, labels, status, update } = renderTree({ onLoadChildren });
    focus(item('docs'));
    press('ArrowRight');
    expect(onLoadChildren).toHaveBeenCalledExactlyOnceWith(tree[1]);
    expect(item('docs').getAttribute('aria-expanded')).toBe('true');
    expect(item('docs').getAttribute('aria-busy')).toBe('true');
    expect(item('docs').querySelector('ohmyui-spinner')).not.toBeNull();
    expect(status()).toBe('Loading docs');
    const loaded = tree.map((node) =>
      node.id === 'docs'
        ? { ...node, children: [{ id: 'guide', label: 'guide.md' }] }
        : node,
    );
    update({ nodes: loaded, onLoadChildren });
    expect(labels()).toContain('guide.md');
    expect(item('docs').hasAttribute('aria-busy')).toBe(false);
    expect(status()).toBe('');
  });

  it('should change the icon of an open node', () => {
    const nodes: OhmyuiTreeNode[] = [
      {
        id: 'folder',
        label: 'Folder',
        icon: <svg className="closed" />,
        openIcon: <svg className="open" />,
        children: [{ id: 'file', label: 'File' }],
      },
    ];
    const { item, query } = renderTree({ nodes });
    expect(query('.ohmyui-tree-view__icon .closed')).not.toBeNull();
    fireEvent.click(item('Folder'));
    expect(query('.ohmyui-tree-view__icon .open')).not.toBeNull();
    expect(item('File').querySelector('.ohmyui-tree-view__icon')).toBeNull();
  });

  it('should set the classes and the ref', () => {
    const ref = createRef<HTMLUListElement>();
    const { query } = renderTree({
      ref,
      variant: 'success',
      size: 'lg',
      selection: 'multiple',
    });
    expect(ref.current).toBe(query('ohmyui-tree-view > ul'));
    expect(ref.current?.className).toBe(
      'ohmyui-tree-view ohmyui-tree-view--success ohmyui-tree-view--lg ohmyui-tree-view--guides ohmyui-tree-view--multiple',
    );
  });

  it('should say when there are no nodes, in the current language', () => {
    const { query } = renderTree({ nodes: [] }, 'it');
    expect(query('[role="tree"]')).toBeNull();
    expect(query('.ohmyui-tree-view__empty').textContent).toBe(
      'Nessun elemento',
    );
  });
});
