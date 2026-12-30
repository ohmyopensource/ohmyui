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
 * @file dial-keys.spec.ts
 * @description Unit tests of the keys of a speed dial: the arrows in each
 * direction, the disabled actions, the button, Home and End.
 */

import { describe, expect, it } from 'vitest';
import {
  dialKeyMove,
  firstDialAction,
  type DialKeyState,
} from './dial-keys.js';

/** Move of a key, in a speed dial that opens up with the second disabled. */
function move(key: string, state: Partial<DialKeyState> = {}): number | null {
  return dialKeyMove(key, {
    direction: 'up',
    rtl: false,
    disabled: [false, true, false],
    current: 0,
    ...state,
  });
}

describe('firstDialAction', () => {
  it('should be the first enabled action', () => {
    expect(firstDialAction([true, false, false])).toBe(1);
    expect(firstDialAction([true, true])).toBe(-1);
    expect(firstDialAction([])).toBe(-1);
  });
});

describe('dialKeyMove', () => {
  it('should move away from the button and stop at the last action', () => {
    expect(move('ArrowUp', { current: -1 })).toBe(0);
    expect(move('ArrowUp')).toBe(2);
    expect(move('ArrowUp', { current: 2 })).toBe(2);
  });

  it('should move back up to the button', () => {
    expect(move('ArrowDown', { current: 2 })).toBe(0);
    expect(move('ArrowDown')).toBe(-1);
  });

  it('should go to the first and the last enabled action', () => {
    expect(move('Home', { current: 2 })).toBe(0);
    expect(move('End')).toBe(2);
    expect(move('End', { disabled: [false, false, true] })).toBe(1);
  });

  it('should only open from the button', () => {
    for (const key of ['ArrowDown', 'Home', 'End', 'ArrowLeft', 'a']) {
      expect(move(key, { current: -1 })).toBeNull();
    }
  });

  it('should ignore the other keys', () => {
    expect(move('ArrowLeft')).toBeNull();
    expect(move('Enter')).toBeNull();
  });

  it('should follow the direction and the reading direction', () => {
    expect(move('ArrowDown', { direction: 'down' })).toBe(2);
    expect(move('ArrowLeft', { direction: 'start' })).toBe(2);
    expect(move('ArrowRight', { direction: 'end' })).toBe(2);
    expect(move('ArrowRight', { direction: 'start', rtl: true })).toBe(2);
    expect(move('ArrowLeft', { direction: 'start', rtl: true })).toBe(-1);
    expect(move('ArrowUp', { rtl: true })).toBe(2);
  });
});
