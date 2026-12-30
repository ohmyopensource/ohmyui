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
 * @file listbox.ts
 * @description Helpers of the lists of options, shared by Select, Combobox,
 * TagInput and the menus: the comparison of texts without case and accents,
 * the filter of the options, the part of a label that matches the typed text
 * and the moves between enabled options. The component packages do not
 * export them.
 */

/** Value of an option in a list. */
export type ListboxValue = string | number;

/** Entry of a list that can be out of use. */
export interface ListboxEntry {
  /** Whether the entry cannot be chosen. */
  disabled?: boolean;
}

/** Option in a list that opens below a text field. */
export interface ListboxItem extends ListboxEntry {
  /** Text of the option. */
  label: string;
  /** Value of the option. */
  value: ListboxValue;
  /** Second line of the option, in a smaller and lighter text. */
  description?: string;
  /** Name of the group of the option. */
  group?: string;
}

/**
 * How the typed text filters the options: options that contain it, options
 * that start with it, or no filter, when the options come already filtered,
 * for example from a server.
 */
export type ListboxFilter = 'contains' | 'startsWith' | 'none';

/** Part of a label, and whether it matches the typed text. */
export interface ListboxTextPart {
  text: string;
  match: boolean;
}

/**
 * Text in lower case and without accents, to compare labels.
 *
 * @param text The text.
 */
export function normalizeText(text: string): string {
  return text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLocaleLowerCase();
}

/**
 * Start and end of the typed text in a label, compared without case and
 * accents, in the characters of the label; null when the label does not
 * match.
 *
 * @param label Text of the option.
 * @param query Typed text.
 * @param filter How the typed text matches.
 */
export function matchRange(
  label: string,
  query: string,
  filter: ListboxFilter,
): [number, number] | null {
  const term = normalizeText(query.trim());
  if (!term) return null;
  // Normalize character by character, so that each normalized character
  // points back to its character in the label even when the length changes.
  const chars = [...label];
  const parts = chars.map(normalizeText);
  const origin: number[] = [];
  parts.forEach((part, index) => {
    for (let i = 0; i < part.length; i++) origin.push(index);
  });
  const normalized = parts.join('');
  let start = normalized.indexOf(term);
  if (filter === 'startsWith' && start > 0) start = -1;
  if (start < 0) return null;
  let last = origin[start + term.length - 1];
  // Accents written as separate characters belong to the matched letter.
  while (last + 1 < chars.length && parts[last + 1] === '') last++;
  const offset = (index: number) => chars.slice(0, index).join('').length;
  return [offset(origin[start]), offset(last + 1)];
}

/**
 * Parts of a label around the typed text, to show the match.
 *
 * @param label Text of the option.
 * @param query Typed text.
 * @param filter How the typed text matches.
 */
export function splitMatch(
  label: string,
  query: string,
  filter: ListboxFilter,
): ListboxTextPart[] {
  const range = filter === 'none' ? null : matchRange(label, query, filter);
  if (!range) return [{ text: label, match: false }];
  const [start, end] = range;
  return [
    { text: label.slice(0, start), match: false },
    { text: label.slice(start, end), match: true },
    { text: label.slice(end), match: false },
  ].filter((part) => part.text !== '');
}

/**
 * Options that match the typed text. An empty text keeps all options.
 *
 * @param items The options.
 * @param query Typed text.
 * @param filter How the typed text filters the options.
 */
export function filterItems<T extends ListboxItem>(
  items: readonly T[],
  query: string,
  filter: ListboxFilter,
): T[] {
  if (filter === 'none' || !query.trim()) return [...items];
  return items.filter((item) => matchRange(item.label, query, filter));
}

/**
 * Options in groups, in the order of their first option. Options without a
 * group form a group without label. The options keep their order, so that
 * the index of an option in the list is the same as in `items` once the
 * groups are read one after the other.
 *
 * @param items The options.
 */
export function groupItems<T extends ListboxItem>(
  items: readonly T[],
): { label: string; items: { item: T; index: number }[] }[] {
  const groups: { label: string; items: { item: T; index: number }[] }[] = [];
  items.forEach((item) => {
    const label = item.group ?? '';
    let group = groups.find((entry) => entry.label === label);
    if (!group) {
      group = { label, items: [] };
      groups.push(group);
    }
    group.items.push({ item, index: 0 });
  });
  let index = 0;
  for (const entry of groups.flatMap((group) => group.items)) {
    entry.index = index++;
  }
  return groups;
}

/**
 * Options in the order the list shows them: the groups one after the
 * other.
 *
 * @param items The options.
 */
export function orderItems<T extends ListboxItem>(items: readonly T[]): T[] {
  return groupItems(items).flatMap((group) =>
    group.items.map((entry) => entry.item),
  );
}

/**
 * Index of the first enabled option, or -1.
 *
 * @param items The options.
 */
export function firstEnabled(items: readonly ListboxEntry[]): number {
  return items.findIndex((item) => !item.disabled);
}

/**
 * Index of the last enabled option, or -1.
 *
 * @param items The options.
 */
export function lastEnabled(items: readonly ListboxEntry[]): number {
  for (let i = items.length - 1; i >= 0; i--) {
    if (!items[i].disabled) return i;
  }
  return -1;
}

/**
 * Index of the enabled option whose label is a text, compared without case
 * and accents, or -1.
 *
 * @param items The options.
 * @param text Typed text.
 */
export function labelIndex(
  items: readonly ListboxItem[],
  text: string,
): number {
  const term = normalizeText(text.trim());
  return items.findIndex(
    (item) => !item.disabled && normalizeText(item.label) === term,
  );
}

/**
 * Index of the next or the previous enabled option, without wrapping. From
 * no option (-1), the next option is the first and the previous is the
 * last. The index stays the same at the ends of the list.
 *
 * @param items The options.
 * @param index Index of the highlighted option, or -1.
 * @param step 1 for the next option, -1 for the previous one.
 */
export function stepEnabled(
  items: readonly ListboxEntry[],
  index: number,
  step: 1 | -1,
): number {
  if (index < 0) return step > 0 ? firstEnabled(items) : lastEnabled(items);
  for (let i = index + step; i >= 0 && i < items.length; i += step) {
    if (!items[i].disabled) return i;
  }
  return index;
}
