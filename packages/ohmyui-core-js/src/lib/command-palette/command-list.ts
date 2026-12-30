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
 * @file command-list.ts
 * @description List of the CommandPalette components: the commands of the open
 * page in groups, with the recent ones first or the ones that match the typed
 * text, the highlighted command, which stays the same when the list changes,
 * the keys that move it, choose it and go back, and the text with the number of
 * commands.
 */

import type { OhmyuiMessages } from '../i18n/messages.js';
import { interpolate } from '../i18n/texts.js';
import type { ListboxTextPart } from '../listbox/listbox.js';
import {
  commandChildren,
  commandKey,
  commandScore,
  flattenCommands,
  highlightLabel,
  type CommandData,
  type CommandEntry,
} from './command-search.js';

/**
 * How the typed text filters the commands: the palette finds and orders them,
 * or the application gives them already filtered, for example from a server.
 */
export type CommandFilter = 'contains' | 'none';

/** A command as the list shows it. */
export interface CommandOption<T extends CommandData> {
  /** Position of the command in the list. */
  index: number;
  /** Key that finds the command again when the list changes. */
  key: string;
  /** The command. */
  item: T;
  /** Commands with children that lead to it, from the first page. */
  path: T[];
  /** Labels of the commands between the page and the command. */
  trail: string[];
  /** The label, split around the typed text. */
  parts: ListboxTextPart[];
  /** Keys of the shortcut. */
  keys: string[];
}

/** A group of commands as the list shows it. */
export interface CommandGroup<T extends CommandData> {
  /** Name of the group, or an empty text. */
  label: string;
  options: CommandOption<T>[];
}

/** What decides the commands of the list. */
export interface CommandListOptions<T extends CommandData> {
  /** Commands of the first page. */
  commands: readonly T[];
  /** Commands whose pages are open, from the first one. */
  pages: readonly T[];
  /** The typed text. */
  query: string;
  /** How the typed text filters the commands. */
  filter: CommandFilter;
  /** Keys of the recent commands, the most recent first. */
  recent: readonly string[];
  /** Most recent commands shown. */
  recentLimit: number;
  /** Name of the group of the recent commands. */
  recentLabel: string;
}

/** Highlighted command: its position in the list and its key. */
export type CommandHighlight = Pick<
  CommandOption<CommandData>,
  'index' | 'key'
>;

/** Move of the highlight. */
export type CommandMove = 'down' | 'up' | 'pageDown' | 'pageUp';

/** A command with its group. */
interface CommandRow<T extends CommandData> extends CommandEntry<T> {
  group: string;
  recent: boolean;
}

/** Commands that each move goes by, negative upwards. */
const STEPS: Record<CommandMove, number> = {
  down: 1,
  up: -1,
  pageDown: 5,
  pageUp: -5,
};

/** What the keys do in the field. */
const FIELD_KEYS: Partial<Record<string, CommandMove | 'choose'>> = {
  ArrowDown: 'down',
  ArrowUp: 'up',
  PageDown: 'pageDown',
  PageUp: 'pageUp',
  Enter: 'choose',
};

/**
 * Keys of a shortcut text such as `Ctrl+Shift+P`; a final `+` is the plus key.
 *
 * @param shortcut The text of the shortcut.
 */
export function shortcutKeys(shortcut: string | undefined): string[] {
  return (shortcut ?? '')
    .split(/\+(?!$)/)
    .map((key) => key.trim())
    .filter(Boolean);
}

/**
 * Commands whose pages are open, as they are in the commands of now: the
 * application can change a command while its page is open. A command that is no
 * longer there stays as it was.
 *
 * @param commands Commands of the first page.
 * @param pages Commands whose pages are open, from the first one.
 */
export function currentPages<T extends CommandData>(
  commands: readonly T[],
  pages: readonly T[],
): T[] {
  let level = commands;
  return pages.map((page) => {
    const key = commandKey(page);
    const found = level.find(
      (item) => item.children && commandKey(item) === key,
    );
    level = commandChildren(found ?? page);
    return found ?? page;
  });
}

/** Commands that match the typed text, the best first. */
function foundRows<T extends CommandData>(
  items: readonly T[],
  pages: readonly T[],
  query: string,
): CommandRow<T>[] {
  return flattenCommands(items, pages)
    .map(({ item, path }) => {
      const between = path.slice(pages.length);
      const trail = between.map(({ label }) => label);
      const parent = between.find(({ group }) => group);
      const group = item.group ?? parent?.group ?? '';
      const score = commandScore(item, trail, query);
      return { row: { item, path, group, recent: false }, score };
    })
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .map(({ row }) => row);
}

/** Recent commands, at any level, without the ones that are gone. */
function recentRows<T extends CommandData>({
  commands,
  recent,
  recentLimit,
  recentLabel,
}: CommandListOptions<T>): CommandRow<T>[] {
  if (recent.length === 0) return [];
  const entries = flattenCommands(commands);
  return Array.from(new Set(recent))
    .flatMap((key) => {
      const entry = entries.find(({ item }) => commandKey(item) === key);
      return entry ? [{ ...entry, group: recentLabel, recent: true }] : [];
    })
    .slice(0, Math.max(recentLimit, 0));
}

/**
 * Groups of commands that the list shows: the ones that match the typed text,
 * at every level under the open page and the best first, or without a text the
 * recent commands, on the first page, and the ones of the page. The groups
 * follow the order of their first command, and the commands are numbered in the
 * order of the list.
 *
 * @param options What decides the commands of the list.
 */
export function commandGroups<T extends CommandData>(
  options: CommandListOptions<T>,
): CommandGroup<T>[] {
  const { commands, pages, filter } = options;
  const query = options.query.trim();
  const page = pages.at(-1);
  const items = page ? commandChildren(page) : commands;
  let rows: CommandRow<T>[];
  if (query && filter === 'contains') {
    rows = foundRows(items, pages, query);
  } else {
    rows = items.map((item) => ({
      item,
      path: pages,
      group: item.group ?? '',
      recent: false,
    }));
    if (!query && !page) rows.unshift(...recentRows(options));
  }

  // The recent commands form a group of their own, also when a group of
  // commands has the same name.
  const groups = new Map<string, CommandRow<T>[]>();
  for (const row of rows) {
    const id = `${row.recent}-${row.group}`;
    const group = groups.get(id);
    if (group) group.push(row);
    else groups.set(id, [row]);
  }
  let index = 0;
  return Array.from(groups.values(), (group) => ({
    label: group[0].group,
    options: group.map(({ item, path, recent }) => ({
      index: index++,
      key: [recent ? 'recent' : '', ...[...path, item].map(commandKey)].join(
        '/',
      ),
      item,
      path: [...path],
      trail: path.slice(pages.length).map(({ label }) => label),
      parts: highlightLabel(item.label, query),
      keys: shortcutKeys(item.shortcut),
    })),
  }));
}

/**
 * Position of the highlighted command. It follows its command when the list
 * changes, and goes to the first enabled one without a command to follow; -1
 * without enabled commands.
 *
 * @param options Commands in the order of the list.
 * @param highlight The command that was highlighted, or null for the first.
 */
export function highlightedIndex(
  options: readonly CommandOption<CommandData>[],
  highlight: CommandHighlight | null,
): number {
  if (highlight) {
    const { index, key } = highlight;
    // Commands without an id can share a key: the position comes first.
    const moved =
      options[index]?.key === key
        ? index
        : options.findIndex((option) => option.key === key);
    const option = options[moved === -1 ? index : moved];
    if (option && !option.item.disabled) return option.index;
  }
  return options.findIndex(({ item }) => !item.disabled);
}

/**
 * Position of the command that a move highlights, among the enabled ones. Up
 * and down go around the ends of the list, the larger moves stop there.
 *
 * @param options Commands in the order of the list.
 * @param index Position of the highlighted command, or -1.
 * @param move The move.
 */
export function moveHighlight(
  options: readonly CommandOption<CommandData>[],
  index: number,
  move: CommandMove,
): number {
  const enabled = options
    .filter(({ item }) => !item.disabled)
    .map((option) => option.index);
  const last = enabled.length - 1;
  if (last < 0) return -1;
  const step = STEPS[move];
  const at = enabled.indexOf(index);
  if (at === -1) return enabled[step > 0 ? 0 : last];
  const next = at + step;
  if (Math.abs(step) === 1) {
    return enabled[(next + enabled.length) % enabled.length];
  }
  return enabled[Math.min(Math.max(next, 0), last)];
}

/**
 * What a key does in the palette: Escape goes back a page or closes, and in the
 * field the arrows, Page Up and Page Down move, Enter chooses and Backspace,
 * when it is empty, goes back. The keys of a writing system that composes
 * characters do nothing.
 *
 * @param event Key event.
 * @param field The field with the focus, or null when it is elsewhere.
 * @param hasPage Whether a page is open over the first one.
 */
export function commandKeyAction(
  event: KeyboardEvent,
  field: HTMLInputElement | null,
  hasPage: boolean,
): CommandMove | 'choose' | 'back' | null {
  // Safari ends the composition before the key: its code is 229.
  if (event.isComposing || event.keyCode === 229) return null;
  if (event.key === 'Escape') return 'back';
  if (!field) return null;
  if (event.key === 'Backspace') return hasPage && !field.value ? 'back' : null;
  return FIELD_KEYS[event.key] ?? null;
}

/**
 * Text of the list without commands.
 *
 * @param query The typed text.
 * @param texts Texts of the current language.
 */
export function noCommandsText(
  query: string,
  texts: OhmyuiMessages['commandPalette'],
): string {
  const text = query.trim();
  return text ? interpolate(texts.noResults, { query: text }) : texts.empty;
}

/**
 * Text that says how many commands the list shows, for screen readers.
 *
 * @param count Number of commands.
 * @param query The typed text.
 * @param texts Texts of the current language.
 */
export function commandCountText(
  count: number,
  query: string,
  texts: OhmyuiMessages['commandPalette'],
): string {
  if (count === 0) return noCommandsText(query, texts);
  if (count === 1) return texts.resultsOne;
  return interpolate(texts.results, { count });
}
