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
 * @file menu-items.spec.ts
 * @description Unit tests of the items of a menu: the groups with their
 * labels and separators, the way each item acts, the sets of radio items, the
 * state of the checkbox and radio items and the search by typed letters.
 */

import { describe, expect, it } from 'vitest';
import {
  chooseMenuItem,
  menuContent,
  menuItemKey,
  menuState,
  typedItemIndex,
  type MenuItemData,
} from './menu-items.js';

const items: MenuItemData[] = [
  { id: 'edit', label: 'Edit' },
  { id: 'share', label: 'Share', children: [{ id: 'mail', label: 'Mail' }] },
  { type: 'separator' },
  { type: 'label', label: 'View' },
  { type: 'checkbox', id: 'grid', label: 'Grid', checked: true },
  { type: 'label', label: 'Density' },
  { type: 'radio', id: 'compact', label: 'Compact' },
  { type: 'radio', id: 'cozy', label: 'Cozy', checked: true },
  { type: 'separator' },
  { id: 'settings', label: 'Settings', href: '/settings?tab=1#top' },
  { id: 'help', label: 'Help', href: 'https://example.org', external: true },
];

describe('menuContent', () => {
  it('should split the entries into groups', () => {
    const { sections, entries } = menuContent(items);
    expect(
      sections.map(({ label, separated, entries: group }) => ({
        label,
        separated,
        ids: group.map(({ item }) => item.id),
      })),
    ).toEqual([
      { label: '', separated: false, ids: ['edit', 'share'] },
      { label: 'View', separated: true, ids: ['grid'] },
      { label: 'Density', separated: false, ids: ['compact', 'cozy'] },
      { label: '', separated: true, ids: ['settings', 'help'] },
    ]);
    expect(entries.map(({ index }) => index)).toEqual([0, 1, 2, 3, 4, 5, 6]);
  });

  it('should tell how each item acts', () => {
    expect(menuContent(items).entries.map(({ kind }) => kind)).toEqual([
      'action',
      'submenu',
      'checkbox',
      'radio',
      'radio',
      'link',
      'external',
    ]);
  });

  it('should split the destination of the router links only', () => {
    const { entries } = menuContent(items);
    expect(entries[5]).toMatchObject({
      path: '/settings',
      queryParams: { tab: '1' },
      fragment: 'top',
    });
    expect(entries[6].path).toBe('');
  });

  it('should leave out the empty groups and the separators around them', () => {
    const { sections } = menuContent([
      { type: 'separator' },
      { type: 'label', label: 'Empty' },
      { type: 'separator' },
      { label: 'One' },
      { type: 'separator' },
      { type: 'label', label: 'Empty' },
      { type: 'label', label: 'Last' },
      { label: 'Two' },
      { type: 'separator' },
    ]);
    expect(sections.map(({ label, separated }) => [label, separated])).toEqual([
      ['', false],
      ['Last', true],
    ]);
  });

  it('should group the radio items by name, or else by section', () => {
    const { entries } = menuContent(items);
    expect(entries[3].set).toEqual(['compact', 'cozy']);
    const named = menuContent([
      { type: 'radio', id: 'a1', group: 'a' },
      { type: 'radio', id: 'b1', group: 'b' },
      { type: 'separator' },
      { type: 'radio', id: 'a2', group: 'a' },
      { type: 'radio', id: 'c1' },
    ]);
    expect(named.entries.map(({ set }) => set)).toEqual([
      ['a1', 'a2'],
      ['b1'],
      ['a1', 'a2'],
      ['c1'],
    ]);
  });

  it('should make room for an icon or a check mark only when needed', () => {
    expect(menuContent([{ label: 'Edit' }]).lead).toBe(false);
    expect(menuContent([{ label: 'Edit', icon: 'pencil' }]).lead).toBe(true);
    expect(menuContent([{ type: 'checkbox', label: 'Grid' }]).lead).toBe(true);
  });
});

describe('menuItemKey', () => {
  it('should be the id, or else the label', () => {
    expect(menuItemKey({ id: 'edit', label: 'Edit' })).toBe('edit');
    expect(menuItemKey({ label: 'Edit' })).toBe('Edit');
  });
});

describe('menuState', () => {
  it('should hold the checkbox and radio items, submenus included', () => {
    const state = menuState([
      ...items,
      {
        label: 'More',
        children: [{ type: 'checkbox', id: 'rulers', checked: true }],
      },
    ]);
    expect([...state]).toEqual([
      ['grid', true],
      ['compact', false],
      ['cozy', true],
      ['rulers', true],
    ]);
  });
});

describe('chooseMenuItem', () => {
  const { entries } = menuContent(items);
  const state = menuState(items);

  it('should change the state of a checkbox item', () => {
    const off = chooseMenuItem(state, entries[2]);
    expect(off.checked).toBe(false);
    expect(off.state.get('grid')).toBe(false);
    expect(chooseMenuItem(off.state, entries[2]).checked).toBe(true);
    expect(state.get('grid')).toBe(true);
  });

  it('should check a radio item in place of the others of its set', () => {
    const { state: next, checked } = chooseMenuItem(state, entries[3]);
    expect(checked).toBe(true);
    expect(next.get('compact')).toBe(true);
    expect(next.get('cozy')).toBe(false);
    expect(chooseMenuItem(next, entries[3]).checked).toBe(true);
  });

  it('should leave the state as it is for the other items', () => {
    expect(chooseMenuItem(state, entries[0])).toEqual({ state, checked: null });
  });
});

describe('typedItemIndex', () => {
  const labels = ['Edit', 'Duplicate', 'Élan', 'Compact', 'Cozy', 'Delete'];

  it('should find the next item that starts with the letters', () => {
    expect(typedItemIndex(labels, 'co', 0)).toBe(3);
    expect(typedItemIndex(labels, 'coz', 3)).toBe(4);
    expect(typedItemIndex(labels, 'COM', -1)).toBe(3);
  });

  it('should move on when the same letter is typed again', () => {
    expect(typedItemIndex(labels, 'd', 0)).toBe(1);
    expect(typedItemIndex(labels, 'dd', 1)).toBe(5);
    expect(typedItemIndex(labels, 'ddd', 5)).toBe(1);
  });

  it('should compare without accents', () => {
    expect(typedItemIndex(labels, 'e', 0)).toBe(2);
    expect(typedItemIndex(labels, 'él', 0)).toBe(2);
  });

  it('should find nothing without letters or a match', () => {
    expect(typedItemIndex(labels, '', 0)).toBe(-1);
    expect(typedItemIndex(labels, 'x', 0)).toBe(-1);
    expect(typedItemIndex([], 'a', -1)).toBe(-1);
  });
});
