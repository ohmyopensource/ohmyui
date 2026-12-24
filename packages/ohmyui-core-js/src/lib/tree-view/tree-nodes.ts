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
 * @file tree-nodes.ts
 * @description Nodes of a tree: the rows shown with their level and position,
 * the nodes that open, the checkboxes that follow their children and the moves
 * with the keys of the WAI-ARIA tree pattern.
 */

/** Fields of the nodes of a tree that this file reads. */
export interface TreeNodeData<N> {
  /** Key of the node, unique in the tree. */
  id: string;
  /** Text of the node. */
  label: string;
  /** Children of the node. */
  children?: readonly N[];
  /** Whether the node has children that are not given yet. */
  hasChildren?: boolean;
  /** Whether the node cannot be chosen. */
  disabled?: boolean;
}

/** A shown row of a tree. */
export interface TreeRow<N> {
  /** Node of the row. */
  node: N;
  /** Depth of the node, 1 for the top nodes. */
  level: number;
  /** Number of nodes with the same parent. */
  setSize: number;
  /** Position among the nodes with the same parent, from 1. */
  position: number;
  /** Key of the parent, `null` for the top nodes. */
  parent: string | null;
  /** Whether the node can open. */
  expandable: boolean;
  /** Whether the node is open. */
  expanded: boolean;
  /** Whether the children of the node are loading. */
  loading: boolean;
}

/** State of the checkbox of a node. */
export type TreeCheck = 'checked' | 'unchecked' | 'mixed';

/** What a key does on a row of a tree. */
export interface TreeKeyMove {
  /** Position of the row that takes the focus, or that opens or closes. */
  index: number;
  /** Whether the row opens or closes, in place of the move. */
  toggle: boolean;
}

/**
 * Whether a node has children that are not given yet.
 *
 * @param node The node.
 */
export function awaitsChildren<N extends TreeNodeData<N>>(node: N): boolean {
  return !!node.hasChildren && node.children === undefined;
}

/** Whether a node can open: it has children, given or not yet. */
function canOpen<N extends TreeNodeData<N>>(node: N): boolean {
  return !!node.children?.length || awaitsChildren(node);
}

/** Nodes below a node, at any depth. */
function descendants<N extends TreeNodeData<N>>(node: N): N[] {
  return (node.children ?? []).flatMap((child) => [
    child,
    ...descendants(child),
  ]);
}

/** Nodes above a node, from its parent to the top, or null if not there. */
function ancestors<N extends TreeNodeData<N>>(
  nodes: readonly N[],
  id: string,
): N[] | null {
  for (const node of nodes) {
    if (node.id === id) return [];
    const above = ancestors(node.children ?? [], id);
    if (above) return [...above, node];
  }
  return null;
}

/**
 * Rows shown: the top nodes and the children of the open nodes, in order.
 *
 * @param nodes Nodes at the top of the tree.
 * @param open Keys of the open nodes.
 */
export function treeRows<N extends TreeNodeData<N>>(
  nodes: readonly N[],
  open: ReadonlySet<string>,
): TreeRow<N>[] {
  const rows: TreeRow<N>[] = [];
  const add = (
    siblings: readonly N[],
    level: number,
    parent: string | null,
  ): void => {
    siblings.forEach((node, index) => {
      const expandable = canOpen(node);
      const expanded = expandable && open.has(node.id);
      rows.push({
        node,
        level,
        setSize: siblings.length,
        position: index + 1,
        parent,
        expandable,
        expanded,
        loading: expanded && awaitsChildren(node),
      });
      if (expanded) add(node.children ?? [], level + 1, node.id);
    });
  };
  add(nodes, 1, null);
  return rows;
}

/**
 * Keys of all the nodes with children given, to open the whole tree.
 *
 * @param nodes Nodes at the top of the tree.
 */
export function treeParentKeys<N extends TreeNodeData<N>>(
  nodes: readonly N[],
): string[] {
  return nodes.flatMap((node) =>
    node.children?.length ? [node.id, ...treeParentKeys(node.children)] : [],
  );
}

/**
 * Closed nodes that can open among those with the same parent as a node, the
 * node included.
 *
 * @param nodes Nodes at the top of the tree.
 * @param node The node.
 * @param open Keys of the open nodes.
 */
export function closedSiblings<N extends TreeNodeData<N>>(
  nodes: readonly N[],
  node: N,
  open: ReadonlySet<string>,
): N[] {
  const parent = ancestors(nodes, node.id)?.[0];
  const siblings = parent ? (parent.children ?? []) : nodes;
  return siblings.filter((other) => canOpen(other) && !open.has(other.id));
}

/**
 * State of the checkbox of a node: mixed when only some nodes below it are
 * checked.
 *
 * @param node The node.
 * @param checked Keys of the checked nodes.
 */
export function treeCheck<N extends TreeNodeData<N>>(
  node: N,
  checked: ReadonlySet<string>,
): TreeCheck {
  if (checked.has(node.id)) return 'checked';
  return descendants(node).some(({ id }) => checked.has(id))
    ? 'mixed'
    : 'unchecked';
}

/**
 * Keys of the checked nodes after a node is checked or unchecked with all the
 * nodes below it. A node above it is then checked when all its children are.
 * The disabled nodes keep their state and do not count for their parent.
 *
 * @param nodes Nodes at the top of the tree.
 * @param node The node.
 * @param checked Keys of the checked nodes.
 */
export function toggleTreeCheck<N extends TreeNodeData<N>>(
  nodes: readonly N[],
  node: N,
  checked: ReadonlySet<string>,
): Set<string> {
  const next = new Set(checked);
  const set = (id: string, on: boolean) => {
    if (on) next.add(id);
    else next.delete(id);
  };
  const on = treeCheck(node, checked) !== 'checked';
  for (const item of [node, ...descendants(node)]) {
    if (!item.disabled) set(item.id, on);
  }
  for (const parent of ancestors(nodes, node.id) ?? []) {
    const children = (parent.children ?? []).filter((c) => !c.disabled);
    set(
      parent.id,
      children.length > 0 && children.every((c) => next.has(c.id)),
    );
  }
  return next;
}

/**
 * What the arrows, Home and End do on a row: Up, Down, Home and End move
 * between the rows; Right opens a closed node, or goes to the first child of an
 * open one; Left closes an open node, or goes to the parent. It is null for the
 * other keys.
 *
 * @param key Key of the event.
 * @param rows Rows shown.
 * @param index Position of the row with the focus.
 */
export function treeKeyMove<N extends TreeNodeData<N>>(
  key: string,
  rows: readonly TreeRow<N>[],
  index: number,
): TreeKeyMove | null {
  const row = rows[index];
  const last = rows.length - 1;
  const focus = (target: number): TreeKeyMove => ({
    index: Math.min(Math.max(target, 0), last),
    toggle: false,
  });
  switch (key) {
    case 'ArrowDown':
      return focus(index + 1);
    case 'ArrowUp':
      return focus(index - 1);
    case 'Home':
      return focus(0);
    case 'End':
      return focus(last);
    case 'ArrowRight':
      if (row.expandable && !row.expanded) return { index, toggle: true };
      return focus(rows[index + 1]?.parent === row.node.id ? index + 1 : index);
    case 'ArrowLeft':
      if (row.expanded) return { index, toggle: true };
      if (row.parent === null) return focus(index);
      return focus(rows.findIndex(({ node }) => node.id === row.parent));
    default:
      return null;
  }
}
