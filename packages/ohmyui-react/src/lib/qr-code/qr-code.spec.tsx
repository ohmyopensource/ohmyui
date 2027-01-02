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
 * @file qr-code.spec.tsx
 * @description Unit tests of QrCode: the image and its name, the logo, the
 * classes, a text that is too long, the caption, the download, the copy, the
 * functions that export the code, the texts and the refs. The clipboard and
 * the addresses of the files are simulated.
 */

import { createRef } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render } from '@testing-library/react';
import { OhmyuiI18nProvider } from '../i18n/i18n.js';
import {
  OhmyuiQrCode,
  type OhmyuiQrCodeHandle,
  type OhmyuiQrCodeProps,
} from './qr-code.js';

const website = 'https://ohmyopensource.org';

/** Renders a code and returns functions that read its parts. */
function renderCode(props: OhmyuiQrCodeProps = {}, locale: 'en' | 'it' = 'en') {
  const ui = (next: OhmyuiQrCodeProps) => (
    <OhmyuiI18nProvider locale={locale}>
      <OhmyuiQrCode value={website} {...next} />
    </OhmyuiI18nProvider>
  );
  const { container, rerender } = render(ui(props));
  const query = (selector: string) =>
    container.querySelector<HTMLElement>(selector) as HTMLElement;
  const buttons = () =>
    Array.from(container.querySelectorAll<HTMLElement>('ohmyui-button button'));
  return {
    query,
    buttons,
    status: () => query('[role="status"]').textContent,
    /** Clicks a button and waits for its action. */
    click: (index: number) =>
      act(async () => {
        fireEvent.click(buttons()[index]);
      }),
    update: (next: OhmyuiQrCodeProps) => rerender(ui(next)),
  };
}

/** Simulates the addresses of the files and their download. */
function stubDownload(): string[] {
  const files: string[] = [];
  Object.assign(URL, {
    createObjectURL: (blob: Blob) => `blob:${blob.type}`,
    revokeObjectURL: vi.fn(),
  });
  vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (
    this: HTMLAnchorElement,
  ) {
    files.push(`${this.download} ${this.href}`);
  });
  return files;
}

describe('QrCode', () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    vi.useRealTimers();
    Reflect.deleteProperty(window.navigator, 'clipboard');
  });

  it('should draw the code as an image named after its text', () => {
    const { query, update } = renderCode();
    const svg = query('svg');
    expect(svg.getAttribute('role')).toBe('img');
    expect(svg.getAttribute('aria-label')).toBe(`QR code: ${website}`);
    expect(svg.getAttribute('viewBox')).toBe('0 0 33 33');
    expect(query('.ohmyui-qr-code__modules').getAttribute('d')).toMatch(/^M/);
    expect(query('.ohmyui-qr-code__eyes').getAttribute('fill-rule')).toBe(
      'evenodd',
    );
    update({ ariaLabel: 'Website of OhMyOpenSource' });
    expect(svg.getAttribute('aria-label')).toBe('Website of OhMyOpenSource');
  });

  it('should make room for a logo in a larger code', () => {
    const { query, update } = renderCode();
    expect(query('image')).toBeNull();
    update({ logo: 'logo.svg' });
    const image = query('image');
    expect(image.getAttribute('href')).toBe('logo.svg');
    // The error correction H needs version 4, with 33 modules on each side.
    expect(query('svg').getAttribute('viewBox')).toBe('0 0 41 41');
    expect(Number(image.getAttribute('width'))).toBeCloseTo(33 * 0.2);
  });

  it('should set the classes and the ref', () => {
    const ref = createRef<HTMLElement>();
    const { query, update } = renderCode({ ref });
    expect(ref.current).toBe(query('ohmyui-qr-code > figure'));
    expect(ref.current?.className).toBe(
      'ohmyui-qr-code ohmyui-qr-code--primary ohmyui-qr-code--md ohmyui-qr-code--colored-eyes ohmyui-qr-code--framed',
    );
    update({
      ref,
      variant: 'success',
      size: 'lg',
      colored: 'all',
      framed: false,
    });
    expect(ref.current?.className).toBe(
      'ohmyui-qr-code ohmyui-qr-code--success ohmyui-qr-code--lg ohmyui-qr-code--colored-all',
    );
  });

  it('should say when the text does not fit', () => {
    const { query, buttons, update } = renderCode({
      value: 'a'.repeat(3000),
      copyable: true,
    });
    expect(query('svg')).toBeNull();
    expect(buttons().length).toBe(0);
    expect(query('.ohmyui-qr-code__error').textContent).toBe(
      'The text is too long for a QR code.',
    );
    update({ value: '' });
    expect(query('.ohmyui-qr-code__error')).toBeNull();
    expect(query('svg')).toBeNull();
  });

  it('should show the caption and the buttons only when asked', () => {
    const { query, buttons, update } = renderCode();
    expect(query('figcaption')).toBeNull();
    expect(buttons().length).toBe(0);
    update({ caption: 'Scan to visit', downloadable: true, copyable: true });
    expect(query('figcaption').textContent).toBe('Scan to visit');
    expect(buttons().map(({ textContent }) => textContent?.trim())).toEqual([
      'Download',
      'Copy',
    ]);
  });

  it('should download the code as a file', async () => {
    const files = stubDownload();
    const onDownloaded = vi.fn();
    const { click, status } = renderCode({
      downloadable: true,
      downloadFormat: 'svg',
      downloadName: 'ohmyui',
      onDownloaded,
    });
    await click(0);
    expect(files).toEqual(['ohmyui.svg blob:image/svg+xml']);
    expect(onDownloaded).toHaveBeenCalledExactlyOnceWith('svg');
    expect(status()).toBe('');
  });

  it('should say when the download fails', async () => {
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
    const onDownloaded = vi.fn();
    const { click, status } = renderCode({ downloadable: true, onDownloaded });
    await click(0);
    expect(status()).toBe('The QR code could not be downloaded.');
    expect(onDownloaded).not.toHaveBeenCalled();
  });

  it('should copy the code and say whether it worked', async () => {
    // React waits for the end of an async act with the real setImmediate.
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
    const onCopied = vi.fn();
    const { buttons, click, status } = renderCode({ copyable: true, onCopied });
    await click(0);
    expect(status()).toBe('The QR code could not be copied.');
    // The browser waits for the image: here it never takes it.
    const write = vi.fn(() => Promise.resolve());
    vi.stubGlobal(
      'ClipboardItem',
      class {
        constructor(parts: Record<string, Promise<Blob>>) {
          parts['image/png'].catch(() => undefined);
        }
      },
    );
    Object.defineProperty(window.navigator, 'clipboard', {
      configurable: true,
      value: { write },
    });
    await click(0);
    expect(write).toHaveBeenCalledOnce();
    expect(onCopied).toHaveBeenCalledOnce();
    expect(status()).toBe('QR code copied');
    expect(buttons()[0].textContent?.trim()).toBe('Copied');
    act(() => {
      vi.advanceTimersByTime(2000);
    });
    expect(buttons()[0].textContent?.trim()).toBe('Copy');
  });

  it('should give the functions that export the code', async () => {
    const files = stubDownload();
    const handle = createRef<OhmyuiQrCodeHandle>();
    const { update } = renderCode({ handleRef: handle });
    const first = handle.current;
    expect(first?.toSvg()).toMatch(/^<svg xmlns="http:\/\/www.w3.org/);
    const blob = await first?.toBlob('svg');
    expect(blob?.type).toBe('image/svg+xml');
    await act(async () => {
      await first?.download('svg');
    });
    expect(files).toEqual(['qr-code.svg blob:image/svg+xml']);
    // The same functions follow the props.
    update({ handleRef: handle, value: '' });
    expect(handle.current).toBe(first);
    expect(first?.toSvg()).toBe('');
    await expect(first?.toBlob()).rejects.toThrow('No QR code');
  });

  it('should use the current language', () => {
    const { query, buttons } = renderCode({ downloadable: true }, 'it');
    expect(query('svg').getAttribute('aria-label')).toBe(
      `Codice QR: ${website}`,
    );
    expect(buttons()[0].textContent?.trim()).toBe('Scarica');
  });
});
