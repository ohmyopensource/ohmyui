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
 * @file reaction-list.spec.ts
 * @description Unit tests of the reactions: the ones shown, the counts, the
 * item reached with Tab and the moves with the keys.
 */

import { describe, expect, it } from 'vitest';
import {
  activeReactionIndex,
  hasReacted,
  reactionCount,
  reactionKeyMove,
  shownReactions,
  type Reaction,
} from './reaction-list.js';

const reactions: Reaction[] = [
  { emoji: '👍', count: 3, reacted: true },
  { emoji: '🎉', count: 1 },
];

/** Key pressed, with or without Alt. */
const press = (key: string, altKey = false) => ({
  key,
  altKey,
  ctrlKey: false,
  metaKey: false,
});

describe('shownReactions', () => {
  it('should skip the reactions without people or emoji', () => {
    const empty = [
      { emoji: '😂', count: 0 },
      { emoji: '', count: 2 },
    ];
    expect(shownReactions([...reactions, ...empty])).toEqual(reactions);
  });
});

describe('hasReacted', () => {
  it('should know the emoji of the user', () => {
    expect(hasReacted(reactions, '👍')).toBe(true);
    expect(hasReacted(reactions, '🎉')).toBe(false);
    expect(hasReacted(reactions, '🚀')).toBe(false);
  });
});

describe('reactionCount', () => {
  it('should write large counts short in each language', () => {
    expect(reactionCount(12, 'en')).toBe('12');
    expect(reactionCount(1200, 'en')).toBe('1.2K');
    expect(reactionCount(1200, 'it')).toContain('1,2');
  });
});

describe('activeReactionIndex', () => {
  it('should follow the item that had the focus', () => {
    const party = { index: 1, emoji: '🎉' };
    expect(activeReactionIndex(party, reactions, true)).toBe(1);
    expect(activeReactionIndex(party, [reactions[1]], true)).toBe(0);
    // The button that adds a reaction is always after the others.
    const add = { index: 1, emoji: null };
    expect(activeReactionIndex(add, reactions, true)).toBe(2);
  });

  it('should take the item in its place when it is gone', () => {
    const party = { index: 1, emoji: '🎉' };
    expect(activeReactionIndex(party, [reactions[0]], true)).toBe(1);
    expect(activeReactionIndex(party, [reactions[0]], false)).toBe(0);
    expect(activeReactionIndex(party, [], false)).toBe(0);
    const add = { index: 2, emoji: null };
    expect(activeReactionIndex(add, reactions, false)).toBe(1);
  });
});

describe('reactionKeyMove', () => {
  it('should move with the arrows, Home and End', () => {
    expect(reactionKeyMove(press('ArrowRight'), 0, 3, false)).toBe(1);
    expect(reactionKeyMove(press('ArrowRight'), 2, 3, false)).toBe(0);
    expect(reactionKeyMove(press('ArrowLeft'), 0, 3, false)).toBe(2);
    expect(reactionKeyMove(press('ArrowLeft'), 0, 3, true)).toBe(1);
    expect(reactionKeyMove(press('Home'), 2, 3, false)).toBe(0);
    expect(reactionKeyMove(press('End'), 0, 3, false)).toBe(2);
  });

  it('should use Up and Down only on several lines', () => {
    expect(reactionKeyMove(press('ArrowDown'), 0, 3, false)).toBeNull();
    expect(reactionKeyMove(press('ArrowDown'), 0, 3, false, true)).toBe(1);
    expect(reactionKeyMove(press('ArrowUp'), 0, 3, false, true)).toBe(2);
  });

  it('should leave the other keys and the shortcuts', () => {
    expect(reactionKeyMove(press('a'), 0, 3, false)).toBeNull();
    expect(reactionKeyMove(press('ArrowLeft', true), 1, 3, false)).toBeNull();
  });
});
