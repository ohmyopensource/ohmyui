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
 * @file lightbox.spec.tsx
 * @description Unit tests of Lightbox: opening and closing, the focus and the
 * scroll of the page, the image and its announcement, the arrows, keys,
 * thumbnails and swipes, the image controlled by the application, the zoom, a
 * missing image, the texts and the ref.
 */

import { createRef, useState } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render } from '@testing-library/react';
import { OhmyuiI18nProvider } from '../i18n/i18n.js';
import {
  OhmyuiLightbox,
  type OhmyuiLightboxImage,
  type OhmyuiLightboxProps,
} from './lightbox.js';

const images: OhmyuiLightboxImage[] = [
  { src: '/a.jpg', alt: 'Library', caption: 'The library at night' },
  { src: '/b.jpg', alt: 'Lab', thumbnail: '/b-small.jpg' },
  { src: '/c.jpg', alt: 'Canteen' },
  { src: '/d.jpg', alt: 'Gym' },
];

/** A page with a button that opens the lightbox. */
function Page({ onVisibleChange, ...props }: OhmyuiLightboxProps) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className="opener" onClick={() => setOpen(true)}>
        Open
      </button>
      <OhmyuiLightbox
        images={images}
        defaultIndex={1}
        {...props}
        visible={open}
        onVisibleChange={(visible) => {
          setOpen(visible);
          onVisibleChange?.(visible);
        }}
      />
    </>
  );
}

/** Renders the page and returns functions that read and use the lightbox. */
function renderPage(
  props: OhmyuiLightboxProps = {},
  locale: 'en' | 'it' = 'en',
) {
  const ui = (next: OhmyuiLightboxProps) => (
    <OhmyuiI18nProvider locale={locale}>
      <Page {...next} />
    </OhmyuiI18nProvider>
  );
  const { container, rerender } = render(ui(props));
  const query = (selector: string) =>
    container.querySelector<HTMLElement>(selector) as HTMLElement;
  const queryAll = (selector: string) =>
    Array.from(container.querySelectorAll<HTMLButtonElement>(selector));
  const dialog = query('dialog') as HTMLDialogElement;
  const image = () => query('.ohmyui-lightbox__image') as HTMLImageElement;
  const stage = () => query('.ohmyui-lightbox__stage');
  const pointer = (type: string, x: number, target: HTMLElement) =>
    fireEvent(
      target,
      Object.assign(
        new MouseEvent(type, { clientX: x, clientY: 200, bubbles: true }),
        { pointerId: 1, pointerType: 'touch' },
      ),
    );
  return {
    query,
    queryAll,
    dialog,
    image,
    stage,
    open: () => {
      query('.opener').focus();
      fireEvent.click(query('.opener'));
    },
    load: () => fireEvent.load(image()),
    counter: () => query('.ohmyui-lightbox__counter').textContent,
    status: () => query('dialog > [role="status"]').textContent,
    key: (key: string) => fireEvent.keyDown(dialog, { key }),
    swipe: (from: number, to: number) => {
      pointer('pointerdown', from, stage());
      pointer('pointermove', to, stage());
      pointer('pointerup', to, stage());
    },
    tap: (target: HTMLElement) => {
      pointer('pointerdown', 100, target);
      pointer('pointerup', 100, target);
    },
    update: (next: OhmyuiLightboxProps) => rerender(ui(next)),
  };
}

describe('Lightbox', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  it('should open at an image and lock the page', () => {
    const onOpened = vi.fn();
    const { dialog, image, queryAll, counter, open } = renderPage({ onOpened });
    expect(dialog.hasAttribute('open')).toBe(false);
    expect(image()).toBeNull();
    open();
    expect(dialog.hasAttribute('open')).toBe(true);
    expect(dialog.getAttribute('aria-label')).toBe('Image viewer');
    expect(counter()).toBe('2 / 4');
    expect(image().alt).toBe('Lab');
    expect(onOpened).toHaveBeenCalledOnce();
    expect(document.body.style.overflow).toBe('hidden');
    const close = queryAll('.ohmyui-lightbox__actions button').at(-1);
    expect(document.activeElement).toBe(close);
  });

  it('should say the image after opening, and each new one', () => {
    const { status, open, key } = renderPage();
    open();
    expect(status()).toBe('');
    act(() => {
      vi.advanceTimersByTime(150);
    });
    expect(status()).toBe('Image 2 of 4: Lab');
    key('ArrowRight');
    expect(status()).toBe('Image 3 of 4: Canteen');
  });

  it('should close, give back the focus and the scroll', () => {
    const onClosed = vi.fn();
    const { query, queryAll, dialog, image, open, key, counter } = renderPage({
      onClosed,
    });
    open();
    key('End');
    const close = queryAll('.ohmyui-lightbox__actions button').at(-1);
    expect(close?.getAttribute('aria-label')).toBe('Close');
    fireEvent.click(close as HTMLButtonElement);
    expect(dialog.hasAttribute('open')).toBe(false);
    expect(image()).toBeNull();
    expect(onClosed).toHaveBeenCalledOnce();
    expect(document.activeElement).toBe(query('.opener'));
    expect(document.body.style.overflow).toBe('');
    // It starts again from the default image.
    open();
    expect(counter()).toBe('2 / 4');
  });

  it('should leave the closing to the application', () => {
    const onVisibleChange = vi.fn();
    const { container } = render(
      <OhmyuiLightbox
        images={images}
        visible
        onVisibleChange={onVisibleChange}
      />,
    );
    const dialog = container.querySelector('dialog') as HTMLDialogElement;
    // Escape in a browser.
    const cancel = new Event('cancel', { cancelable: true });
    fireEvent(dialog, cancel);
    expect(cancel.defaultPrevented).toBe(true);
    expect(onVisibleChange).toHaveBeenCalledExactlyOnceWith(false);
    expect(dialog.hasAttribute('open')).toBe(true);
    // The browser closed the dialog without asking.
    fireEvent(dialog, new Event('close'));
    expect(onVisibleChange).toHaveBeenCalledTimes(2);
  });

  it('should keep Escape and Tab from the elements around it', () => {
    const onKeyDown = vi.fn();
    const { container } = render(
      <div role="presentation" onKeyDown={onKeyDown}>
        <OhmyuiLightbox images={images} visible />
      </div>,
    );
    const dialog = container.querySelector('dialog') as HTMLDialogElement;
    fireEvent.keyDown(dialog, { key: 'Escape' });
    fireEvent.keyDown(dialog, { key: 'Tab' });
    expect(onKeyDown).not.toHaveBeenCalled();
    fireEvent.keyDown(dialog, { key: 'a' });
    expect(onKeyDown).toHaveBeenCalledOnce();
  });

  it('should close on a tap beside the image', () => {
    const { dialog, image, stage, open, load, tap } = renderPage();
    open();
    load();
    tap(image());
    expect(dialog.hasAttribute('open')).toBe(true);
    tap(stage());
    expect(dialog.hasAttribute('open')).toBe(false);
  });

  it('should move with the arrows, the keys and the thumbnails', () => {
    const onIndexChange = vi.fn();
    const { query, queryAll, counter, open, key } = renderPage({
      onIndexChange,
    });
    open();
    fireEvent.click(query('.ohmyui-lightbox__arrow--next'));
    expect(counter()).toBe('3 / 4');
    key('End');
    expect(counter()).toBe('4 / 4');
    key('ArrowRight');
    expect(counter()).toBe('1 / 4');
    expect(query('.ohmyui-lightbox__caption').textContent).toBe(
      'The library at night',
    );
    key('ArrowLeft');
    const thumbnails = queryAll('.ohmyui-lightbox__thumbnail');
    expect(thumbnails[3].getAttribute('aria-current')).toBe('true');
    expect(thumbnails[1].getAttribute('aria-label')).toBe('Show image 2');
    expect(thumbnails[1].querySelector('img')?.getAttribute('src')).toBe(
      '/b-small.jpg',
    );
    fireEvent.click(thumbnails[2]);
    expect(counter()).toBe('3 / 4');
    expect(onIndexChange.mock.calls).toEqual([[2], [3], [0], [3], [2]]);
  });

  it('should stop at the ends without loop', () => {
    const { query, counter, open, key } = renderPage({ loop: false });
    open();
    key('Home');
    const previous = query('.ohmyui-lightbox__arrow--previous');
    expect((previous as HTMLButtonElement).disabled).toBe(true);
    key('ArrowLeft');
    expect(counter()).toBe('1 / 4');
  });

  it('should show the image of the application', () => {
    const onIndexChange = vi.fn();
    const { counter, open, key, update } = renderPage({
      index: 3,
      onIndexChange,
    });
    open();
    expect(counter()).toBe('4 / 4');
    key('ArrowLeft');
    expect(onIndexChange).toHaveBeenCalledExactlyOnceWith(2);
    expect(counter()).toBe('4 / 4');
    update({ index: 2 });
    expect(counter()).toBe('3 / 4');
    update({ index: 2, images: images.slice(0, 2) });
    expect(counter()).toBe('2 / 2');
    update({ index: 2, images: [] });
    expect(document.body.style.overflow).toBe('');
  });

  it('should change image with a swipe', () => {
    const { counter, open, swipe } = renderPage();
    open();
    swipe(300, 200);
    expect(counter()).toBe('3 / 4');
    swipe(200, 290);
    expect(counter()).toBe('2 / 4');
  });

  it('should zoom with the buttons, the keys and a double tap', () => {
    const { image, stage, queryAll, open, load, key, tap } = renderPage();
    open();
    const [zoomOut, zoomIn] = queryAll('.ohmyui-lightbox__actions button');
    expect(zoomIn.disabled).toBe(true);
    key('+');
    expect(image().style.transform).toContain('scale(1)');
    load();
    expect(zoomIn.disabled).toBe(false);
    expect(zoomOut.disabled).toBe(true);
    fireEvent.click(zoomIn);
    expect(image().style.transform).toContain('scale(1.5)');
    expect(stage().className).toBe(
      'ohmyui-lightbox__stage ohmyui-lightbox__stage--zoomable ohmyui-lightbox__stage--zoomed',
    );
    key('+');
    expect(image().style.transform).toContain('scale(2.25)');
    key('0');
    expect(image().style.transform).toContain('scale(1)');
    tap(image());
    tap(image());
    expect(image().style.transform).toContain('scale(2)');
    key('ArrowRight');
    expect(image().style.transform).toContain('scale(1)');
    expect(zoomIn.disabled).toBe(true);
  });

  it('should show only the image without the other controls', () => {
    const { query, queryAll, open } = renderPage({
      images: images.slice(1, 2),
      zoomable: false,
    });
    open();
    expect(queryAll('dialog button')).toHaveLength(1);
    expect(query('.ohmyui-lightbox__footer')).toBeNull();
  });

  it('should say when an image cannot load', () => {
    const { query, image, open } = renderPage();
    open();
    expect(query('ohmyui-spinner.ohmyui-lightbox__spinner')).not.toBeNull();
    fireEvent.error(image());
    expect(query('.ohmyui-lightbox__error').textContent).toBe(
      'Image not available',
    );
    expect(query('ohmyui-spinner')).toBeNull();
  });

  it('should use the texts of the current language and set the ref', () => {
    const ref = createRef<HTMLDialogElement>();
    const { query, dialog, open } = renderPage({ ref }, 'it');
    expect(ref.current).toBe(dialog);
    open();
    expect(dialog.getAttribute('aria-label')).toBe(
      'Visualizzatore di immagini',
    );
    expect(
      query('.ohmyui-lightbox__arrow--next').getAttribute('aria-label'),
    ).toBe('Immagine successiva');
  });
});
