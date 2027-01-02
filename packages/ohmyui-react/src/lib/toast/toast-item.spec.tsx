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
 * @file toast-item.spec.tsx
 * @description Unit tests of ToastItem inside its container: the content, the
 * close button, the action, Escape, the time that stops under the mouse, with
 * the focus and during a drag, the swipe and the texts in each language.
 */

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render } from '@testing-library/react';
import { OhmyuiI18nProvider } from '../i18n/i18n.js';
import { OhmyuiToastContainer } from './toast-container.js';
import { toastStore } from './toast-store.js';
import { ohmyuiToast, type OhmyuiToastOptions } from './toast.js';

/** Mouse with its main button, for the pointer events. */
const mouse = { pointerId: 1, pointerType: 'mouse', button: 0 };

/** Shows a toast and returns its parts. */
function showToast(
  options: OhmyuiToastOptions = {},
  locale: 'en' | 'it' = 'en',
) {
  const { container } = render(
    <OhmyuiI18nProvider locale={locale}>
      <OhmyuiToastContainer />
    </OhmyuiI18nProvider>,
  );
  act(() => {
    ohmyuiToast.success('Your changes are saved.', {
      title: 'Saved',
      ...options,
    });
  });
  const query = <T extends HTMLElement = HTMLElement>(selector: string) =>
    container.querySelector<T>(selector) as T;
  const element = query('.ohmyui-toast');
  return {
    query,
    element,
    has: (name: string) => element.classList.contains(`ohmyui-toast--${name}`),
    leaving: () => toastStore.toasts[0].leaving,
  };
}

describe('ToastItem', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    cleanup();
    toastStore.clear();
    vi.useRealTimers();
  });

  it('should render the icon, the title, the message and the time bar', () => {
    const { query, element } = showToast();
    expect(element.className).toBe(
      'ohmyui-toast ohmyui-toast--success ohmyui-toast--dismissible',
    );
    const icon = query('.ohmyui-toast__icon');
    expect(icon.getAttribute('role')).toBe('img');
    expect(icon.getAttribute('aria-label')).toBe('Success');
    expect(query('.ohmyui-toast__title').textContent).toBe('Saved');
    expect(query('.ohmyui-toast__message').textContent).toBe(
      'Your changes are saved.',
    );
    expect(query('.ohmyui-toast__progress-bar').style.animationDuration).toBe(
      '4000ms',
    );
    expect(query('.ohmyui-toast__progress').getAttribute('aria-hidden')).toBe(
      'true',
    );
  });

  it('should leave out the title, the close button and the time bar', () => {
    const { query, element } = showToast({
      title: undefined,
      dismissible: false,
      duration: 0,
    });
    expect(query('.ohmyui-toast__title')).toBeNull();
    expect(query('.ohmyui-toast__close')).toBeNull();
    expect(query('.ohmyui-toast__progress')).toBeNull();
    expect(element.className).toBe('ohmyui-toast ohmyui-toast--success');
  });

  it('should label the close button and close the toast with it', () => {
    const { query } = showToast();
    const close = query('.ohmyui-toast__close');
    expect(close.getAttribute('aria-label')).toBe('Dismiss notification');
    fireEvent.click(close);
    expect(query('.ohmyui-toast-item').className).toBe(
      'ohmyui-toast-item ohmyui-toast-item--leaving',
    );
  });

  it('should use the texts of the current language', () => {
    const { query } = showToast({}, 'it');
    expect(query('.ohmyui-toast__icon').getAttribute('aria-label')).toBe(
      'Successo',
    );
    expect(query('.ohmyui-toast__close').getAttribute('aria-label')).toBe(
      'Chiudi notifica',
    );
  });

  it('should run the action and close the toast', () => {
    const onClick = vi.fn();
    const { query, leaving } = showToast({
      action: { label: 'Undo', onClick },
    });
    const action = query('.ohmyui-toast__action');
    expect(action.textContent).toBe('Undo');
    fireEvent.click(action);
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(leaving()).toBe(true);
  });

  it('should close a dismissible toast with Escape', () => {
    const { query, leaving } = showToast();
    fireEvent.keyDown(query('.ohmyui-toast__close'), { key: 'Escape' });
    expect(leaving()).toBe(true);
  });

  it('should keep a toast that is not dismissible on Escape', () => {
    const { element, leaving } = showToast({ dismissible: false });
    fireEvent.keyDown(element, { key: 'Escape' });
    expect(leaving()).toBe(false);
  });

  it('should stop the time under the mouse only', () => {
    const { element, has, leaving } = showToast();
    fireEvent.pointerEnter(element, { ...mouse, pointerType: 'touch' });
    expect(has('paused')).toBe(false);
    fireEvent.pointerEnter(element, mouse);
    expect(has('paused')).toBe(true);
    act(() => {
      vi.advanceTimersByTime(10000);
    });
    expect(leaving()).toBe(false);
    fireEvent.pointerLeave(element, mouse);
    expect(has('paused')).toBe(false);
  });

  it('should stop the time while the focus is inside', () => {
    const { query, has } = showToast({
      action: { label: 'Undo', onClick: () => undefined },
    });
    const action = query('.ohmyui-toast__action');
    const close = query('.ohmyui-toast__close');
    fireEvent.focusIn(action);
    expect(has('paused')).toBe(true);
    fireEvent.focusOut(action, { relatedTarget: close });
    expect(has('paused')).toBe(true);
    fireEvent.focusOut(close, { relatedTarget: null });
    expect(has('paused')).toBe(false);
  });

  it('should follow a drag and bring the toast back below the threshold', () => {
    const { element, has, leaving } = showToast();
    fireEvent.pointerDown(element, { ...mouse, clientX: 100 });
    expect(has('dragging')).toBe(true);
    expect(has('paused')).toBe(true);
    fireEvent.pointerMove(element, { ...mouse, clientX: 160 });
    expect(element.style.translate).toBe('60px');
    expect(Number(element.style.opacity)).toBeCloseTo(0.6);
    fireEvent.pointerUp(element, { ...mouse, clientX: 160 });
    expect(element.style.translate).toBe('');
    expect(has('dragging')).toBe(false);
    expect(has('paused')).toBe(false);
    expect(leaving()).toBe(false);
  });

  it('should bring the toast back when the system cancels the drag', () => {
    const { element, has, leaving } = showToast();
    fireEvent.pointerDown(element, { ...mouse, clientX: 100 });
    fireEvent.pointerMove(element, { ...mouse, clientX: 300 });
    fireEvent.pointerCancel(element, mouse);
    expect(has('dragging')).toBe(false);
    expect(element.style.translate).toBe('');
    expect(leaving()).toBe(false);
  });

  it('should close the toast when it is swiped beyond the threshold', () => {
    const { element, has, leaving } = showToast();
    fireEvent.pointerDown(element, { ...mouse, clientX: 100 });
    fireEvent.pointerMove(element, { ...mouse, clientX: 10 });
    fireEvent.pointerUp(element, { ...mouse, clientX: 10 });
    expect(has('swiped')).toBe(true);
    expect(element.style.translate).toBe('-110%');
    expect(leaving()).toBe(true);
  });

  it('should not drag from a button', () => {
    const { query, has } = showToast();
    fireEvent.pointerDown(query('.ohmyui-toast__close'), mouse);
    expect(has('dragging')).toBe(false);
  });

  it('should not drag a toast that is not dismissible', () => {
    const { element, has } = showToast({ dismissible: false });
    fireEvent.pointerDown(element, { ...mouse, clientX: 100 });
    expect(has('dragging')).toBe(false);
  });
});
