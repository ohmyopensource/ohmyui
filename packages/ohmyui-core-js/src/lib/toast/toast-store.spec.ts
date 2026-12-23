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
 * @file toast-store.spec.ts
 * @description Unit tests of ToastStore: the defaults and the options, the
 * time of a toast with its pauses, the exit, the limit of each position, the
 * calls to the listeners and the removal of every toast; and of the text that
 * screen readers hear.
 */

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { OHMYUI_TRANSLATIONS } from '../i18n/messages.js';
import {
  ToastStore,
  isUrgentToast,
  toastAnnouncement,
  type OhmyuiToastConfig,
} from './toast-store.js';

describe('ToastStore', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  /** Creates a store and a function that finds its toasts. */
  function createStore(config?: OhmyuiToastConfig) {
    const store = new ToastStore(config);
    const get = (id: string) => store.toasts.find((toast) => toast.id === id);
    return { store, get };
  }

  it('should show a neutral toast with the defaults', () => {
    const { store } = createStore();
    const id = store.show('Saved');
    expect(store.toasts).toEqual([
      {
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
      },
    ]);
  });

  it('should set the variant with the shortcuts', () => {
    const { store } = createStore();
    store.success('a');
    store.error('b');
    store.warning('c');
    store.info('d');
    store.neutral('e');
    expect(store.toasts.map((toast) => toast.variant)).toEqual([
      'success',
      'error',
      'warning',
      'info',
      'neutral',
    ]);
  });

  it('should take the options of the toast', () => {
    const { store, get } = createStore();
    const options = {
      title: 'Title',
      duration: 0,
      position: 'bottom-left',
      dismissible: false,
      action: { label: 'Undo', onClick: () => undefined },
    } as const;
    expect(get(store.info('Message', options))).toMatchObject(options);
  });

  it('should take the defaults of the configuration', () => {
    const { store, get } = createStore({
      duration: 2000,
      position: 'bottom-center',
    });
    const first = store.show('One');
    expect(get(first)?.duration).toBe(2000);
    expect(get(first)?.position).toBe('bottom-center');
    expect(get(store.error('Two'))?.duration).toBe(6000);
    store.configure({ errorDuration: 9000 });
    expect(get(store.error('Three'))?.duration).toBe(9000);
    expect(get(store.show('Four'))?.position).toBe('top-right');
  });

  it('should close a toast when its time runs out, after the exit', () => {
    const { store, get } = createStore();
    const id = store.show('Saved');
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
    const { store, get } = createStore();
    const id = store.show('Pinned', 'info', { duration: 0 });
    vi.advanceTimersByTime(60000);
    expect(get(id)?.leaving).toBe(false);
  });

  it('should stop the time while paused and resume from where it stopped', () => {
    const { store, get } = createStore();
    const id = store.show('Saved');
    store.resume(id);
    vi.advanceTimersByTime(1000);
    store.pause(id);
    expect(get(id)?.paused).toBe(true);
    vi.advanceTimersByTime(10000);
    store.pause(id);
    expect(get(id)?.leaving).toBe(false);
    store.resume(id);
    expect(get(id)?.paused).toBe(false);
    vi.advanceTimersByTime(2999);
    expect(get(id)?.leaving).toBe(false);
    vi.advanceTimersByTime(1);
    expect(get(id)?.leaving).toBe(true);
  });

  it('should dismiss a toast once, with its exit', () => {
    const { store, get } = createStore();
    const id = store.show('Saved', 'success', { duration: 0 });
    store.dismiss(id);
    store.dismiss(id);
    store.pause(id);
    expect(get(id)).toMatchObject({ leaving: true, paused: false });
    vi.advanceTimersByTime(350);
    expect(get(id)).toBeUndefined();
  });

  it('should remove a toast at once with reduced motion', () => {
    vi.stubGlobal('matchMedia', () => ({ matches: true }));
    const { store } = createStore();
    store.dismiss(store.show('Saved'));
    expect(store.toasts).toEqual([]);
  });

  it('should close the oldest toast of a full position', () => {
    const { store, get } = createStore({ maxPerPosition: 2 });
    const first = store.show('One');
    const second = store.show('Two');
    const other = store.show('Other', 'info', { position: 'bottom-left' });
    expect(store.toasts.some((toast) => toast.leaving)).toBe(false);
    const third = store.show('Three');
    expect(get(first)?.leaving).toBe(true);
    for (const id of [second, other, third]) {
      expect(get(id)?.leaving).toBe(false);
    }
  });

  it('should dismiss the toasts of one position or every toast', () => {
    const { store, get } = createStore();
    const top = store.show('Top');
    const bottom = store.show('Bottom', 'info', {
      position: 'bottom-center',
    });
    store.dismissPosition('bottom-center');
    expect(get(bottom)?.leaving).toBe(true);
    expect(get(top)?.leaving).toBe(false);
    store.dismissAll();
    expect(get(top)?.leaving).toBe(true);
  });

  it('should call the listeners after every change, until they leave', () => {
    const { store } = createStore();
    const listener = vi.fn();
    const unsubscribe = store.subscribe(listener);
    const before = store.toasts;
    const id = store.show('Saved');
    expect(listener).toHaveBeenCalledTimes(1);
    expect(store.toasts).not.toBe(before);
    store.dismiss(id);
    expect(listener).toHaveBeenCalledTimes(2);
    unsubscribe();
    vi.advanceTimersByTime(350);
    expect(listener).toHaveBeenCalledTimes(2);
  });

  it('should remove every toast at once with clear', () => {
    const { store } = createStore();
    store.dismiss(store.show('One'));
    store.show('Two');
    store.clear();
    expect(store.toasts).toEqual([]);
    expect(vi.getTimerCount()).toBe(0);
  });
});

describe('screen reader texts of a toast', () => {
  const store = new ToastStore();
  const texts = OHMYUI_TRANSLATIONS.en.toast;

  afterEach(() => store.clear());

  it('should name the variant and separate the title', () => {
    store.success('Your changes are saved.', { title: 'Saved' });
    store.error('The file is too large.', { title: 'Upload failed!' });
    store.neutral('Synced.');
    expect(
      store.toasts.map((toast) => toastAnnouncement(toast, texts)),
    ).toEqual([
      'Success: Saved. Your changes are saved.',
      'Error: Upload failed! The file is too large.',
      'Notification: Synced.',
    ]);
  });

  it('should read errors and warnings at once', () => {
    store.success('a');
    store.error('b');
    store.warning('c');
    store.info('d');
    expect(store.toasts.map(isUrgentToast)).toEqual([false, true, true, false]);
  });
});
