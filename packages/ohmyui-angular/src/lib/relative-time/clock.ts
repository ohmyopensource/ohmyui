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
 * @file clock.ts
 * @description RelativeTimeClock: one clock for every time written relative
 * to now. It ticks every 15 seconds while at least one time watches it, and
 * at once when the page becomes visible again.
 */

import { Injectable, NgZone, inject, signal } from '@angular/core';
import { DOCUMENT } from '@angular/common';

/** Milliseconds between two ticks of the clock. */
export const CLOCK_INTERVAL = 15000;

/**
 * Current time as a signal, shared by every RelativeTimeComponent, so a page
 * with hundreds of times has one timer. Texts read from it change only when
 * the written time changes.
 */
@Injectable({ providedIn: 'root' })
export class RelativeTimeClock {
  private readonly document = inject(DOCUMENT);
  private readonly zone = inject(NgZone);
  private readonly time = signal(Date.now());
  private watchers = 0;
  private timer: ReturnType<typeof setInterval> | null = null;

  /** Current time, in milliseconds since 1970. */
  readonly now = this.time.asReadonly();

  /**
   * Starts the clock for one more watcher.
   *
   * @returns A function that stops watching.
   */
  watch(): () => void {
    this.watchers++;
    if (this.watchers === 1) this.start();
    let watching = true;
    return () => {
      if (!watching) return;
      watching = false;
      this.watchers--;
      if (this.watchers === 0) this.stop();
    };
  }

  /** Reads the time again. */
  private readonly tick = (): void => {
    this.time.set(Date.now());
  };

  /** Reads the time when the page is shown again. */
  private readonly onVisibility = (): void => {
    if (this.document.visibilityState === 'visible') this.tick();
  };

  /** Starts the timer, outside Angular: the signal updates the views. */
  private start(): void {
    this.tick();
    this.zone.runOutsideAngular(() => {
      this.timer = setInterval(this.tick, CLOCK_INTERVAL);
      this.document.addEventListener('visibilitychange', this.onVisibility);
    });
  }

  /** Stops the timer. */
  private stop(): void {
    if (this.timer !== null) clearInterval(this.timer);
    this.timer = null;
    this.document.removeEventListener('visibilitychange', this.onVisibility);
  }
}
