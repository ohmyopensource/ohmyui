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
 * @file relative-clock.spec.ts
 * @description Unit tests of RelativeClock: the shared timer, the ticks, the
 * page shown again and the time read while the clock does not run. The time is
 * simulated.
 */

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { RELATIVE_CLOCK_INTERVAL, RelativeClock } from './relative-clock.js';

const NOW = Date.parse('2026-12-05T12:00:00Z');

describe('RelativeClock', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(NOW);
  });

  afterEach(() => {
    // The spies are on the simulated timers: they go away first.
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it('should call its listeners at every tick', () => {
    const clock = new RelativeClock();
    const listener = vi.fn();
    const stop = clock.subscribe(listener);
    vi.advanceTimersByTime(RELATIVE_CLOCK_INTERVAL - 1);
    expect(listener).not.toHaveBeenCalled();
    expect(clock.now).toBe(NOW);
    vi.advanceTimersByTime(1);
    expect(listener).toHaveBeenCalledOnce();
    expect(clock.now).toBe(NOW + RELATIVE_CLOCK_INTERVAL);
    stop();
    vi.advanceTimersByTime(RELATIVE_CLOCK_INTERVAL);
    expect(listener).toHaveBeenCalledOnce();
  });

  it('should share one timer until the last listener goes away', () => {
    const start = vi.spyOn(globalThis, 'setInterval');
    const clear = vi.spyOn(globalThis, 'clearInterval');
    const clock = new RelativeClock();
    const listener = vi.fn();
    const first = clock.subscribe(listener);
    const second = clock.subscribe(listener);
    expect(start).toHaveBeenCalledOnce();
    vi.advanceTimersByTime(RELATIVE_CLOCK_INTERVAL);
    expect(listener).toHaveBeenCalledTimes(2);
    first();
    first();
    expect(clear).not.toHaveBeenCalled();
    second();
    expect(clear).toHaveBeenCalledOnce();
  });

  it('should tick when the page is shown again', () => {
    const clock = new RelativeClock();
    const listener = vi.fn();
    const stop = clock.subscribe(listener);
    const state = vi.spyOn(document, 'visibilityState', 'get');
    state.mockReturnValue('hidden');
    document.dispatchEvent(new Event('visibilitychange'));
    expect(listener).not.toHaveBeenCalled();
    vi.setSystemTime(NOW + 1000);
    state.mockReturnValue('visible');
    document.dispatchEvent(new Event('visibilitychange'));
    expect(listener).toHaveBeenCalledOnce();
    expect(clock.now).toBe(NOW + 1000);
    stop();
    document.dispatchEvent(new Event('visibilitychange'));
    expect(listener).toHaveBeenCalledOnce();
  });

  it('should read the time while it does not run', () => {
    const clock = new RelativeClock();
    expect(clock.now).toBe(NOW);
    clock.subscribe(vi.fn())();
    vi.setSystemTime(NOW + 5000);
    expect(clock.now).toBe(NOW + 5000);
  });
});
