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
 * @file tree-nodes.spec.ts
 * @description Unit tests of the nodes of a tree: the rows shown, the nodes
 * that open, the checkboxes and the keys.
 */

import { describe, expect, it } from 'vitest';
import {
  closedSiblings,
  toggleTreeCheck,
  treeCheck,
  treeKeyMove,
  treeParentKeys,
  treeRows,
  type TreeNodeData,
} from './tree-nodes.js';

interface Item extends TreeNodeData<Item> {
  size?: number;
}

const app: Item = {
  id: 'app',
  label: 'app',
  children: [
    { id: 'main', label: 'main.ts' },
    { id: 'routes', label: 'routes.ts' },
  ],
};
const src: Item = {
  id: 'src',
  label: 'src',
  children: [app, { id: 'styles', label: 'styles.css' }],
};
const docs: Item = { id: 'docs', label: 'docs', hasChildren: true };
const readme: Item = { id: 'readme', label: 'README.md' };
const tree = [src, docs, readme];

/** Keys of the rows shown. */
const shown = (...open: string[]) =>
  treeRows(tree, new Set(open)).map(({ node }) => node.id);

describe('treeRows', () => {
  it('should give the top nodes and the children of the open ones', () => {
    expect(shown()).toEqual(['src', 'docs', 'readme']);
    expect(shown('src')).toEqual(['src', 'app', 'styles', 'docs', 'readme']);
    // An open node inside a closed one is not shown.
    expect(shown('app')).toEqual(['src', 'docs', 'readme']);
  });

  it('should give the level, the position and the state of a row', () => {
    const rows = treeRows(tree, new Set(['src', 'docs', 'readme']));
    expect(rows[2]).toEqual({
      node: src.children?.[1],
      level: 2,
      setSize: 2,
      position: 2,
      parent: 'src',
      expandable: false,
      expanded: false,
      loading: false,
    });
    expect(rows[3]).toMatchObject({
      node: docs,
      level: 1,
      parent: null,
      expandable: true,
      expanded: true,
      loading: true,
    });
    expect(rows[4]).toMatchObject({ expandable: false, expanded: false });
  });
});

describe('nodes that open', () => {
  it('should give the keys of the nodes with children', () => {
    expect(treeParentKeys(tree)).toEqual(['src', 'app']);
  });

  it('should give the closed nodes with the same parent', () => {
    expect(closedSiblings(tree, readme, new Set())).toEqual([src, docs]);
    expect(closedSiblings(tree, src, new Set(['src']))).toEqual([docs]);
    expect(closedSiblings(tree, app, new Set(['src']))).toEqual([app]);
  });
});

describe('checkboxes', () => {
  it('should check a node with the nodes below it', () => {
    const all = toggleTreeCheck(tree, src, new Set());
    expect([...all]).toEqual(['src', 'app', 'main', 'routes', 'styles']);
    expect([...toggleTreeCheck(tree, src, all)]).toEqual([]);
  });

  it('should mix and check the parents after their children', () => {
    const main = app.children?.[0] as Item;
    const routes = app.children?.[1] as Item;
    const one = toggleTreeCheck(tree, main, new Set());
    expect([...one]).toEqual(['main']);
    expect(treeCheck(app, one)).toBe('mixed');
    expect(treeCheck(src, one)).toBe('mixed');
    expect(treeCheck(routes, one)).toBe('unchecked');
    const both = toggleTreeCheck(tree, routes, one);
    expect([...both]).toEqual(['main', 'routes', 'app']);
    expect(treeCheck(app, both)).toBe('checked');
  });

  it('should leave the disabled nodes as they are', () => {
    const all: Item = {
      id: 'all',
      label: 'All',
      children: [
        { id: 'a', label: 'A' },
        { id: 'b', label: 'B', disabled: true },
      ],
    };
    const checked = toggleTreeCheck([all], all, new Set());
    expect([...checked]).toEqual(['all', 'a']);
    const a = all.children?.[0] as Item;
    expect([...toggleTreeCheck([all], a, checked)]).toEqual([]);
  });
});

describe('treeKeyMove', () => {
  const rows = treeRows(tree, new Set(['src']));
  const move = (key: string, index: number) => treeKeyMove(key, rows, index);

  it('should move between the rows, kept within them', () => {
    expect(move('ArrowDown', 0)).toEqual({ index: 1, toggle: false });
    expect(move('ArrowDown', 4)).toEqual({ index: 4, toggle: false });
    expect(move('ArrowUp', 0)).toEqual({ index: 0, toggle: false });
    expect(move('Home', 3)).toEqual({ index: 0, toggle: false });
    expect(move('End', 0)).toEqual({ index: 4, toggle: false });
  });

  it('should open, enter, leave and close the nodes', () => {
    expect(move('ArrowRight', 1)).toEqual({ index: 1, toggle: true });
    expect(move('ArrowRight', 0)).toEqual({ index: 1, toggle: false });
    expect(move('ArrowRight', 4)).toEqual({ index: 4, toggle: false });
    expect(move('ArrowLeft', 0)).toEqual({ index: 0, toggle: true });
    expect(move('ArrowLeft', 2)).toEqual({ index: 0, toggle: false });
    expect(move('ArrowLeft', 4)).toEqual({ index: 4, toggle: false });
  });

  it('should ignore the other keys', () => {
    expect(move('Enter', 0)).toBeNull();
    expect(move('a', 0)).toBeNull();
  });
});
