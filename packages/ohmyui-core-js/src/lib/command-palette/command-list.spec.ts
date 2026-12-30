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
 * @file command-list.spec.ts
 * @description Unit tests of the list of the command palette: the groups, the
 * recent commands, the search, the open pages, the highlighted command, its
 * moves, the keys and the texts.
 */

import { describe, expect, it } from 'vitest';
import { OHMYUI_TRANSLATIONS } from '../i18n/messages.js';
import {
  commandCountText,
  commandGroups,
  commandKeyAction,
  currentPages,
  highlightedIndex,
  moveHighlight,
  shortcutKeys,
  type CommandListOptions,
  type CommandMove,
} from './command-list.js';
import type { CommandData } from './command-search.js';

const light = { id: 'light', label: 'Light' };
const dark = { id: 'dark', label: 'Dark' };
const theme: CommandData = {
  id: 'theme',
  label: 'Change theme',
  group: 'Settings',
  children: [light, dark],
};
const commands: CommandData[] = [
  { id: 'exams', label: 'Exams', group: 'Pages', shortcut: 'Alt+3' },
  { id: 'export', label: 'Export exams', group: 'Actions', disabled: true },
  { id: 'dashboard', label: 'Dashboard', group: 'Pages' },
  theme,
];

/** Groups of the commands with some options. */
function groups(options: Partial<CommandListOptions<CommandData>> = {}) {
  return commandGroups({
    commands,
    pages: [],
    query: '',
    filter: 'contains',
    recent: [],
    recentLimit: 5,
    recentLabel: 'Recent',
    ...options,
  });
}

/** Commands of the list in order. */
function list(options: Partial<CommandListOptions<CommandData>> = {}) {
  return groups(options).flatMap((group) => group.options);
}

/** Groups as short texts: the name and the labels of the commands. */
function shape(options: Partial<CommandListOptions<CommandData>> = {}) {
  return groups(options).map(
    ({ label, options: rows }) =>
      `${label}: ${rows.map(({ trail, item }) => [...trail, item.label].join(' / ')).join(', ')}`,
  );
}

describe('commandGroups', () => {
  it('should group the commands and number them in the order of the list', () => {
    expect(shape()).toEqual([
      'Pages: Exams, Dashboard',
      'Actions: Export exams',
      'Settings: Change theme',
    ]);
    expect(list().map(({ index }) => index)).toEqual([0, 1, 2, 3]);
    expect(list()[0].keys).toEqual(['Alt', '3']);
  });

  it('should put the recent commands first, on the first page only', () => {
    const recent = ['dark', 'gone', 'exams', 'dark', 'dashboard'];
    expect(shape({ recent, recentLimit: 2 })[0]).toBe(
      'Recent: Change theme / Dark, Exams',
    );
    expect(list({ recent })[0].path).toEqual([theme]);
    expect(shape({ recent, recentLimit: 0 })[0]).toMatch(/^Pages/);
    expect(shape({ recent, query: 'dash' })).toEqual(['Pages: Dashboard']);
    expect(shape({ recent, pages: [theme] })).toEqual([': Light, Dark']);
  });

  it('should find the commands at every level, the best first', () => {
    expect(shape({ query: ' exam ' })).toEqual([
      'Pages: Exams',
      'Actions: Export exams',
    ]);
    expect(shape({ query: 'dark' })).toEqual(['Settings: Change theme / Dark']);
    expect(shape({ query: 'dark', pages: [theme] })).toEqual([': Dark']);
    expect(shape({ query: 'xyz' })).toEqual([]);
    expect(list({ query: 'exam' })[0].parts).toEqual([
      { text: 'Exam', match: true },
      { text: 's', match: false },
    ]);
  });

  it('should leave the filter to the application', () => {
    const options = { query: 'dash', filter: 'none' as const };
    expect(list(options).length).toBe(4);
    expect(list(options)[1].parts[0]).toEqual({ text: 'Dash', match: true });
  });
});

describe('currentPages', () => {
  it('should follow the commands that change and keep the ones that go', () => {
    const contrast = { id: 'contrast', label: 'High contrast' };
    const changed = {
      ...theme,
      children: [...(theme.children ?? []), contrast],
    };
    expect(currentPages([changed], [theme])).toEqual([changed]);
    expect(currentPages([], [theme])).toEqual([theme]);
  });
});

describe('the highlighted command', () => {
  it('should be the first enabled one without a choice', () => {
    expect(highlightedIndex(list(), null)).toBe(0);
    expect(highlightedIndex(list({ commands: [commands[1]] }), null)).toBe(-1);
    expect(highlightedIndex([], null)).toBe(-1);
  });

  it('should stay the same when the list changes', () => {
    const before = list();
    const recent = list({ recent: ['theme'] });
    expect(highlightedIndex(recent, before[1])).toBe(2);
    expect(highlightedIndex(list(), before[1])).toBe(1);
    // It is gone: the command in its place.
    const without = list({ commands: commands.slice(2) });
    expect(highlightedIndex(without, before[1])).toBe(0);
    expect(highlightedIndex(without, before[0])).toBe(0);
    // Two commands with the same key.
    const twins = list({ commands: [{ label: 'Same' }, { label: 'Same' }] });
    expect(highlightedIndex(twins, twins[1])).toBe(1);
  });

  it('should move between the enabled commands', () => {
    const options = list();
    const from = (index: number, move: CommandMove) =>
      moveHighlight(options, index, move);
    expect(from(0, 'down')).toBe(1);
    // The third command is disabled.
    expect(from(1, 'down')).toBe(3);
    expect(from(3, 'down')).toBe(0);
    expect(from(0, 'up')).toBe(3);
    expect(from(0, 'pageDown')).toBe(3);
    expect(from(3, 'pageDown')).toBe(3);
    expect(from(3, 'pageUp')).toBe(0);
    expect(moveHighlight([], -1, 'down')).toBe(-1);
  });
});

describe('commandKeyAction', () => {
  const field = document.createElement('input');
  const action = (
    key: string,
    { value = '', inField = true, hasPage = false, isComposing = false } = {},
  ) => {
    field.value = value;
    const event = new KeyboardEvent('keydown', { key, isComposing });
    return commandKeyAction(event, inField ? field : null, hasPage);
  };

  it('should move, choose and go back', () => {
    expect(action('ArrowDown')).toBe('down');
    expect(action('PageUp')).toBe('pageUp');
    expect(action('Enter')).toBe('choose');
    expect(action('Escape')).toBe('back');
    expect(action('a')).toBeNull();
  });

  it('should go back with Backspace only from an empty field of a page', () => {
    expect(action('Backspace', { hasPage: true })).toBe('back');
    expect(action('Backspace', { hasPage: true, value: 'a' })).toBeNull();
    expect(action('Backspace')).toBeNull();
  });

  it('should leave the keys to the buttons and to the composition', () => {
    expect(action('Enter', { inField: false })).toBeNull();
    expect(action('Escape', { inField: false })).toBe('back');
    expect(action('ArrowDown', { isComposing: true })).toBeNull();
    expect(action('Escape', { isComposing: true })).toBeNull();
  });
});

describe('the texts of the palette', () => {
  it('should count the commands', () => {
    const { commandPalette: texts } = OHMYUI_TRANSLATIONS.en;
    expect(commandCountText(3, 'a', texts)).toBe('3 results');
    expect(commandCountText(1, 'a', texts)).toBe('1 result');
    expect(commandCountText(0, ' a ', texts)).toBe('No results for “a”');
    expect(commandCountText(0, '', texts)).toBe('No commands');
  });

  it('should split the keys of a shortcut', () => {
    expect(shortcutKeys('Ctrl+Shift+P')).toEqual(['Ctrl', 'Shift', 'P']);
    expect(shortcutKeys('Ctrl++')).toEqual(['Ctrl', '+']);
    expect(shortcutKeys(undefined)).toEqual([]);
  });
});
