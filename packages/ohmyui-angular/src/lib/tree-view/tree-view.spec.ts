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
 * @file tree-view.spec.ts
 * @description Unit tests of TreeViewComponent: the tree items and their
 * position, the keyboard, clicks, one or more chosen nodes, checkboxes that
 * follow the children, children loaded on demand, the empty tree and the
 * texts in Italian.
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OhmyuiI18n } from '../i18n/i18n';
import { TreeViewComponent } from './tree-view';
import type { TreeNode } from './tree-view';

const tree: TreeNode[] = [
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

describe('TreeViewComponent', () => {
  let fixture: ComponentFixture<TreeViewComponent>;

  function items(): HTMLElement[] {
    return Array.from(
      fixture.nativeElement.querySelectorAll('[role="treeitem"]'),
    );
  }

  function item(label: string): HTMLElement {
    const found = items().find(
      (el) =>
        el.querySelector('.ohmyui-tree-view__label')?.textContent === label,
    );
    if (!found) throw new Error(`No item ${label}`);
    return found;
  }

  function labels(): string[] {
    return items().map(
      (el) => el.querySelector('.ohmyui-tree-view__label')?.textContent ?? '',
    );
  }

  function key(target: HTMLElement, name: string): void {
    target.dispatchEvent(
      new KeyboardEvent('keydown', { key: name, bubbles: true }),
    );
    fixture.detectChanges();
  }

  function focused(): string {
    const active = document.activeElement as HTMLElement;
    return active?.querySelector('.ohmyui-tree-view__label')?.textContent ?? '';
  }

  function set(inputs: Record<string, unknown>): void {
    for (const [name, value] of Object.entries(inputs)) {
      fixture.componentRef.setInput(name, value);
    }
    fixture.detectChanges();
  }

  beforeEach(() => {
    fixture = TestBed.createComponent(TreeViewComponent);
    set({ nodes: tree, label: 'Files' });
    document.body.appendChild(fixture.nativeElement);
  });

  afterEach(() => {
    fixture.nativeElement.remove();
    vi.useRealTimers();
    TestBed.inject(OhmyuiI18n).setLocale('en');
  });

  it('should show the top nodes as tree items', () => {
    const root = fixture.nativeElement.querySelector('[role="tree"]');
    expect(root.getAttribute('aria-label')).toBe('Files');
    expect(labels()).toEqual(['src', 'docs', 'README.md']);
    const src = item('src');
    expect(src.getAttribute('aria-level')).toBe('1');
    expect(src.getAttribute('aria-setsize')).toBe('3');
    expect(src.getAttribute('aria-posinset')).toBe('1');
    expect(src.getAttribute('aria-expanded')).toBe('false');
    expect(item('docs').getAttribute('aria-expanded')).toBe('false');
    expect(item('README.md').getAttribute('aria-expanded')).toBeNull();
    expect(item('README.md').textContent).toContain('2 KB');
    expect(items().map((el) => el.tabIndex)).toEqual([0, -1, -1]);
    expect(src.getAttribute('aria-selected')).toBeNull();
  });

  it('should open, enter and leave nodes with the arrows', () => {
    const expanded = vi.fn();
    fixture.componentInstance.expandedChange.subscribe(expanded);
    const src = item('src');
    src.focus();
    key(src, 'ArrowRight');
    expect(expanded).toHaveBeenLastCalledWith(['src']);
    expect(labels()).toEqual(['src', 'app', 'styles.css', 'docs', 'README.md']);
    expect(src.getAttribute('aria-expanded')).toBe('true');
    expect(focused()).toBe('src');
    key(src, 'ArrowRight');
    expect(focused()).toBe('app');
    expect(item('app').getAttribute('aria-level')).toBe('2');
    expect(item('app').getAttribute('aria-setsize')).toBe('2');
    key(item('app'), 'ArrowLeft');
    expect(focused()).toBe('src');
    key(src, 'ArrowLeft');
    expect(labels()).toEqual(['src', 'docs', 'README.md']);
    expect(expanded).toHaveBeenLastCalledWith([]);
  });

  it('should move with Up, Down, Home, End and the first letters', () => {
    vi.useFakeTimers();
    set({ expanded: ['src', 'app'] });
    const first = items()[0];
    first.focus();
    key(first, 'ArrowDown');
    expect(focused()).toBe('app');
    key(document.activeElement as HTMLElement, 'End');
    expect(focused()).toBe('README.md');
    key(document.activeElement as HTMLElement, 'ArrowUp');
    expect(focused()).toBe('docs');
    key(document.activeElement as HTMLElement, 'Home');
    expect(focused()).toBe('src');
    key(document.activeElement as HTMLElement, 'r');
    expect(focused()).toBe('routes.ts');
    key(document.activeElement as HTMLElement, 'o');
    expect(focused()).toBe('routes.ts');
    vi.advanceTimersByTime(600);
    key(document.activeElement as HTMLElement, 'r');
    expect(focused()).toBe('README.md');
    expect(items().filter((el) => el.tabIndex === 0)).toHaveLength(1);
  });

  it('should go on with the same letter typed again', () => {
    set({ expanded: ['src', 'app'] });
    item('main.ts').focus();
    key(item('main.ts'), 'r');
    expect(focused()).toBe('routes.ts');
    key(item('routes.ts'), 'r');
    expect(focused()).toBe('README.md');
  });

  it('should open all the nodes of a level with *', () => {
    const load = vi.fn();
    fixture.componentInstance.loadChildren.subscribe(load);
    key(items()[0], '*');
    expect(fixture.componentInstance.rows.map((r) => r.node.id)).toEqual([
      'src',
      'app',
      'styles',
      'docs',
      'readme',
    ]);
    expect(load).toHaveBeenCalledWith(tree[1]);
  });

  it('should open a node on a click and emit activated', () => {
    const activated = vi.fn();
    fixture.componentInstance.activated.subscribe(activated);
    item('src').click();
    fixture.detectChanges();
    expect(labels()).toContain('app');
    expect(activated).toHaveBeenCalledWith(tree[0]);
    activated.mockClear();
    item('src')
      .querySelector<HTMLElement>('.ohmyui-tree-view__toggle')
      ?.click();
    fixture.detectChanges();
    expect(labels()).not.toContain('app');
    expect(activated).not.toHaveBeenCalled();
  });

  it('should choose one node', () => {
    const selected = vi.fn();
    fixture.componentInstance.selectedChange.subscribe(selected);
    set({ selection: 'single', expandOnClick: false });
    expect(item('src').getAttribute('aria-selected')).toBe('false');
    item('README.md').click();
    fixture.detectChanges();
    expect(selected).toHaveBeenLastCalledWith(['readme']);
    expect(item('README.md').getAttribute('aria-selected')).toBe('true');
    expect(labels()).toEqual(['src', 'docs', 'README.md']);
    key(item('README.md'), 'ArrowUp');
    key(document.activeElement as HTMLElement, ' ');
    expect(selected).toHaveBeenLastCalledWith(['docs']);
  });

  it('should check children with their parent and mix the parent', () => {
    const selected = vi.fn();
    fixture.componentInstance.selectedChange.subscribe(selected);
    set({ selection: 'multiple', expanded: ['src', 'app'] });
    item('src').click();
    fixture.detectChanges();
    expect(selected).toHaveBeenLastCalledWith([
      'src',
      'app',
      'main',
      'routes',
      'styles',
    ]);
    expect(item('main.ts').getAttribute('aria-checked')).toBe('true');
    key(item('routes.ts'), ' ');
    expect(item('routes.ts').getAttribute('aria-checked')).toBe('false');
    expect(item('app').getAttribute('aria-checked')).toBe('mixed');
    expect(item('src').getAttribute('aria-checked')).toBe('mixed');
    key(item('routes.ts'), ' ');
    expect(item('src').getAttribute('aria-checked')).toBe('true');
    expect(labels()).toContain('main.ts');
  });

  it('should skip disabled nodes when choosing, keeping the focus', () => {
    const selected = vi.fn();
    fixture.componentInstance.selectedChange.subscribe(selected);
    const nodes: TreeNode[] = [
      {
        id: 'all',
        label: 'All',
        children: [
          { id: 'a', label: 'A' },
          { id: 'b', label: 'B', disabled: true },
        ],
      },
    ];
    set({ nodes, selection: 'multiple', expanded: ['all'] });
    expect(item('B').getAttribute('aria-disabled')).toBe('true');
    item('All').click();
    fixture.detectChanges();
    expect(selected).toHaveBeenLastCalledWith(['all', 'a']);
    item('B').focus();
    key(item('B'), ' ');
    expect(selected).toHaveBeenCalledTimes(1);
    expect(focused()).toBe('B');
  });

  it('should load the children of a node on demand', () => {
    const load = vi.fn();
    fixture.componentInstance.loadChildren.subscribe(load);
    key(item('docs'), 'ArrowRight');
    expect(load).toHaveBeenCalledWith(tree[1]);
    const docs = item('docs');
    expect(docs.getAttribute('aria-expanded')).toBe('true');
    expect(docs.getAttribute('aria-busy')).toBe('true');
    expect(docs.querySelector('ohmyui-spinner')).not.toBeNull();
    const status = fixture.nativeElement.querySelector('[role="status"]');
    expect(status.textContent).toBe('Loading docs');
    const loaded = tree.map((node) =>
      node.id === 'docs'
        ? { ...node, children: [{ id: 'guide', label: 'guide.md' }] }
        : node,
    );
    set({ nodes: loaded });
    expect(labels()).toContain('guide.md');
    expect(item('docs').getAttribute('aria-busy')).toBeNull();
    expect(status.textContent).toBe('');
  });

  it('should say when there are no nodes, in the current language', () => {
    TestBed.inject(OhmyuiI18n).setLocale('it');
    set({ nodes: [] });
    expect(fixture.nativeElement.querySelector('[role="tree"]')).toBeNull();
    expect(
      fixture.nativeElement.querySelector('.ohmyui-tree-view__empty')
        .textContent,
    ).toBe('Nessun elemento');
  });
});
