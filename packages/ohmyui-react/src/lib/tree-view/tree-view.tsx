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
 * @file tree-view.tsx
 * @description TreeView (`ohmyui-tree-view`): a tree of nodes that open and
 * close, with the keyboard of the WAI-ARIA tree pattern, one or more chosen
 * nodes with checkboxes that follow their children, children loaded on demand,
 * guides between the levels, eight colors and three sizes. It renders the same
 * HTML as TreeViewComponent of the Angular library.
 */

'use client';

import {
  createElement,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode,
  type Ref,
} from 'react';
import { Check, ChevronRight, Minus } from 'lucide-react';
import {
  awaitsChildren,
  closedSiblings,
  interpolate,
  toggleKey,
  toggleTreeCheck,
  treeCheck,
  treeKeyMove,
  treeRows,
  typedItemIndex,
  type TreeNodeData,
  type TreeRow,
} from '@ohmyopensource/ohmyui-core-js';
import { useFieldValue } from '../field/field.js';
import { useOhmyuiI18n } from '../i18n/i18n.js';
import { OhmyuiSpinner } from '../spinner/spinner.js';
import { classNames } from '../utils/class-names.js';
import { mergeRefs } from '../utils/merge-refs.js';

/** A node of the tree. */
export interface OhmyuiTreeNode extends TreeNodeData<OhmyuiTreeNode> {
  /** Key of the node, unique in the tree. */
  id: string;
  /** Text of the node. */
  label: string;
  /** Short text at the end of the row, as a size or a count. */
  description?: string;
  /** Icon before the text, such as `<Folder />` from lucide-react. */
  icon?: ReactNode;
  /** Icon before the text while the node is open; `icon` without it. */
  openIcon?: ReactNode;
  /** Children of the node; `undefined` with `hasChildren` loads them. */
  children?: readonly OhmyuiTreeNode[];
  /**
   * Whether the node has children not given yet: opening it calls
   * `onLoadChildren` and shows a spinner until `children` is set.
   */
  hasChildren?: boolean;
  /** Whether the node cannot be chosen nor activated; it keeps the focus. */
  disabled?: boolean;
}

/** How many nodes can be chosen: none, one, or more with checkboxes. */
export type OhmyuiTreeViewSelection = 'none' | 'single' | 'multiple';
/** Color of the chosen nodes, of the checkboxes and of the focus. */
export type OhmyuiTreeViewVariant =
  | 'primary'
  | 'secondary'
  | 'tertiary'
  | 'success'
  | 'warning'
  | 'error'
  | 'info'
  | 'neutral';
/** Height of the rows and size of the text. */
export type OhmyuiTreeViewSize = 'sm' | 'md' | 'lg';

/** Props of TreeView. */
export interface OhmyuiTreeViewProps {
  /** Nodes at the top of the tree. */
  nodes?: readonly OhmyuiTreeNode[];
  /** Name of the tree for screen readers. */
  label?: string;
  /**
   * Keys of the open nodes, set by the application together with
   * `onExpandedChange`. Leave it out to let the tree keep them.
   */
  expanded?: readonly string[];
  /** Keys of the nodes open at the start when `expanded` is left out. */
  defaultExpanded?: readonly string[];
  /** How many nodes can be chosen. */
  selection?: OhmyuiTreeViewSelection;
  /**
   * Keys of the chosen nodes, set by the application together with
   * `onSelectedChange`. Leave it out to let the tree keep them.
   */
  selected?: readonly string[];
  /** Keys of the nodes chosen at the start when `selected` is left out. */
  defaultSelected?: readonly string[];
  /** Whether a click on a node with children opens or closes it. */
  expandOnClick?: boolean;
  /** Whether lines join the nodes of each level. */
  guides?: boolean;
  /** Color of the chosen nodes, of the checkboxes and of the focus. */
  variant?: OhmyuiTreeViewVariant;
  /** Height of the rows and size of the text. */
  size?: OhmyuiTreeViewSize;
  /** Called with the keys of the open nodes. */
  onExpandedChange?: (keys: string[]) => void;
  /** Called with the keys of the chosen nodes. */
  onSelectedChange?: (keys: string[]) => void;
  /** Called with a node clicked or activated with Enter. */
  onActivated?: (node: OhmyuiTreeNode) => void;
  /** Called with a node opened whose children are not given yet. */
  onLoadChildren?: (node: OhmyuiTreeNode) => void;
  /** List of the nodes, there when the tree is not empty. */
  ref?: Ref<HTMLUListElement>;
}

/** Pause in milliseconds after which typed letters start a new search. */
const TYPEAHEAD_RESET = 500;

/**
 * A tree of nodes. A node with `children` opens and closes with its arrow, a
 * click when `expandOnClick`, or the arrow keys. One node is in the Tab order
 * and the arrows, Home, End, `*` and the first letters move between the shown
 * nodes, as in the WAI-ARIA tree pattern. With `selection="single"` a click,
 * Enter or Space chooses a node; with `"multiple"` each node has a checkbox and
 * checking a node checks its children, while a node with some children checked
 * is mixed. A click and Enter call `onActivated`. A node with `hasChildren` and
 * no `children` calls `onLoadChildren` when opened.
 */
export function OhmyuiTreeView({
  nodes = [],
  label = '',
  expanded,
  defaultExpanded = [],
  selection = 'none',
  selected,
  defaultSelected = [],
  expandOnClick = true,
  guides = true,
  variant = 'primary',
  size = 'md',
  onExpandedChange,
  onSelectedChange,
  onActivated,
  onLoadChildren,
  ref,
}: OhmyuiTreeViewProps) {
  const texts = useOhmyuiI18n().messages.treeView;
  const tree = useRef<HTMLUListElement>(null);
  const treeRef = useMemo(() => mergeRefs(tree, ref), [ref]);
  const [openKeys, setOwnExpanded] = useFieldValue(expanded, defaultExpanded);
  const [chosenKeys, setOwnSelected] = useFieldValue(selected, defaultSelected);
  // Node that last had the focus, and the last one whose children were asked.
  const [activeId, setActiveId] = useState<string | null>(null);
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const typed = useRef('');
  const typeTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(typeTimer.current), []);

  const open = new Set(openKeys);
  const chosen = new Set(chosenKeys);
  const rows = treeRows(nodes, open);

  // Tab reaches the node that last had the focus, or else the first chosen one
  // or the first of the tree.
  const tabStop =
    rows.find(({ node }) => node.id === activeId) ??
    rows.find(({ node }) => chosen.has(node.id)) ??
    rows[0];
  const loadingRow = rows.find(
    ({ node, loading }) => loading && node.id === loadingId,
  );

  /** Keeps the keys of the open nodes and calls `onExpandedChange`. */
  function updateExpanded(keys: string[]): void {
    setOwnExpanded(keys);
    onExpandedChange?.(keys);
  }

  /** Keeps the keys of the chosen nodes and calls `onSelectedChange`. */
  function updateSelected(keys: string[]): void {
    setOwnSelected(keys);
    onSelectedChange?.(keys);
  }

  /** Opens or closes a node, and asks for its children if not given yet. */
  function toggle({ node, expandable }: TreeRow<OhmyuiTreeNode>): void {
    if (!expandable) return;
    updateExpanded(toggleKey([...open], node.id));
    if (open.has(node.id) || !awaitsChildren(node)) return;
    setLoadingId(node.id);
    onLoadChildren?.(node);
  }

  /** Opens the nodes with the same parent as a row. */
  function expandSiblings({ node }: TreeRow<OhmyuiTreeNode>): void {
    const closed = closedSiblings(nodes, node, open);
    if (closed.length === 0) return;
    updateExpanded([...open, ...closed.map(({ id }) => id)]);
    for (const sibling of closed.filter(awaitsChildren)) {
      onLoadChildren?.(sibling);
    }
  }

  /** Chooses a node, or checks or unchecks it with its children. */
  function choose(node: OhmyuiTreeNode): void {
    if (node.disabled) return;
    if (selection === 'multiple') {
      updateSelected([...toggleTreeCheck(nodes, node, chosen)]);
    } else if (selection === 'single') {
      if (chosen.size !== 1 || !chosen.has(node.id)) updateSelected([node.id]);
    }
  }

  /**
   * Chooses a row, opens or closes it and calls `onActivated`, after a click or
   * Enter.
   */
  function activate(row: TreeRow<OhmyuiTreeNode>): void {
    choose(row.node);
    if (expandOnClick && selection !== 'multiple') toggle(row);
    if (!row.node.disabled) onActivated?.(row.node);
  }

  /** Moves the focus to a row, which then stays in the Tab order. */
  function focusRow(index: number): void {
    const item = tree.current?.children[index];
    if (item instanceof HTMLElement) item.focus();
  }

  /** Moves to the next node whose text starts with the typed letters. */
  function typeahead(letter: string, index: number): void {
    clearTimeout(typeTimer.current);
    typed.current += letter;
    typeTimer.current = setTimeout(() => {
      typed.current = '';
    }, TYPEAHEAD_RESET);
    const labels = rows.map(({ node }) => node.label);
    focusRow(typedItemIndex(labels, typed.current, index));
  }

  /** Keys of the tree on a row. */
  function handleKeyDown(
    event: KeyboardEvent<HTMLLIElement>,
    index: number,
  ): void {
    const { key } = event;
    const row = rows[index];
    const move = treeKeyMove(key, rows, index);
    if (move?.toggle) toggle(row);
    else if (move) focusRow(move.index);
    else if (key === 'Enter') activate(row);
    else if (key === ' ') choose(row.node);
    else if (key === '*') expandSiblings(row);
    else if (key.length !== 1) return;
    else if (event.ctrlKey || event.metaKey || event.altKey) return;
    else typeahead(key, index);
    event.preventDefault();
  }

  /** Checkbox of a node, which follows its children. */
  function renderCheck(node: OhmyuiTreeNode): ReactNode {
    const check = treeCheck(node, chosen);
    return (
      <span
        className={classNames({
          'ohmyui-tree-view__check': true,
          'ohmyui-tree-view__check--on': check !== 'unchecked',
        })}
        aria-hidden="true"
      >
        {check === 'checked' ? <Check /> : null}
        {check === 'mixed' ? <Minus /> : null}
      </span>
    );
  }

  /** State of the checkbox of a node for screen readers. */
  function ariaChecked(node: OhmyuiTreeNode): boolean | 'mixed' | undefined {
    if (selection !== 'multiple') return undefined;
    const check = treeCheck(node, chosen);
    return check === 'mixed' ? 'mixed' : check === 'checked';
  }

  /** A row of the tree. */
  function renderRow(row: TreeRow<OhmyuiTreeNode>, index: number): ReactNode {
    const { node } = row;
    const isSelected = selection === 'single' && chosen.has(node.id);
    const icon = (row.expanded && node.openIcon) || node.icon;
    const level = { '--ohmyui-tree-view-level': row.level - 1 };
    return (
      <li
        key={node.id}
        className={classNames({
          'ohmyui-tree-view__item': true,
          'ohmyui-tree-view__item--selected': isSelected,
          'ohmyui-tree-view__item--disabled': !!node.disabled,
        })}
        role="treeitem"
        style={level as CSSProperties}
        data-index={index}
        tabIndex={row === tabStop ? 0 : -1}
        aria-level={row.level}
        aria-setsize={row.setSize}
        aria-posinset={row.position}
        aria-expanded={row.expandable ? row.expanded : undefined}
        aria-selected={selection === 'single' ? isSelected : undefined}
        aria-checked={ariaChecked(node)}
        aria-disabled={node.disabled || undefined}
        aria-busy={row.loading || undefined}
        onClick={() => {
          setActiveId(node.id);
          activate(row);
        }}
        onFocus={() => setActiveId(node.id)}
        onKeyDown={(event) => handleKeyDown(event, index)}
      >
        <span className="ohmyui-tree-view__guides" aria-hidden="true" />
        <span
          className={classNames({
            'ohmyui-tree-view__toggle': true,
            'ohmyui-tree-view__toggle--open': row.expanded,
          })}
          aria-hidden="true"
          onClick={(event) => {
            event.stopPropagation();
            setActiveId(node.id);
            toggle(row);
          }}
        >
          {row.loading ? (
            <OhmyuiSpinner size="xs" variant={variant} decorative />
          ) : null}
          {row.expandable && !row.loading ? <ChevronRight /> : null}
        </span>
        {selection === 'multiple' ? renderCheck(node) : null}
        {icon ? (
          <span className="ohmyui-tree-view__icon" aria-hidden="true">
            {icon}
          </span>
        ) : null}
        <span className="ohmyui-tree-view__label">{node.label}</span>
        {node.description ? (
          <span className="ohmyui-tree-view__description">
            {node.description}
          </span>
        ) : null}
      </li>
    );
  }

  const classes = classNames({
    'ohmyui-tree-view': true,
    [`ohmyui-tree-view--${variant}`]: true,
    [`ohmyui-tree-view--${size}`]: true,
    'ohmyui-tree-view--guides': guides,
    'ohmyui-tree-view--multiple': selection === 'multiple',
  });
  return createElement(
    'ohmyui-tree-view',
    null,
    <>
      {rows.length > 0 ? (
        <ul
          ref={treeRef}
          className={classes}
          role="tree"
          aria-label={label || undefined}
        >
          {rows.map(renderRow)}
        </ul>
      ) : (
        <p className="ohmyui-tree-view__empty">{texts.empty}</p>
      )}
      <span className="ohmyui-tree-view__status" role="status">
        {loadingRow
          ? interpolate(texts.loading, { name: loadingRow.node.label })
          : ''}
      </span>
    </>,
  );
}
