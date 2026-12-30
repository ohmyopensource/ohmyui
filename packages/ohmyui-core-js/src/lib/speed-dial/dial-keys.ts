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
 * @file dial-keys.ts
 * @description Keys of a speed dial: the moves between its button and its
 * actions, in four directions, that skip the disabled actions.
 */

/**
 * Direction in which the actions open from the button: up, down, or toward
 * the side where lines start or end.
 */
export type DialDirection = 'up' | 'down' | 'start' | 'end';

/** State of a speed dial when a key is pressed. */
export interface DialKeyState {
  /** Direction of the actions. */
  direction: DialDirection;
  /** Whether the page reads from right to left. */
  rtl: boolean;
  /** Whether each action is disabled, from the one nearest to the button. */
  disabled: readonly boolean[];
  /** Index of the action that has the focus, or -1 for the button. */
  current: number;
}

/** Keys that move away from the button and back to it, by direction. */
const KEYS: Record<DialDirection, [string, string]> = {
  up: ['ArrowUp', 'ArrowDown'],
  down: ['ArrowDown', 'ArrowUp'],
  start: ['ArrowLeft', 'ArrowRight'],
  end: ['ArrowRight', 'ArrowLeft'],
};

/** Index of the next enabled action after `from`, or -1. */
function nextEnabled(
  disabled: readonly boolean[],
  from: number,
  step: 1 | -1,
): number {
  for (let i = from + step; i >= 0 && i < disabled.length; i += step) {
    if (!disabled[i]) return i;
  }
  return -1;
}

/**
 * Index of the first enabled action, or -1.
 *
 * @param disabled Whether each action is disabled.
 */
export function firstDialAction(disabled: readonly boolean[]): number {
  return nextEnabled(disabled, -1, 1);
}

/**
 * Index of the action that a key moves to, -1 for the button, or null when
 * the key does nothing. The arrow that points away from the button moves to
 * the next action and stops at the last one, the opposite arrow moves back up
 * to the button; Home and End go to the first and the last action. From the
 * button only the first arrow moves.
 *
 * @param key Pressed key.
 * @param state State of the speed dial.
 */
export function dialKeyMove(
  key: string,
  { direction, rtl, disabled, current }: DialKeyState,
): number | null {
  const horizontal = direction === 'start' || direction === 'end';
  const [first, second] = KEYS[direction];
  const [away, back] = horizontal && rtl ? [second, first] : [first, second];
  if (key === away) {
    const next = nextEnabled(disabled, current, 1);
    return next === -1 ? current : next;
  }
  if (current === -1) return null;
  if (key === back) return nextEnabled(disabled, current, -1);
  if (key === 'Home') return firstDialAction(disabled);
  if (key === 'End') return nextEnabled(disabled, disabled.length, -1);
  return null;
}
