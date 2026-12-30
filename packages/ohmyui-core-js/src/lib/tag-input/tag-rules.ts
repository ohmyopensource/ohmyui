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
 * @file tag-rules.ts
 * @description Rules of a field with tags: the check of a new tag against the
 * suggestions, the limit and the tags already there, the split of a pasted
 * list and the suggestions that match the typed text.
 */

import {
  filterItems,
  normalizeText,
  type ListboxItem,
} from '../listbox/listbox.js';

/** Rules that a new tag follows. */
export interface TagRules {
  /** Suggested tags, or null for a field without suggestions. */
  suggestions: readonly string[] | null;
  /** Whether any text can be a tag, or only the suggestions. */
  allowCustom: boolean;
  /** Whether the same tag can be added twice, compared without case. */
  allowDuplicates: boolean;
  /** Maximum number of tags; 0 for none. */
  maxTags: number;
}

/**
 * Reason why a tag is not added: the text is empty, it is not a suggestion,
 * the tags reached the limit, or the tag is already there.
 */
export type TagRefusal = 'empty' | 'unknown' | 'limit' | 'duplicate';

/** Tag of a typed text, and the reason why it is not added, or null. */
export interface TagCheck {
  tag: string;
  refusal: TagRefusal | null;
}

/** Characters that always separate the tags of a pasted text. */
const LINE_BREAKS = ['\n', '\r', '\t'];

/** Text escaped for a regular expression. */
function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Tag of a typed text: the text without the spaces around it, with the case
 * of the suggestion that it matches.
 *
 * @param text Typed text.
 * @param tags Tags already added.
 * @param rules Rules of the field.
 */
export function checkTag(
  text: string,
  tags: readonly string[],
  rules: TagRules,
): TagCheck {
  const trimmed = text.trim();
  const term = normalizeText(trimmed);
  const suggestion = rules.suggestions?.find(
    (item) => normalizeText(item) === term,
  );
  const tag = suggestion ?? trimmed;
  let refusal: TagRefusal | null = null;
  if (!trimmed) refusal = 'empty';
  else if (suggestion === undefined && !rules.allowCustom) refusal = 'unknown';
  else if (rules.maxTags > 0 && tags.length >= rules.maxTags) refusal = 'limit';
  else if (
    !rules.allowDuplicates &&
    tags.some((item) => normalizeText(item) === term)
  ) {
    refusal = 'duplicate';
  }
  return { tag, refusal };
}

/**
 * Parts of a list in a text, split at the separators, the new lines and the
 * tabs; null when the text has none of them.
 *
 * @param text Text, as a pasted one.
 * @param separators Separators of the field.
 */
export function splitTags(
  text: string,
  separators: readonly string[],
): string[] | null {
  const pattern = [...LINE_BREAKS, ...separators]
    .filter((item) => item.length > 0)
    .map(escapeRegExp)
    .join('|');
  const parts = text.split(new RegExp(pattern));
  return parts.length > 1 ? parts : null;
}

/**
 * Suggestions that match the typed text and are not tags yet, as options of a
 * list.
 *
 * @param suggestions Suggested tags, or null for none.
 * @param tags Tags already added.
 * @param text Typed text; an empty one keeps all the suggestions.
 */
export function suggestTags(
  suggestions: readonly string[] | null,
  tags: readonly string[],
  text: string,
): ListboxItem[] {
  const taken = new Set(tags.map(normalizeText));
  const items = (suggestions ?? [])
    .filter((item) => !taken.has(normalizeText(item)))
    .map((item) => ({ label: item, value: item }));
  return filterItems(items, text, 'contains');
}
