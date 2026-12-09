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
 * @file relative-time.ts
 * @description RelativeTimeComponent (`ohmyui-relative-time`): the time
 * passed since an instant, or left until it, in the language of the page
 * ("5 minutes ago", "in 2 days"), which updates itself, with the full date
 * on hover and the date written instead after a number of days.
 */

import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  Input,
  OnChanges,
  afterNextRender,
  inject,
} from '@angular/core';
import { OhmyuiI18n } from '../i18n/i18n';
import { RelativeTimeClock } from './clock';
import {
  DAY_MS,
  formatAmount,
  formatDay,
  formatInstant,
  parseTime,
  relativeAmount,
} from '@ohmyopensource/ohmyui-core-js';
import type {
  RelativeTimeFormat,
  RelativeTimeValue,
} from '@ohmyopensource/ohmyui-core-js';

export type {
  RelativeTimeFormat,
  RelativeTimeValue,
} from '@ohmyopensource/ohmyui-core-js';

/**
 * A `time` element with the time passed since `datetime`, or left until it,
 * written by `Intl.RelativeTimeFormat` in the language of the page: "now"
 * under 45 seconds, then minutes, hours, days, months and years. It updates
 * itself with one clock shared by the page; after `threshold` days it
 * writes the date instead. The full date and time are its `title`, and
 * `datetime` is the instant in ISO 8601.
 */
@Component({
  selector: 'ohmyui-relative-time',
  standalone: true,
  imports: [],
  templateUrl: './relative-time.html',
  styleUrl: './relative-time.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RelativeTimeComponent implements OnChanges {
  private readonly i18n = inject(OhmyuiI18n);
  private readonly clock = inject(RelativeTimeClock);
  private unwatch: (() => void) | null = null;
  private rendered = false;
  private fixedNow = Date.now();

  /** The instant: an ISO 8601 text, milliseconds or a `Date`. */
  @Input() datetime: RelativeTimeValue | null = null;
  /** Length of the text: "5 minutes ago", "5 min. ago" or "5m ago". */
  @Input() format: RelativeTimeFormat = 'long';
  /**
   * Days after which the date is written instead of the time passed or
   * left; null to always write the time.
   */
  @Input() threshold: number | null = 30;
  /** Whether the text updates itself as time passes. */
  @Input() live = true;

  constructor() {
    afterNextRender(() => {
      this.rendered = true;
      this.sync();
    });
    inject(DestroyRef).onDestroy(() => this.stopWatching());
  }

  ngOnChanges(): void {
    this.fixedNow = Date.now();
    if (this.rendered) this.sync();
  }

  /** The instant in milliseconds, or null when it is not a time. */
  get time(): number | null {
    return parseTime(this.datetime);
  }

  /** The instant in ISO 8601, for the `datetime` attribute. */
  get iso(): string | null {
    const time = this.time;
    return time === null ? null : new Date(time).toISOString();
  }

  /** Written time, or the date after the threshold. */
  get text(): string {
    const time = this.time;
    if (time === null) return '';
    const locale = this.i18n.locale();
    const now = this.live ? this.clock.now() : this.fixedNow;
    const diff = time - now;
    if (this.threshold !== null && Math.abs(diff) > this.threshold * DAY_MS) {
      return formatDay(time, now, locale);
    }
    return formatAmount(relativeAmount(diff), locale, this.format);
  }

  /** Full date and time, shown on hover. */
  get fullText(): string | null {
    const time = this.time;
    if (time === null) return null;
    return formatInstant(time, this.i18n.locale(), {
      dateStyle: 'long',
      timeStyle: 'short',
    });
  }

  /** Watches the clock while the text is live. */
  private sync(): void {
    if (this.live && !this.unwatch) this.unwatch = this.clock.watch();
    if (!this.live) this.stopWatching();
  }

  /** Stops watching the clock. */
  private stopWatching(): void {
    this.unwatch?.();
    this.unwatch = null;
  }
}
