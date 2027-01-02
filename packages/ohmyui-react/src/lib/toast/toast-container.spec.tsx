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
 * @file toast-container.spec.tsx
 * @description Unit tests of ToastContainer and of `ohmyuiToast`: the live
 * regions, a stack for each position, the removal of closed toasts, the
 * defaults from the props, the texts for screen readers in each language and
 * the page rendered by the server.
 */

import { renderToString } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, render } from '@testing-library/react';
import { OhmyuiI18nProvider } from '../i18n/i18n.js';
import {
  OhmyuiToastContainer,
  type OhmyuiToastContainerProps,
} from './toast-container.js';
import { toastStore } from './toast-store.js';
import { ohmyuiToast } from './toast.js';

/** Renders the container and returns queries inside its host element. */
function renderContainer(
  props: OhmyuiToastContainerProps = {},
  locale: 'en' | 'it' = 'en',
) {
  const { container } = render(
    <OhmyuiI18nProvider locale={locale}>
      <OhmyuiToastContainer {...props} />
    </OhmyuiI18nProvider>,
  );
  const host = container.querySelector('ohmyui-toast-container') as HTMLElement;
  const queryAll = (selector: string) =>
    Array.from(host.querySelectorAll<HTMLElement>(selector));
  return {
    queryAll,
    texts: (selector: string) =>
      queryAll(selector).map((element) => element.textContent),
  };
}

describe('ToastContainer', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    cleanup();
    toastStore.clear();
    vi.useRealTimers();
  });

  it('should render no stack without toasts, and both live regions', () => {
    const { queryAll } = renderContainer();
    expect(queryAll('.ohmyui-toast-container__region').length).toBe(0);
    expect(
      queryAll('.ohmyui-toast-container__announcer').map((region) =>
        region.getAttribute('aria-live'),
      ),
    ).toEqual(['polite', 'assertive']);
  });

  it('should render a stack for each position in use, in one labeled region', () => {
    const { queryAll, texts } = renderContainer();
    act(() => {
      ohmyuiToast.show('One');
      ohmyuiToast.show('Two');
      ohmyuiToast.show('Three', 'info', { position: 'bottom-center' });
    });
    const [region, ...others] = queryAll('.ohmyui-toast-container__region');
    expect(others.length).toBe(0);
    expect(region.getAttribute('role')).toBe('region');
    expect(region.getAttribute('aria-label')).toBe('Notifications');
    expect(
      queryAll('.ohmyui-toast-container__stack').map(
        (stack) => stack.className,
      ),
    ).toEqual([
      'ohmyui-toast-container__stack ohmyui-toast-container__stack--top-right',
      'ohmyui-toast-container__stack ohmyui-toast-container__stack--bottom-center',
    ]);
    expect(
      texts('.ohmyui-toast-container__stack--top-right .ohmyui-toast__message'),
    ).toEqual(['One', 'Two']);
  });

  it('should show the toasts that came before it', () => {
    ohmyuiToast.success('Early');
    const { texts } = renderContainer();
    expect(texts('.ohmyui-toast__message')).toEqual(['Early']);
  });

  it('should remove a closed toast and its empty stack after the exit', () => {
    const { queryAll } = renderContainer();
    act(() => {
      ohmyuiToast.dismiss(ohmyuiToast.show('One'));
    });
    expect(queryAll('.ohmyui-toast-item--leaving').length).toBe(1);
    act(() => {
      vi.advanceTimersByTime(350);
    });
    expect(queryAll('.ohmyui-toast-container__region').length).toBe(0);
  });

  it('should set the defaults of the toasts with its props', () => {
    renderContainer({
      duration: 2000,
      errorDuration: 9000,
      position: 'bottom-center',
      maxPerPosition: 2,
    });
    act(() => {
      ohmyuiToast.show('One');
      ohmyuiToast.error('Two');
      ohmyuiToast.show('Three');
    });
    const position = 'bottom-center';
    expect(toastStore.toasts).toMatchObject([
      { message: 'One', duration: 2000, position, leaving: true },
      { message: 'Two', duration: 9000, position, leaving: false },
      { message: 'Three', duration: 2000, position, leaving: false },
    ]);
    cleanup();
    ohmyuiToast.show('Four');
    expect(toastStore.toasts.at(-1)).toMatchObject({
      duration: 4000,
      position: 'top-right',
    });
  });

  it('should read errors and warnings at once and the others politely', () => {
    const { queryAll } = renderContainer();
    act(() => {
      ohmyuiToast.success('Your changes are saved.', { title: 'Saved' });
      ohmyuiToast.error('The file is too large.', { title: 'Upload failed!' });
      ohmyuiToast.warning('Disk almost full.');
      ohmyuiToast.neutral('Synced.');
    });
    const [polite, urgent] = queryAll('.ohmyui-toast-container__announcer').map(
      (region) =>
        Array.from(region.querySelectorAll('p'), (text) => text.textContent),
    );
    expect(polite).toEqual([
      'Success: Saved. Your changes are saved.',
      'Notification: Synced.',
    ]);
    expect(urgent).toEqual([
      'Error: Upload failed! The file is too large.',
      'Warning: Disk almost full.',
    ]);
  });

  it('should use the texts of the current language', () => {
    const { queryAll, texts } = renderContainer({}, 'it');
    act(() => {
      ohmyuiToast.info('Nuova versione disponibile.');
    });
    expect(
      queryAll('.ohmyui-toast-container__region')[0].getAttribute('aria-label'),
    ).toBe('Notifiche');
    expect(texts('.ohmyui-toast-container__announcer p')).toEqual([
      'Informazione: Nuova versione disponibile.',
    ]);
  });

  it('should render no toast on the server', () => {
    ohmyuiToast.success('Saved');
    expect(renderToString(<OhmyuiToastContainer />)).not.toContain('Saved');
  });
});
