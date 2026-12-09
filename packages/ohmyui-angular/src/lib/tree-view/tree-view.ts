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
 * @file tree-view.ts
 * @description TreeViewComponent (`ohmyui-tree-view`): a tree of nodes that
 * open and close, with the keyboard of the WAI-ARIA tree pattern, one or
 * more chosen nodes with checkboxes that follow their children, children
 * loaded on demand, guides between the levels, eight colors and three
 * sizes.
 */

import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  DestroyRef,
  ElementRef,
  EventEmitter,
  Input,
  OnChanges,
  Output,
  SimpleChanges,
  inject,
} from '@angular/core';
import { NgClass } from '@angular/common';
import {
  LucideCheck,
  LucideChevronRight,
  LucideDynamicIcon,
  LucideIconData,
  LucideMinus,
} from '@lucide/angular';
import { OhmyuiI18n, interpolate } from '../i18n/i18n';
import type { OhmyuiMessages } from '@ohmyopensource/ohmyui-core-js';
import { normalizeText } from '@ohmyopensource/ohmyui-core-js';
import { SpinnerComponent } from '../spinner/spinner';

/** A node of the tree. */
export interface TreeNode {
  /** Key of the node, unique in the tree. */
  id: string;
  /** Text of the node. */
  label: string;
  /** Short text at the end of the row, as a size or a count. */
  description?: string;
  /** Icon before the text. */
  icon?: LucideIconData | null;
  /** Icon before the text while the node is open; `icon` without it. */
  openIcon?: LucideIconData | null;
  /** Children of the node; `undefined` with `hasChildren` loads them. */
  children?: readonly TreeNode[];
  /**
   * Whether the node has children not given yet: opening it emits
   * `loadChildren` and shows a spinner until `children` is set.
   */
  hasChildren?: boolean;
  /** Whether the node cannot be chosen nor activated; it keeps the focus. */
  disabled?: boolean;
}

/** How many nodes can be chosen: none, one, or more with checkboxes. */
export type TreeViewSelection = 'none' | 'single' | 'multiple';

/** Color of the chosen nodes, of the checkboxes and of the focus. */
export type TreeViewVariant =
  | 'primary'
  | 'secondary'
  | 'tertiary'
  | 'success'
  | 'warning'
  | 'error'
  | 'info'
  | 'neutral';

/** Height of the rows and size of the text. */
export type TreeViewSize = 'sm' | 'md' | 'lg';

/** State of the checkbox of a node. */
export type TreeViewCheck = 'checked' | 'unchecked' | 'mixed';

/** A shown row of the tree. */
export interface TreeViewRow {
  /** Node of the row. */
  node: TreeNode;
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

/** Time after which typed letters start a new search, in milliseconds. */
const TYPEAHEAD_MS = 500;

/**
 * A tree of nodes. A node with `children` opens and closes with its arrow,
 * a click when `expandOnClick`, or the arrow keys; `expanded` and
 * `expandedChange` give the open nodes. One node is in the Tab order and
 * the arrows, Home, End, `*` and the first letters move between the shown
 * nodes, as in the WAI-ARIA tree pattern. With `selection="single"` a click,
 * Enter or Space chooses a node; with `"multiple"` each node has a checkbox
 * and checking a node checks its children, while a node with some children
 * checked is mixed. A click and Enter emit `activated`. A node with
 * `hasChildren` and no `children` emits `loadChildren` when opened.
 */
@Component({
  selector: 'ohmyui-tree-view',
  standalone: true,
  imports: [NgClass, LucideDynamicIcon, SpinnerComponent],
  templateUrl: './tree-view.html',
  styleUrl: './tree-view.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TreeViewComponent implements OnChanges {
  private readonly i18n = inject(OhmyuiI18n);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly host: ElementRef<HTMLElement> = inject(ElementRef);
  private typed = '';
  private typedTimer: ReturnType<typeof setTimeout> | null = null;
  private open = new Set<string>();
  private chosen = new Set<string>();
  private parents = new Map<string, TreeNode | null>();

  /** Nodes at the top of the tree. */
  @Input() nodes: readonly TreeNode[] = [];
  /** Name of the tree for screen readers. */
  @Input() label = '';
  /** Keys of the open nodes. */
  @Input() expanded: readonly string[] = [];
  /** How many nodes can be chosen. */
  @Input() selection: TreeViewSelection = 'none';
  /** Keys of the chosen nodes. */
  @Input() selected: readonly string[] = [];
  /** Whether a click on a node with children opens or closes it. */
  @Input() expandOnClick = true;
  /** Whether lines join the nodes of each level. */
  @Input() guides = true;
  /** Color of the chosen nodes, of the checkboxes and of the focus. */
  @Input() variant: TreeViewVariant = 'primary';
  /** Height of the rows and size of the text. */
  @Input() size: TreeViewSize = 'md';

  /** Emitted with the keys of the open nodes. */
  @Output() expandedChange = new EventEmitter<string[]>();
  /** Emitted with the keys of the chosen nodes. */
  @Output() selectedChange = new EventEmitter<string[]>();
  /** Emitted with a node clicked or activated with Enter. */
  @Output() activated = new EventEmitter<TreeNode>();
  /** Emitted with a node opened whose children are not given yet. */
  @Output() loadChildren = new EventEmitter<TreeNode>();

  /** Shown rows, in their order. */
  rows: TreeViewRow[] = [];
  /** Key of the node in the Tab order. */
  activeId: string | null = null;
  /** Text of the live region. */
  announcement = '';

  readonly chevronIcon: LucideIconData = LucideChevronRight.icon;
  readonly checkIcon: LucideIconData = LucideCheck.icon;
  readonly mixedIcon: LucideIconData = LucideMinus.icon;

  constructor() {
    inject(DestroyRef).onDestroy(() => this.clearTyped());
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['expanded']) this.open = new Set(this.expanded ?? []);
    if (changes['selected']) this.chosen = new Set(this.selected ?? []);
    this.arrange();
  }

  /** Texts of the component in the current language. */
  get messages(): OhmyuiMessages['treeView'] {
    return this.i18n.messages().treeView;
  }

  /** CSS classes of the tree. */
  get classes(): Record<string, boolean> {
    return {
      [`ohmyui-tree-view--${this.variant}`]: true,
      [`ohmyui-tree-view--${this.size}`]: true,
      'ohmyui-tree-view--guides': this.guides,
      'ohmyui-tree-view--multiple': this.selection === 'multiple',
    };
  }

  /** Icon of a row for its state. */
  iconOf(row: TreeViewRow): LucideIconData | null {
    const { node } = row;
    return (row.expanded && node.openIcon) || node.icon || null;
  }

  /** Whether a node is chosen, with `selection="single"`. */
  isSelected(node: TreeNode): boolean {
    return this.selection === 'single' && this.chosen.has(node.id);
  }

  /** State of the checkbox of a node, with `selection="multiple"`. */
  checkOf(node: TreeNode): TreeViewCheck {
    if (this.chosen.has(node.id)) return 'checked';
    const below = this.descendants(node);
    return below.some((child) => this.chosen.has(child.id))
      ? 'mixed'
      : 'unchecked';
  }

  /** Value of `aria-checked` of a node. */
  ariaChecked(node: TreeNode): string | null {
    if (this.selection !== 'multiple') return null;
    const check = this.checkOf(node);
    return check === 'checked' ? 'true' : check === 'mixed' ? 'mixed' : 'false';
  }

  /** Value of `aria-selected` of a node. */
  ariaSelected(node: TreeNode): string | null {
    if (this.selection !== 'single') return null;
    return this.chosen.has(node.id) ? 'true' : 'false';
  }

  /** Opens all the nodes with children given. */
  expandAll(): void {
    const all: string[] = [];
    const walk = (nodes: readonly TreeNode[]): void => {
      for (const node of nodes) {
        if (node.children?.length) {
          all.push(node.id);
          walk(node.children);
        }
      }
    };
    walk(this.nodes ?? []);
    this.updateExpanded(new Set(all));
  }

  /** Closes all the nodes. */
  collapseAll(): void {
    this.updateExpanded(new Set());
  }

  /** Opens or closes a node. */
  toggle(row: TreeViewRow): void {
    if (!row.expandable) return;
    const open = new Set(this.open);
    if (open.has(row.node.id)) open.delete(row.node.id);
    else open.add(row.node.id);
    this.updateExpanded(open);
    if (open.has(row.node.id) && this.needsChildren(row.node)) {
      this.announcement = interpolate(this.messages.loading, {
        name: row.node.label,
      });
      this.loadChildren.emit(row.node);
    }
  }

  /** Handles a click on the arrow of a row. */
  onToggleClick(event: MouseEvent, row: TreeViewRow): void {
    event.stopPropagation();
    this.activeId = row.node.id;
    this.toggle(row);
  }

  /** Handles a click on a row. */
  onRowClick(row: TreeViewRow): void {
    this.activeId = row.node.id;
    this.act(row, true);
  }

  /** Makes a focused row the one in the Tab order. */
  onFocus(row: TreeViewRow): void {
    if (this.activeId !== row.node.id) {
      this.activeId = row.node.id;
      this.cdr.markForCheck();
    }
  }

  /** Handles the keys of the tree on a row. */
  onKeydown(event: KeyboardEvent, index: number): void {
    const row = this.rows[index];
    if (!row) return;
    let handled = true;
    switch (event.key) {
      case 'ArrowDown':
        this.focusRow(Math.min(index + 1, this.rows.length - 1));
        break;
      case 'ArrowUp':
        this.focusRow(Math.max(index - 1, 0));
        break;
      case 'Home':
        this.focusRow(0);
        break;
      case 'End':
        this.focusRow(this.rows.length - 1);
        break;
      case 'ArrowRight':
        if (row.expandable && !row.expanded) this.toggle(row);
        else if (this.rows[index + 1]?.parent === row.node.id) {
          this.focusRow(index + 1);
        }
        break;
      case 'ArrowLeft':
        if (row.expanded) this.toggle(row);
        else if (row.parent !== null) {
          this.focusRow(this.rows.findIndex((r) => r.node.id === row.parent));
        }
        break;
      case 'Enter':
        this.act(row, true);
        break;
      case ' ':
        this.act(row, false);
        break;
      case '*':
        this.expandSiblings(row);
        break;
      default:
        handled = this.typeahead(event, index);
    }
    if (handled) event.preventDefault();
  }

  /**
   * Chooses a row and, from a click or Enter, opens or closes it and emits
   * `activated`.
   */
  private act(row: TreeViewRow, activate: boolean): void {
    if (!row.node.disabled) {
      if (this.selection === 'multiple') this.check(row.node);
      else if (this.selection === 'single') this.choose(row.node);
    }
    if (!activate) return;
    if (this.expandOnClick && this.selection !== 'multiple') this.toggle(row);
    if (!row.node.disabled) this.activated.emit(row.node);
    this.cdr.markForCheck();
  }

  /** Chooses one node. */
  private choose(node: TreeNode): void {
    if (this.chosen.size === 1 && this.chosen.has(node.id)) return;
    this.updateSelected(new Set([node.id]));
  }

  /**
   * Checks or unchecks a node with its children, then checks each parent
   * whose children are all checked and unchecks the others.
   */
  private check(node: TreeNode): void {
    const chosen = new Set(this.chosen);
    const on = this.checkOf(node) !== 'checked';
    for (const item of [node, ...this.descendants(node)]) {
      if (item.disabled) continue;
      if (on) chosen.add(item.id);
      else chosen.delete(item.id);
    }
    for (let parent = this.parents.get(node.id) ?? null; parent;) {
      const children = (parent.children ?? []).filter((c) => !c.disabled);
      if (children.length && children.every((c) => chosen.has(c.id))) {
        chosen.add(parent.id);
      } else {
        chosen.delete(parent.id);
      }
      parent = this.parents.get(parent.id) ?? null;
    }
    this.updateSelected(chosen);
  }

  /** Opens the nodes with the same parent as a row. */
  private expandSiblings(row: TreeViewRow): void {
    const parent = row.parent === null ? null : this.parents.get(row.node.id);
    const siblings = parent ? (parent.children ?? []) : (this.nodes ?? []);
    const open = new Set(this.open);
    const loading: TreeNode[] = [];
    for (const node of siblings) {
      if (!this.isExpandable(node) || open.has(node.id)) continue;
      open.add(node.id);
      if (this.needsChildren(node)) loading.push(node);
    }
    this.updateExpanded(open);
    for (const node of loading) this.loadChildren.emit(node);
  }

  /** Moves to the next row whose text starts with the typed letters. */
  private typeahead(event: KeyboardEvent, index: number): boolean {
    if (event.key.length !== 1 || event.ctrlKey || event.metaKey) return false;
    if (event.altKey) return false;
    this.clearTyped();
    this.typed += normalizeText(event.key);
    this.typedTimer = setTimeout(() => (this.typed = ''), TYPEAHEAD_MS);
    const count = this.rows.length;
    const start = this.typed.length > 1 ? index : index + 1;
    for (let n = 0; n < count; n++) {
      const i = (start + n) % count;
      if (normalizeText(this.rows[i].node.label).startsWith(this.typed)) {
        this.focusRow(i);
        break;
      }
    }
    return true;
  }

  /** Stops the timer of the typed letters, keeping them. */
  private clearTyped(): void {
    if (this.typedTimer !== null) clearTimeout(this.typedTimer);
    this.typedTimer = null;
  }

  /** Moves the focus to the row at an index. */
  private focusRow(index: number): void {
    const row = this.rows[index];
    if (!row) return;
    this.activeId = row.node.id;
    this.cdr.detectChanges();
    this.host.nativeElement
      .querySelector<HTMLElement>(`[role="treeitem"][data-index="${index}"]`)
      ?.focus();
  }

  /** Keeps and emits the open nodes. */
  private updateExpanded(open: Set<string>): void {
    this.open = open;
    this.arrange();
    this.expandedChange.emit([...open]);
    this.cdr.markForCheck();
  }

  /** Keeps and emits the chosen nodes. */
  private updateSelected(chosen: Set<string>): void {
    this.chosen = chosen;
    this.selectedChange.emit([...chosen]);
    this.cdr.markForCheck();
  }

  /** Whether a node can open. */
  private isExpandable(node: TreeNode): boolean {
    return !!node.children?.length || this.needsChildren(node);
  }

  /** Whether a node has children not given yet. */
  private needsChildren(node: TreeNode): boolean {
    return !!node.hasChildren && node.children === undefined;
  }

  /** Nodes below a node, at any depth. */
  private descendants(node: TreeNode): TreeNode[] {
    const all: TreeNode[] = [];
    const walk = (nodes: readonly TreeNode[]): void => {
      for (const child of nodes) {
        all.push(child);
        walk(child.children ?? []);
      }
    };
    walk(node.children ?? []);
    return all;
  }

  /** Builds the shown rows and the parents of the nodes. */
  private arrange(): void {
    const rows: TreeViewRow[] = [];
    const parents = new Map<string, TreeNode | null>();
    const walk = (
      nodes: readonly TreeNode[],
      level: number,
      parent: TreeNode | null,
      shown: boolean,
    ): void => {
      nodes.forEach((node, i) => {
        parents.set(node.id, parent);
        const expandable = this.isExpandable(node);
        const expanded = expandable && this.open.has(node.id);
        if (shown) {
          rows.push({
            node,
            level,
            setSize: nodes.length,
            position: i + 1,
            parent: parent?.id ?? null,
            expandable,
            expanded,
            loading: expanded && this.needsChildren(node),
          });
        }
        walk(node.children ?? [], level + 1, node, shown && expanded);
      });
    };
    walk(this.nodes ?? [], 1, null, true);
    this.rows = rows;
    this.parents = parents;
    if (!rows.some((row) => row.node.id === this.activeId)) {
      const first =
        rows.find((row) => this.isSelected(row.node)) ??
        rows.find((row) => this.chosen.has(row.node.id)) ??
        rows[0];
      this.activeId = first?.node.id ?? null;
    }
    if (!rows.some((row) => row.loading)) this.announcement = '';
  }
}
