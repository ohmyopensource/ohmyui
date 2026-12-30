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
 * @description RelativeTimeClock: the clock of every time written relative to
 * now, as a signal. It ticks every 15 seconds while at least one time watches
 * it, and at once when the page becomes visible again.
 */

import { Injectable, NgZone, inject, signal } from '@angular/core';
import {
  RELATIVE_CLOCK_INTERVAL,
  RelativeClock,
} from '@ohmyopensource/ohmyui-core-js';

/** Milliseconds between two ticks of the clock. */
export const CLOCK_INTERVAL = RELATIVE_CLOCK_INTERVAL;

/**
 * Current time as a signal, shared by every RelativeTimeComponent, so a page
 * with hundreds of times has one timer. Texts read from it change only when
 * the written time changes.
 */
@Injectable({ providedIn: 'root' })
export class RelativeTimeClock {
  private readonly zone = inject(NgZone);
  private readonly clock = new RelativeClock();
  private readonly time = signal(Date.now());

  /** Current time, in milliseconds since 1970. */
  readonly now = this.time.asReadonly();

  /**
   * Starts the clock for one more watcher. The timer runs outside Angular: the
   * signal updates the views.
   *
   * @returns A function that stops watching.
   */
  watch(): () => void {
    const update = () => this.time.set(this.clock.now);
    const stop = this.zone.runOutsideAngular(() =>
      this.clock.subscribe(update),
    );
    update();
    return stop;
  }
}
