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
 * @file reaction-list.ts
 * @description Emoji reactions to a message or a post: the ones shown, their
 * counts, the item of their toolbar reached with Tab and the moves with the
 * keys.
 */

import { wrapIndex } from '../carousel/wrap-index.js';

/** A reaction with an emoji. */
export interface Reaction {
  /** The emoji. */
  emoji: string;
  /** Number of people who reacted with it; under 1 it is not shown. */
  count: number;
  /** Whether the current user reacted with it. */
  reacted?: boolean;
  /** Who reacted, shown in a tooltip: "Luca, Anna and you". */
  label?: string;
}

/** A reaction added or removed by the current user. */
export interface ReactionToggle {
  /** The emoji. */
  emoji: string;
  /** Whether the current user now reacts with it. */
  reacted: boolean;
}

/** Item of the toolbar of the reactions that had the focus last. */
export interface ActiveReaction {
  /** Position of the item, from 0. */
  index: number;
  /** Its emoji, or null for the button that adds a reaction. */
  emoji: string | null;
}

/** Emoji offered by the button that adds a reaction, by default. */
export const REACTION_OPTIONS: readonly string[] = [
  '👍',
  '❤️',
  '😂',
  '😮',
  '😢',
  '🙏',
];

/** Cached formatters of the counts, by language. */
const countFormatters = new Map<string, Intl.NumberFormat>();

/**
 * Reactions to show: those with an emoji and a count of at least 1.
 *
 * @param reactions The reactions.
 */
export function shownReactions(reactions: readonly Reaction[]): Reaction[] {
  return reactions.filter(({ emoji, count }) => !!emoji && count >= 1);
}

/**
 * Whether the current user reacted with an emoji.
 *
 * @param reactions The reactions shown.
 * @param emoji The emoji.
 */
export function hasReacted(
  reactions: readonly Reaction[],
  emoji: string,
): boolean {
  return reactions.some((item) => item.emoji === emoji && !!item.reacted);
}

/**
 * Count of a reaction in a language, short when it is large: "1.2K".
 *
 * @param count The count.
 * @param locale The language.
 */
export function reactionCount(count: number, locale: string): string {
  let formatter = countFormatters.get(locale);
  if (!formatter) {
    formatter = new Intl.NumberFormat(locale, {
      notation: 'compact',
      maximumFractionDigits: 1,
    });
    countFormatters.set(locale, formatter);
  }
  return formatter.format(Math.floor(count));
}

/**
 * Position of the item of the toolbar reached with Tab: the one that had the
 * focus last, wherever it is now, or the one in its place when it is gone.
 *
 * @param active Item that had the focus last.
 * @param reactions The reactions shown.
 * @param canAdd Whether the button that adds a reaction follows them.
 */
export function activeReactionIndex(
  active: ActiveReaction,
  reactions: readonly Reaction[],
  canAdd: boolean,
): number {
  const { emoji, index } = active;
  if (emoji === null && canAdd) return reactions.length;
  const found = reactions.findIndex((reaction) => reaction.emoji === emoji);
  if (found !== -1) return found;
  return wrapIndex(index, reactions.length + (canAdd ? 1 : 0), false);
}

/**
 * Position that a key moves to in a row of emoji, from the last one to the
 * first and back, or null when the key does nothing.
 *
 * @param event Key event.
 * @param current Position of the item with the focus.
 * @param count Number of items.
 * @param rtl Whether the row goes from right to left.
 * @param vertical Whether Up and Down move too, as in a row on several lines.
 */
export function reactionKeyMove(
  event: Pick<KeyboardEvent, 'key' | 'altKey' | 'ctrlKey' | 'metaKey'>,
  current: number,
  count: number,
  rtl: boolean,
  vertical = false,
): number | null {
  // Alt and an arrow go back in the pages of the browser.
  if (event.altKey || event.ctrlKey || event.metaKey) return null;
  const step = rtl ? -1 : 1;
  const targets: Record<string, number | undefined> = {
    ArrowLeft: current - step,
    ArrowRight: current + step,
    Home: 0,
    End: count - 1,
  };
  if (vertical) {
    targets['ArrowUp'] = current - 1;
    targets['ArrowDown'] = current + 1;
  }
  const target = targets[event.key];
  return target === undefined ? null : wrapIndex(target, count, true);
}
