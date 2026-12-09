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
 * @description Search of CommandPaletteComponent: the key of a command, the
 * commands under a page with the commands that lead to them, the score of
 * a command for the typed text and the part of its label to show in bold.
 * They are not part of the public API.
 */

import type { CommandPaletteItem } from './command-palette';
import {
  matchRange,
  normalizeText,
  type ListboxTextPart,
} from '@ohmyopensource/ohmyui-core-js';

/** A command with the commands that lead to it. */
export interface CommandEntry {
  item: CommandPaletteItem;
  /** Commands with children that lead to the command, from the root. */
  path: CommandPaletteItem[];
}

/** Points lost for each level below the page, so that its own commands win. */
const DEPTH_COST = 5;

/**
 * Key of a command: its `id`, or else its label.
 *
 * @param item The command.
 */
export function commandKey(item: CommandPaletteItem): string {
  return item.id ?? item.label;
}

/**
 * Commands under some commands, at every level, each after the command
 * that leads to it.
 *
 * @param items The commands.
 * @param path Commands that lead to them.
 */
export function flattenCommands(
  items: readonly CommandPaletteItem[],
  path: CommandPaletteItem[] = [],
): CommandEntry[] {
  const entries: CommandEntry[] = [];
  for (const item of items) {
    entries.push({ item, path });
    if (item.children?.length) {
      entries.push(...flattenCommands(item.children, [...path, item]));
    }
  }
  return entries;
}

/**
 * First command with a key at any level, or null.
 *
 * @param items The commands.
 * @param key The key.
 */
export function findCommand(
  items: readonly CommandPaletteItem[],
  key: string,
): CommandEntry | null {
  return (
    flattenCommands(items).find((entry) => commandKey(entry.item) === key) ??
    null
  );
}

/**
 * Score of a command for the typed text, higher for a better match, or 0
 * when it does not match: the whole label, the start of the label, the
 * start of a word, the label that contains the text, a keyword, every word
 * in the label, then every word in the label or at the start of a word of
 * the keywords, the description or the commands that lead to it. Each level
 * below the page costs some points.
 *
 * @param item The command.
 * @param trail Labels of the commands between the page and the command.
 * @param query The typed text.
 */
export function commandScore(
  item: CommandPaletteItem,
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
 * Parts of a label around the typed text, or else around its first word
 * found in the label, to show the match in bold.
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
