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
 * @file relative-time.spec.ts
 * @description Unit tests of RelativeTimeComponent and of its clock: the
 * units of the past and of the future, the date after the threshold, the
 * attributes of the `time` element, the lengths and the languages, the
 * updates as time passes and the shared timer. The time is simulated.
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OhmyuiI18n } from '../i18n/i18n';
import { CLOCK_INTERVAL, RelativeTimeClock } from './clock';
import { RelativeTimeComponent } from './relative-time';

describe('RelativeTimeComponent', () => {
  const NOW = Date.parse('2026-12-05T12:00:00Z');
  const MINUTE = 60 * 1000;
  const HOUR = 60 * MINUTE;
  const DAY = 24 * HOUR;
  let fixture: ComponentFixture<RelativeTimeComponent>;

  function time(): HTMLTimeElement {
    return fixture.nativeElement.querySelector('time');
  }

  function text(): string {
    return time().textContent?.trim() ?? '';
  }

  function set(inputs: Record<string, unknown>): void {
    for (const [name, value] of Object.entries(inputs)) {
      fixture.componentRef.setInput(name, value);
    }
    fixture.detectChanges();
  }

  /** Text written for an instant at `offset` milliseconds from now. */
  function at(offset: number, inputs: Record<string, unknown> = {}): string {
    set({ ...inputs, datetime: NOW + offset });
    return text();
  }

  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(NOW);
    fixture = TestBed.createComponent(RelativeTimeComponent);
  });

  afterEach(() => {
    fixture.destroy();
    vi.useRealTimers();
    TestBed.inject(OhmyuiI18n).setLocale('en');
  });

  it('should write the time passed in the largest unit', () => {
    expect(at(-20 * 1000)).toBe('now');
    expect(at(-50 * 1000)).toBe('1 minute ago');
    expect(at(-5 * MINUTE)).toBe('5 minutes ago');
    expect(at(-50 * MINUTE)).toBe('1 hour ago');
    expect(at(-3 * HOUR)).toBe('3 hours ago');
    expect(at(-23 * HOUR)).toBe('1 day ago');
    expect(at(-4 * DAY)).toBe('4 days ago');
    expect(at(-27 * DAY)).toBe('1 month ago');
    expect(at(-400 * DAY, { threshold: null })).toBe('1 year ago');
  });

  it('should write the time left until an instant to come', () => {
    expect(at(5 * MINUTE)).toBe('in 5 minutes');
    expect(at(2 * DAY)).toBe('in 2 days');
  });

  it('should write the date after the threshold', () => {
    expect(at(-40 * DAY)).toBe('Oct 26');
    expect(at(-400 * DAY)).toBe('Oct 31, 2025');
    expect(at(-3 * DAY, { threshold: 2 })).toBe('Dec 2');
    expect(at(-40 * DAY, { threshold: null })).toBe('1 month ago');
  });

  it('should set the instant and the full date on the time element', () => {
    set({ datetime: '2026-12-05T11:55:00Z' });
    expect(time().getAttribute('datetime')).toBe('2026-12-05T11:55:00.000Z');
    expect(time().getAttribute('title')).toMatch(/^December 5, 2026 at /);
    set({ datetime: new Date(NOW - HOUR) });
    expect(time().getAttribute('datetime')).toBe('2026-12-05T11:00:00.000Z');
  });

  it('should write nothing for a value that is not a time', () => {
    set({ datetime: 'yesterday' });
    expect(text()).toBe('');
    expect(time().hasAttribute('datetime')).toBe(false);
    expect(time().hasAttribute('title')).toBe(false);
    set({ datetime: null });
    expect(text()).toBe('');
  });

  it('should write the shorter lengths and the language of the page', () => {
    expect(at(-5 * MINUTE, { format: 'short' })).toBe('5 min. ago');
    expect(at(-3 * HOUR, { format: 'narrow' })).toBe('3h ago');
    TestBed.inject(OhmyuiI18n).setLocale('it');
    expect(at(-5 * MINUTE, { format: 'long' })).toBe('5 minuti fa');
    expect(at(-10 * 1000)).toBe('ora');
    expect(at(-40 * DAY)).toBe('26 ott');
  });

  it('should update the text as time passes', async () => {
    set({ datetime: NOW - 30 * 1000 });
    expect(text()).toBe('now');
    await vi.advanceTimersByTimeAsync(CLOCK_INTERVAL);
    fixture.detectChanges();
    expect(text()).toBe('1 minute ago');
    await vi.advanceTimersByTimeAsync(4 * CLOCK_INTERVAL);
    fixture.detectChanges();
    expect(text()).toBe('2 minutes ago');
  });

  it('should keep the text when it is not live', async () => {
    set({ datetime: NOW - 30 * 1000, live: false });
    await vi.advanceTimersByTimeAsync(10 * CLOCK_INTERVAL);
    fixture.detectChanges();
    expect(text()).toBe('now');
    set({ live: true });
    await vi.advanceTimersByTimeAsync(CLOCK_INTERVAL);
    fixture.detectChanges();
    expect(text()).toBe('3 minutes ago');
  });

  it('should share one timer and stop it with the last watcher', () => {
    const clock = TestBed.inject(RelativeTimeClock);
    const start = vi.spyOn(globalThis, 'setInterval');
    const stop = vi.spyOn(globalThis, 'clearInterval');
    const first = clock.watch();
    const second = clock.watch();
    expect(start).toHaveBeenCalledTimes(1);
    first();
    first();
    expect(stop).not.toHaveBeenCalled();
    second();
    expect(stop).toHaveBeenCalledTimes(1);
    start.mockRestore();
    stop.mockRestore();
  });
});
