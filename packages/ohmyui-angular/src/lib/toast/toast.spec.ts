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
 * @file toast.spec.ts
 * @description Unit tests of ToastService: the defaults and the shortcuts,
 * the time of a toast, its pause and resume, the exit before the removal,
 * reduced motion, the maximum per position, the bulk dismissals and the
 * configuration.
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { ToastService, provideOhmyuiToast } from './toast';
import type { Toast } from './toast';

describe('ToastService', () => {
  let service: ToastService;

  function get(id: string): Toast | undefined {
    return service.toasts().find((toast) => toast.id === id);
  }

  beforeEach(() => {
    vi.useFakeTimers();
    service = TestBed.inject(ToastService);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('should show a neutral toast with the defaults', () => {
    const id = service.show('Saved');
    expect(get(id)).toEqual({
      id,
      variant: 'neutral',
      title: undefined,
      message: 'Saved',
      duration: 4000,
      position: 'top-right',
      dismissible: true,
      action: undefined,
      paused: false,
      leaving: false,
    });
  });

  it('should set the variant with the shortcuts', () => {
    const ids = [
      service.success('a'),
      service.error('b'),
      service.warning('c'),
      service.info('d'),
      service.neutral('e'),
    ];
    expect(ids.map((id) => get(id)?.variant)).toEqual([
      'success',
      'error',
      'warning',
      'info',
      'neutral',
    ]);
  });

  it('should keep error toasts longer by default', () => {
    expect(get(service.error('Failed'))?.duration).toBe(6000);
    expect(get(service.error('Failed', { duration: 1000 }))?.duration).toBe(
      1000,
    );
  });

  it('should take the options of the toast', () => {
    const onClick = vi.fn();
    const id = service.info('Message', {
      title: 'Title',
      duration: 0,
      position: 'bottom-left',
      dismissible: false,
      action: { label: 'Undo', onClick },
    });
    expect(get(id)).toMatchObject({
      title: 'Title',
      duration: 0,
      position: 'bottom-left',
      dismissible: false,
      action: { label: 'Undo', onClick },
    });
  });

  it('should close a toast when its time runs out, after the exit', () => {
    const id = service.show('Saved');
    vi.advanceTimersByTime(3999);
    expect(get(id)?.leaving).toBe(false);
    vi.advanceTimersByTime(1);
    expect(get(id)?.leaving).toBe(true);
    vi.advanceTimersByTime(349);
    expect(get(id)).toBeDefined();
    vi.advanceTimersByTime(1);
    expect(get(id)).toBeUndefined();
  });

  it('should keep a toast without duration', () => {
    const id = service.show('Pinned', 'info', { duration: 0 });
    vi.advanceTimersByTime(60000);
    expect(get(id)?.leaving).toBe(false);
  });

  it('should stop the time while paused and resume from where it stopped', () => {
    const id = service.show('Saved');
    vi.advanceTimersByTime(1000);
    service.pause(id);
    expect(get(id)?.paused).toBe(true);
    vi.advanceTimersByTime(10000);
    expect(get(id)?.leaving).toBe(false);
    service.resume(id);
    expect(get(id)?.paused).toBe(false);
    vi.advanceTimersByTime(2999);
    expect(get(id)?.leaving).toBe(false);
    vi.advanceTimersByTime(1);
    expect(get(id)?.leaving).toBe(true);
  });

  it('should ignore a second pause and a resume without pause', () => {
    const id = service.show('Saved');
    service.resume(id);
    vi.advanceTimersByTime(1000);
    service.pause(id);
    vi.advanceTimersByTime(1000);
    service.pause(id);
    service.resume(id);
    vi.advanceTimersByTime(2999);
    expect(get(id)?.leaving).toBe(false);
    vi.advanceTimersByTime(1);
    expect(get(id)?.leaving).toBe(true);
  });

  it('should dismiss a toast once, with its exit', () => {
    const id = service.show('Saved', 'success', { duration: 0 });
    service.dismiss(id);
    expect(get(id)?.leaving).toBe(true);
    service.dismiss(id);
    service.pause(id);
    expect(get(id)?.paused).toBe(false);
    vi.advanceTimersByTime(350);
    expect(get(id)).toBeUndefined();
  });

  it('should remove a toast at once with reduced motion', () => {
    Object.defineProperty(window, 'matchMedia', {
      configurable: true,
      value: vi.fn(() => ({ matches: true })),
    });
    try {
      const id = service.show('Saved');
      service.dismiss(id);
      expect(get(id)).toBeUndefined();
    } finally {
      delete (window as { matchMedia?: unknown }).matchMedia;
    }
  });

  it('should close the oldest toast of a full position', () => {
    const ids = Array.from({ length: 5 }, (_, i) => service.show(`${i}`));
    const other = service.show('Other', 'info', { position: 'bottom-left' });
    expect(service.toasts().every((toast) => !toast.leaving)).toBe(true);
    const newest = service.show('5');
    expect(get(ids[0])?.leaving).toBe(true);
    expect(get(ids[1])?.leaving).toBe(false);
    expect(get(other)?.leaving).toBe(false);
    expect(get(newest)?.leaving).toBe(false);
  });

  it('should dismiss every toast or the toasts of one position', () => {
    const top = service.show('Top');
    const bottom = service.show('Bottom', 'info', {
      position: 'bottom-center',
    });
    service.dismissPosition('bottom-center');
    expect(get(bottom)?.leaving).toBe(true);
    expect(get(top)?.leaving).toBe(false);
    service.dismissAll();
    expect(get(top)?.leaving).toBe(true);
    vi.advanceTimersByTime(350);
    expect(service.toasts()).toEqual([]);
  });
});

describe('provideOhmyuiToast', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideOhmyuiToast({
          duration: 2000,
          errorDuration: 9000,
          position: 'bottom-center',
          maxPerPosition: 2,
        }),
      ],
    });
  });

  it('should apply the configured defaults', () => {
    const service = TestBed.inject(ToastService);
    const first = service.show('One');
    const error = service.error('Two');
    const third = service.show('Three');
    const toasts = service.toasts();
    expect(toasts.find((t) => t.id === first)).toMatchObject({
      duration: 2000,
      position: 'bottom-center',
      leaving: true,
    });
    expect(toasts.find((t) => t.id === error)?.duration).toBe(9000);
    expect(toasts.find((t) => t.id === third)?.leaving).toBe(false);
  });
});
