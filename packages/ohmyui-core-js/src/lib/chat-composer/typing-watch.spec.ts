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
 * @file typing-watch.spec.ts
 * @description Unit tests of TypingWatch: the start, the pause, the stop and
 * the field that goes away. The time is simulated.
 */

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { TypingWatch } from './typing-watch.js';

describe('TypingWatch', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('should tell the start once and the stop after a pause', () => {
    const changes: boolean[] = [];
    const watch = new TypingWatch((typing) => changes.push(typing));
    watch.write(3000);
    vi.advanceTimersByTime(2000);
    watch.write(3000);
    vi.advanceTimersByTime(2000);
    expect(changes).toEqual([true]);
    vi.advanceTimersByTime(1000);
    expect(changes).toEqual([true, false]);
  });

  it('should stop at once and only when the user was writing', () => {
    const onChange = vi.fn();
    const watch = new TypingWatch(onChange);
    watch.stop();
    expect(onChange).not.toHaveBeenCalled();
    watch.write(3000);
    watch.stop();
    expect(onChange.mock.calls).toEqual([[true], [false]]);
    vi.advanceTimersByTime(3000);
    expect(onChange).toHaveBeenCalledTimes(2);
  });

  it('should say nothing after the field goes away', () => {
    const onChange = vi.fn();
    const watch = new TypingWatch(onChange);
    watch.write(3000);
    watch.dispose();
    vi.advanceTimersByTime(3000);
    expect(onChange).toHaveBeenCalledOnce();
  });
});
