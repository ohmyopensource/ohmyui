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
 * @file command-search.ts
 * @description Search of the CommandPalette components: the key of a command,
 * the commands under a page with the commands that lead to them, the score of a
 * command for the typed text and the part of its label to show in bold.
 */

import {
  matchRange,
  normalizeText,
  type ListboxTextPart,
} from '../listbox/listbox.js';

/** Fields of a command that the search and the list read. */
export interface CommandData {
  /** Key of the command; the label without it. */
  id?: string;
  /** Text of the command. */
  label: string;
  /** Second line of the command. */
  description?: string;
  /** Name of the group of the command. */
  group?: string;
  /** More words that find the command. */
  keywords?: readonly string[];
  /** Keyboard shortcut shown at the end, such as `Ctrl+Shift+P`. */
  shortcut?: string;
  /** Whether the command cannot be chosen. */
  disabled?: boolean;
  /** Commands of the page that the command opens. */
  children?: readonly CommandData[];
}

/** A command with the commands that lead to it. */
export interface CommandEntry<T extends CommandData> {
  item: T;
  /** Commands with children that lead to the command, from the first page. */
  path: readonly T[];
}

/** Points lost for each level below the page, so that its own commands win. */
const DEPTH_COST = 5;

/**
 * Key of a command: its `id`, or else its label.
 *
 * @param item The command.
 */
export function commandKey(item: CommandData): string {
  return item.id ?? item.label;
}

/**
 * Commands of the page that a command opens.
 *
 * @param item The command.
 */
export function commandChildren<T extends CommandData>(item: T): readonly T[] {
  return (item.children ?? []) as readonly T[];
}

/**
 * Commands under some commands, at every level, each after the command that
 * leads to it.
 *
 * @param items The commands.
 * @param path Commands that lead to them.
 */
export function flattenCommands<T extends CommandData>(
  items: readonly T[],
  path: readonly T[] = [],
): CommandEntry<T>[] {
  return items.flatMap((item) => [
    { item, path },
    ...flattenCommands(commandChildren(item), [...path, item]),
  ]);
}

/**
 * Score of a command for the typed text, higher for a better match, or 0 when
 * it does not match: the whole label, the start of the label, the start of a
 * word, the label that contains the text, a keyword, every word in the label,
 * then every word in the label or at the start of a word of the keywords, the
 * description or the commands that lead to it. Each level below the page costs
 * some points.
 *
 * @param item The command.
 * @param trail Labels of the commands between the page and the command.
 * @param query The typed text.
 */
export function commandScore(
  item: CommandData,
  trail: readonly string[],
  query: string,
): number {
  const text = normalizeText(query.trim());
  if (!text) return 1;
  const label = normalizeText(item.label);
  const keywords = (item.keywords ?? []).map(normalizeText);
  const words = text.split(/\s+/);
  let score = 0;
  if (label === text) score = 100;
  else if (label.startsWith(text)) score = 90;
  else if (` ${spaced(label)}`.includes(` ${spaced(text)}`)) score = 80;
  else if (label.includes(text)) score = 70;
  else if (keywords.some((keyword) => keyword.startsWith(text))) score = 60;
  else if (words.every((word) => label.includes(word))) score = 50;
  else {
    // Outside the label, the words count only at the start of a word.
    const context = ` ${spaced(
      [
        label,
        ...keywords,
        normalizeText(item.description ?? ''),
        ...trail.map(normalizeText),
      ].join(' '),
    )}`;
    const found = (word: string) =>
      label.includes(word) || context.includes(` ${spaced(word)}`);
    if (words.every(found)) score = 30;
  }
  return score > 0 ? score - trail.length * DEPTH_COST : 0;
}

/**
 * Parts of a label around the typed text, or else around its first word found
 * in the label, to show the match in bold.
 *
 * @param label The label.
 * @param query The typed text.
 */
export function highlightLabel(
  label: string,
  query: string,
): ListboxTextPart[] {
  const words = query.trim().split(/\s+/).filter(Boolean);
  let range = matchRange(label, query, 'contains');
  for (const word of words) {
    if (range) break;
    range = matchRange(label, word, 'contains');
  }
  if (!range) return [{ text: label, match: false }];
  const [start, end] = range;
  return [
    { text: label.slice(0, start), match: false },
    { text: label.slice(start, end), match: true },
    { text: label.slice(end), match: false },
  ].filter((part) => part.text !== '');
}

/** A normalized text with every run of other characters as one space. */
function spaced(text: string): string {
  return text.replace(/[^\p{L}\p{N}]+/gu, ' ');
}
