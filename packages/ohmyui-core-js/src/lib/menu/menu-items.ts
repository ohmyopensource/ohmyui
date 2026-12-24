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
 * @file menu-items.ts
 * @description Items of a menu: the entries split into groups with their
 * labels and separators, the way each item acts, the state of the checkbox
 * and radio items and the search by typed letters.
 */

import { normalizeText } from '../listbox/listbox.js';
import { splitHref, type RouterTarget } from '../router/split-href.js';

/** Kind of entry in a menu. */
export type MenuItemType =
  'item' | 'checkbox' | 'radio' | 'separator' | 'label';

/** Fields of the entries of a menu that this file reads. */
export interface MenuItemData {
  /** Kind of entry, `item` by default. */
  type?: MenuItemType;
  /** Identifier of the item. */
  id?: string;
  /** Text of the item, or of the group label. */
  label?: string;
  /** Icon before the label. */
  icon?: unknown;
  /** Destination of a link. */
  href?: string;
  /** Whether `href` is a URL outside the application. */
  external?: boolean;
  /** Whether a checkbox or radio item starts checked. */
  checked?: boolean;
  /** Name of the set of a radio item. */
  group?: string;
  /** Entries of the submenu that the item opens. */
  children?: readonly MenuItemData[];
}

/** Way an item acts when it is chosen. */
export type MenuEntryKind =
  'action' | 'link' | 'external' | 'checkbox' | 'radio' | 'submenu';

/** An item of a menu, with its router destination. */
export interface MenuEntry<T extends MenuItemData> extends RouterTarget {
  /** The item. */
  item: T;
  /** Position among the items of the menu, separators and labels excluded. */
  index: number;
  /** Way the item acts. */
  kind: MenuEntryKind;
  /** Key of the state of a checkbox or radio item. */
  key: string;
  /** Keys of the radio items of the same set, this one included. */
  set: string[];
}

/** Items between two separators or labels. */
export interface MenuSection<T extends MenuItemData> {
  /** Label of the group, or an empty text. */
  label: string;
  /** Whether a separator comes before the group. */
  separated: boolean;
  /** Items of the group. */
  entries: MenuEntry<T>[];
}

/** Content of a menu. */
export interface MenuContent<T extends MenuItemData> {
  /** Groups of items, without the empty ones. */
  sections: MenuSection<T>[];
  /** Items of all the groups, in order. */
  entries: MenuEntry<T>[];
  /** Whether the items need room for an icon or a check mark. */
  lead: boolean;
}

/** State of the checkbox and radio items of a menu, by key. */
export type MenuState = ReadonlyMap<string, boolean>;

/** State of a menu after a choice. */
export interface MenuStateChange {
  /** State of the checkbox and radio items. */
  state: MenuState;
  /** New state of the chosen item, or null for the other kinds of item. */
  checked: boolean | null;
}

/**
 * Key of the state of a checkbox or radio item: its id, or else its label.
 *
 * @param item The item.
 */
export function menuItemKey(item: MenuItemData): string {
  return item.id ?? item.label ?? '';
}

/** Way an item acts, from its fields. */
function kindOf(item: MenuItemData): MenuEntryKind {
  if (item.children?.length) return 'submenu';
  if (item.type === 'checkbox') return 'checkbox';
  if (item.type === 'radio') return 'radio';
  if (item.href) return item.external ? 'external' : 'link';
  return 'action';
}

/**
 * Keys of the radio items in the set of an item: those with the same `group`
 * name, or else those without a name in its section.
 */
function radioSet<T extends MenuItemData>(
  entry: MenuEntry<T>,
  section: MenuSection<T>,
  entries: readonly MenuEntry<T>[],
): string[] {
  const name = entry.item.group;
  const set = name
    ? entries.filter((other) => other.item.group === name)
    : section.entries.filter((other) => !other.item.group);
  return set
    .filter((other) => other.kind === 'radio')
    .map((other) => other.key);
}

/**
 * Splits the entries of a menu into groups of items. A separator or a label
 * starts a new group; groups without items are left out, with their label.
 *
 * @param items Entries of the menu.
 */
export function menuContent<T extends MenuItemData>(
  items: readonly T[],
): MenuContent<T> {
  const sections: MenuSection<T>[] = [];
  const entries: MenuEntry<T>[] = [];
  let section: MenuSection<T> | null = null;
  let label = '';
  let separated = false;
  for (const item of items) {
    if (item.type === 'separator' || item.type === 'label') {
      section = null;
      label = item.type === 'label' ? (item.label ?? '') : '';
      separated ||= item.type === 'separator';
      continue;
    }
    if (!section) {
      section = {
        label,
        separated: separated && sections.length > 0,
        entries: [],
      };
      sections.push(section);
      separated = false;
    }
    const entry: MenuEntry<T> = {
      item,
      index: entries.length,
      kind: kindOf(item),
      key: menuItemKey(item),
      set: [],
      ...splitHref(item.href && !item.external ? item.href : ''),
    };
    section.entries.push(entry);
    entries.push(entry);
  }
  for (const group of sections) {
    for (const entry of group.entries) {
      if (entry.kind === 'radio') entry.set = radioSet(entry, group, entries);
    }
  }
  return {
    sections,
    entries,
    lead: entries.some(
      ({ item, kind }) =>
        !!item.icon || kind === 'checkbox' || kind === 'radio',
    ),
  };
}

/**
 * Starting state of the checkbox and radio items of a menu and of its
 * submenus, by key.
 *
 * @param items Entries of the menu.
 */
export function menuState(items: readonly MenuItemData[]): MenuState {
  const state = new Map<string, boolean>();
  for (const item of items) {
    if (item.type === 'checkbox' || item.type === 'radio') {
      state.set(menuItemKey(item), !!item.checked);
    }
    for (const [key, checked] of menuState(item.children ?? [])) {
      state.set(key, checked);
    }
  }
  return state;
}

/**
 * State of a menu after an item is chosen: a checkbox item changes its own
 * state, a radio item is checked in place of the others of its set.
 *
 * @param state State of the menu.
 * @param entry The chosen item.
 */
export function chooseMenuItem(
  state: MenuState,
  entry: MenuEntry<MenuItemData>,
): MenuStateChange {
  if (entry.kind !== 'checkbox' && entry.kind !== 'radio') {
    return { state, checked: null };
  }
  const next = new Map(state);
  const checked = entry.kind === 'radio' || !state.get(entry.key);
  for (const key of entry.set) next.set(key, false);
  next.set(entry.key, checked);
  return { state: next, checked };
}

/**
 * Position of the next item whose label starts with the typed letters,
 * compared without case and accents, or -1. The same letter typed again
 * moves to the next item that starts with it.
 *
 * @param labels Labels of the items that can take the focus, in order.
 * @param typed Letters typed so far.
 * @param current Position of the focused item, or -1.
 */
export function typedItemIndex(
  labels: readonly string[],
  typed: string,
  current: number,
): number {
  const text = normalizeText(typed);
  if (!text) return -1;
  const letters = [...text];
  const repeated = letters.every((letter) => letter === letters[0]);
  const term = repeated ? letters[0] : text;
  const start = repeated || current < 0 ? current + 1 : current;
  for (let step = 0; step < labels.length; step++) {
    const index = (start + step) % labels.length;
    if (normalizeText(labels[index]).startsWith(term)) return index;
  }
  return -1;
}
