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
 * @file relative-clock.ts
 * @description RelativeClock: one clock for every time written relative to now.
 * It ticks every 15 seconds while at least one time follows it, and at once
 * when the page becomes visible again.
 */

/** Milliseconds between two ticks of the clock. */
export const RELATIVE_CLOCK_INTERVAL = 15000;

/**
 * Current time shared by all the times of a page, so that a page with hundreds
 * of them has one timer.
 */
export class RelativeClock {
  private readonly watchers = new Set<{ listener: () => void }>();
  private timer: ReturnType<typeof setInterval> | undefined;
  private time = 0;

  /**
   * Current time, in milliseconds since 1970: the one of the last tick while
   * the clock runs.
   */
  get now(): number {
    return this.timer === undefined ? Date.now() : this.time;
  }

  /**
   * Calls a function at every tick. The clock runs from the first function to
   * the last one.
   *
   * @param listener The function.
   * @returns A function that ends the calls.
   */
  readonly subscribe = (listener: () => void): (() => void) => {
    const watcher = { listener };
    this.watchers.add(watcher);
    if (this.watchers.size === 1) this.start();
    return () => {
      const removed = this.watchers.delete(watcher);
      if (removed && this.watchers.size === 0) this.stop();
    };
  };

  /** Reads the time again. */
  private readonly tick = (): void => {
    this.time = Date.now();
    for (const { listener } of this.watchers) listener();
  };

  /** Reads the time when the page is shown again. */
  private readonly onVisibility = (): void => {
    if (document.visibilityState === 'visible') this.tick();
  };

  /** Starts the timer. */
  private start(): void {
    this.time = Date.now();
    this.timer = setInterval(this.tick, RELATIVE_CLOCK_INTERVAL);
    document.addEventListener('visibilitychange', this.onVisibility);
  }

  /** Stops the timer. */
  private stop(): void {
    clearInterval(this.timer);
    this.timer = undefined;
    document.removeEventListener('visibilitychange', this.onVisibility);
  }
}
