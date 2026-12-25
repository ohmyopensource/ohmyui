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
 * @file qr-image.spec.ts
 * @description Unit tests of the image of a QR code: the options, the colors,
 * the SVG document, the PNG image and the download. The canvas and the
 * addresses of the files are simulated.
 */

import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  downloadBlob,
  drawQrCode,
  qrColors,
  qrImageBlob,
  qrSvgText,
  type QrCodeOptions,
  type QrImage,
} from './qr-image.js';

const options: QrCodeOptions = {
  value: 'https://ohmyopensource.org',
  errorCorrection: 'M',
  moduleShape: 'square',
  eyeShape: 'square',
  logo: '',
  logoSize: 0.2,
};
const colors = { light: '#fff', modules: '#111', eyes: '#166897' };

/** Image of a code with some options. */
function imageOf(changes: Partial<QrCodeOptions> = {}): QrImage {
  const all = { ...options, ...changes };
  const code = drawQrCode(all);
  if (!code) throw new Error('No code');
  return { paths: code.paths, colors, logo: all.logo };
}

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe('drawQrCode', () => {
  it('should draw a text that fits', () => {
    const code = drawQrCode(options);
    expect(code?.matrix.errorCorrection).toBe('M');
    expect(code?.paths.extent).toBe(33);
    expect(code?.paths.logo).toBeNull();
    expect(drawQrCode({ ...options, value: '' })).toBeNull();
    expect(drawQrCode({ ...options, value: 'a'.repeat(3000) })).toBeNull();
  });

  it('should make room for a logo', () => {
    const code = drawQrCode({
      ...options,
      value: 'ohmyui',
      logo: 'logo.svg',
      logoSize: 0.9,
    });
    expect(code?.matrix.errorCorrection).toBe('H');
    expect(code?.matrix.version).toBe(3);
    expect(code?.paths.logo?.size).toBeCloseTo((code?.matrix.size ?? 0) * 0.3);
  });
});

describe('qrColors', () => {
  it('should read the colors of the elements', () => {
    const svg = document.createElement('div');
    svg.innerHTML =
      '<i class="ohmyui-qr-code__background"></i>' +
      '<i class="ohmyui-qr-code__modules"></i>';
    const fills = ['rgb(1, 2, 3)', 'none'];
    vi.spyOn(window, 'getComputedStyle').mockImplementation(
      () => ({ fill: fills.shift() }) as unknown as CSSStyleDeclaration,
    );
    expect(qrColors(svg)).toEqual({
      light: 'rgb(1, 2, 3)',
      modules: '#000000',
      eyes: '#000000',
    });
    expect(qrColors(null).light).toBe('#ffffff');
  });
});

describe('qrSvgText', () => {
  it('should write a standalone document with the colors', () => {
    const image = imageOf();
    const svg = qrSvgText(image);
    expect(svg).toMatch(/^<svg xmlns="http:\/\/www.w3.org\/2000\/svg"/);
    expect(svg).toContain('viewBox="0 0 33 33" width="264" height="264"');
    expect(svg).toContain(`<path d="${image.paths.modules}" fill="#111"/>`);
    expect(svg).toContain('fill="#166897" fill-rule="evenodd"');
    expect(svg).not.toContain('<image');
  });

  it('should escape the address of the logo', () => {
    const svg = qrSvgText(imageOf({ logo: '/logo?a=1&b="2"' }));
    expect(svg).toContain('<image href="/logo?a=1&amp;b=&quot;2&quot;"');
  });
});

describe('qrImageBlob', () => {
  it('should make an SVG file', async () => {
    const blob = await qrImageBlob(imageOf(), 'svg');
    expect(blob.type).toBe('image/svg+xml');
    expect(blob.size).toBe(qrSvgText(imageOf()).length);
  });

  it('should draw a PNG with whole pixels per module', async () => {
    vi.stubGlobal('Path2D', class {});
    const context = { scale: vi.fn(), fillRect: vi.fn(), fill: vi.fn() };
    const getContext = vi
      .spyOn(HTMLCanvasElement.prototype, 'getContext')
      .mockReturnValue(context as unknown as null);
    const png = new Blob(['png'], { type: 'image/png' });
    let side = 0;
    const toBlob = vi
      .spyOn(HTMLCanvasElement.prototype, 'toBlob')
      .mockImplementation(function (this: HTMLCanvasElement, callback) {
        side = this.width;
        callback(png);
      });
    expect(await qrImageBlob(imageOf(), 'png')).toBe(png);
    expect(side).toBe(33 * 32);
    expect(context.scale).toHaveBeenCalledExactlyOnceWith(32, 32);
    expect(context.fill).toHaveBeenCalledTimes(3);

    toBlob.mockImplementation((callback) => callback(null));
    await expect(qrImageBlob(imageOf(), 'png')).rejects.toThrow('PNG');
    getContext.mockReturnValue(null);
    await expect(qrImageBlob(imageOf(), 'png')).rejects.toThrow('Canvas');
  });
});

describe('downloadBlob', () => {
  it('should download the file, then free its address', () => {
    vi.useFakeTimers();
    const createObjectURL = vi.fn(() => 'blob:qr');
    const revokeObjectURL = vi.fn();
    Object.assign(URL, { createObjectURL, revokeObjectURL });
    let link = '';
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (
      this: HTMLAnchorElement,
    ) {
      link = `${this.href} ${this.download}`;
    });
    const blob = new Blob();
    downloadBlob(blob, 'ohmyui.svg');
    expect(createObjectURL).toHaveBeenCalledExactlyOnceWith(blob);
    expect(link).toBe('blob:qr ohmyui.svg');
    expect(revokeObjectURL).not.toHaveBeenCalled();
    vi.runAllTimers();
    expect(revokeObjectURL).toHaveBeenCalledExactlyOnceWith('blob:qr');
  });
});
