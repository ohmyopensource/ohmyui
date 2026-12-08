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
 * @file qr-code.spec.ts
 * @description Unit tests of the QR code encoder and of QrCodeComponent: the
 * modules, the versions and the levels, the shapes, the logo, the name of
 * the image, the frame, the download, the copy and the texts.
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OhmyuiI18n } from '../i18n/i18n';
import { encodeQr, qrByteCapacity } from './qr-encode';
import { qrLogoMinVersion, qrPaths } from './qr-paths';
import { QrCodeComponent } from './qr-code';

/** "OhMyUI!" at level M, as written by an independent encoder. */
const reference = [
  '#######.#...#.#######',
  '#.....#.#####.#.....#',
  '#.###.#.#.###.#.###.#',
  '#.###.#..#.##.#.###.#',
  '#.###.#.##.##.#.###.#',
  '#.....#..##...#.....#',
  '#######.#.#.#.#######',
  '.........#...........',
  '#..#########.#..#.###',
  '##.###.#..####..#....',
  '.####.###.###..#.####',
  '#...##..###.#####.###',
  '.##..###.#.########..',
  '........###.###.##.##',
  '#######.##.#...####..',
  '#.....#.#.....######.',
  '#.###.#.###..####..##',
  '#.###.#.#...###.##...',
  '#.###.#..#####..#.###',
  '#.....#..####..#.####',
  '#######.#.#.##..###..',
];

describe('encodeQr', () => {
  it('should encode a text as the standard says', () => {
    const matrix = encodeQr('OhMyUI!', 'M');
    expect(matrix?.version).toBe(1);
    expect(matrix?.mask).toBe(6);
    const rows = matrix?.modules.map((row) =>
      row.map((dark) => (dark ? '#' : '.')).join(''),
    );
    expect(rows).toEqual(reference);
  });

  it('should pick the smallest version that holds the text', () => {
    expect([qrByteCapacity(1, 'L'), qrByteCapacity(1, 'H')]).toEqual([17, 7]);
    expect(encodeQr('a'.repeat(17), 'L')?.version).toBe(1);
    expect(encodeQr('a'.repeat(18), 'L')?.version).toBe(2);
    const big = encodeQr('a'.repeat(2953), 'L');
    expect([big?.version, big?.size]).toEqual([40, 177]);
    expect(encodeQr('a'.repeat(2954), 'L')).toBeNull();
    // Non-ASCII characters take more than one byte in UTF-8.
    expect(encodeQr('è'.repeat(8), 'L')?.version).toBe(1);
    expect(encodeQr('è'.repeat(9), 'L')?.version).toBe(2);
  });

  it('should draw the modules in the chosen shapes', () => {
    const matrix = encodeQr('https://ohmyopensource.org', 'M');
    if (!matrix) throw new Error('No matrix');
    const square = qrPaths(matrix, 'square', 'square');
    expect(square.extent).toBe(matrix.size + 8);
    expect(square.modules).not.toContain('a');
    expect(qrPaths(matrix, 'dots', 'circle').modules).toContain('a0.4');
    expect(qrPaths(matrix, 'rounded', 'rounded').eyes).toContain('a2.25');
    const logo = qrPaths(matrix, 'square', 'square', 0.2).logo;
    expect(logo?.size).toBeCloseTo(matrix.size * 0.2);
  });

  it('should keep the logo inside the fixed patterns', () => {
    expect([0, 0.2, 0.3].map(qrLogoMinVersion)).toEqual([1, 2, 3]);
    const matrix = encodeQr('ohmyui', 'H', undefined, qrLogoMinVersion(0.3));
    if (!matrix) throw new Error('No matrix');
    expect(matrix.version).toBe(3);
    const { logo } = qrPaths(matrix, 'square', 'square', 0.3);
    // Columns 0 to 8 hold the timing pattern and the format information.
    expect((logo?.x ?? 0) - 4 - 0.5).toBeGreaterThanOrEqual(9);
  });
});

describe('QrCodeComponent', () => {
  let fixture: ComponentFixture<QrCodeComponent>;

  function query<T extends Element = HTMLElement>(selector: string): T {
    return fixture.nativeElement.querySelector(selector);
  }

  function set(inputs: Record<string, unknown>): void {
    for (const [name, value] of Object.entries(inputs)) {
      fixture.componentRef.setInput(name, value);
    }
    fixture.detectChanges();
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [QrCodeComponent],
    }).compileComponents();
    fixture = TestBed.createComponent(QrCodeComponent);
    set({ value: 'https://ohmyopensource.org' });
  });

  afterEach(() => {
    vi.restoreAllMocks();
    TestBed.inject(OhmyuiI18n).setLocale('en');
  });

  it('should draw the code as an image named after its text', () => {
    const svg = query<SVGSVGElement>('svg');
    expect(svg.getAttribute('role')).toBe('img');
    expect(svg.getAttribute('aria-label')).toBe(
      'QR code: https://ohmyopensource.org',
    );
    expect(svg.getAttribute('viewBox')).toBe('0 0 33 33');
    expect(query('.ohmyui-qr-code__modules').getAttribute('d')).toMatch(/^M/);
    set({ ariaLabel: 'Website of OhMyOpenSource' });
    expect(svg.getAttribute('aria-label')).toBe('Website of OhMyOpenSource');
  });

  it('should raise the error correction to H under a logo', () => {
    expect(fixture.componentInstance.matrix?.errorCorrection).toBe('M');
    set({ logo: 'logo.svg' });
    expect(fixture.componentInstance.matrix?.errorCorrection).toBe('H');
    const image = query('image');
    expect(image.getAttribute('href')).toBe('logo.svg');
    const size = fixture.componentInstance.matrix?.size ?? 0;
    expect(Number(image.getAttribute('width'))).toBeCloseTo(size * 0.2);
  });

  it('should apply the color, the size, the colored parts and the frame', () => {
    const figure = query('figure');
    expect(figure.classList).toContain('ohmyui-qr-code--framed');
    expect(figure.classList).toContain('ohmyui-qr-code--colored-eyes');
    set({ variant: 'success', size: 'lg', colored: 'all', framed: false });
    expect(figure.classList).toContain('ohmyui-qr-code--success');
    expect(figure.classList).toContain('ohmyui-qr-code--lg');
    expect(figure.classList).toContain('ohmyui-qr-code--colored-all');
    expect(figure.classList).not.toContain('ohmyui-qr-code--framed');
  });

  it('should say when the text does not fit', () => {
    set({ value: 'a'.repeat(3000) });
    expect(query('svg')).toBeNull();
    expect(query('.ohmyui-qr-code__error').textContent?.trim()).toBe(
      'The text is too long for a QR code.',
    );
    set({ value: '' });
    expect(query('.ohmyui-qr-code__error')).toBeNull();
  });

  it('should show the caption and the buttons only when asked', () => {
    expect(query('figcaption')).toBeNull();
    expect(query('ohmyui-button')).toBeNull();
    set({ caption: 'Scan to visit', downloadable: true, copyable: true });
    expect(query('figcaption').textContent?.trim()).toBe('Scan to visit');
    const labels = Array.from(
      fixture.nativeElement.querySelectorAll('ohmyui-button button'),
      (b: HTMLElement) => b.textContent?.trim(),
    );
    expect(labels).toEqual(['Download', 'Copy']);
  });

  it('should download the code as a file', async () => {
    const create = vi.fn(() => 'blob:qr');
    const revoke = vi.fn();
    Object.assign(URL, { createObjectURL: create, revokeObjectURL: revoke });
    const click = vi
      .spyOn(HTMLAnchorElement.prototype, 'click')
      .mockImplementation(function (this: HTMLAnchorElement) {
        expect(this.download).toBe('ohmyui.svg');
        expect(this.href).toBe('blob:qr');
      });
    const formats: string[] = [];
    fixture.componentInstance.downloaded.subscribe((f) => formats.push(f));
    set({ downloadable: true, downloadFormat: 'svg', downloadName: 'ohmyui' });
    query<HTMLButtonElement>('ohmyui-button button').click();
    await vi.waitFor(() => expect(formats).toEqual(['svg']));
    expect(click).toHaveBeenCalledOnce();
    const svg = fixture.componentInstance.toSvg();
    expect(svg).toMatch(/^<svg xmlns="http:\/\/www.w3.org\/2000\/svg"/);
    expect(svg).toContain('fill-rule="evenodd"');
  });

  it('should copy the code and say whether it worked', async () => {
    set({ copyable: true });
    const button = () => query<HTMLButtonElement>('ohmyui-button button');
    button().click();
    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(query('[role="status"]').textContent).toBe(
        'The QR code could not be copied.',
      );
    });
    const write = vi.fn(() => Promise.resolve());
    const view = window as unknown as Record<string, unknown>;
    view['ClipboardItem'] = class {
      constructor(readonly items: Record<string, Promise<Blob>>) {}
    };
    Object.defineProperty(navigator, 'clipboard', {
      value: { write },
      configurable: true,
    });
    vi.spyOn(fixture.componentInstance, 'toBlob').mockResolvedValue(new Blob());
    let copies = 0;
    fixture.componentInstance.copied.subscribe(() => copies++);
    button().click();
    await vi.waitFor(() => expect(copies).toBe(1));
    fixture.detectChanges();
    expect(write).toHaveBeenCalledOnce();
    expect(query('[role="status"]').textContent).toBe('QR code copied');
    expect(button().textContent?.trim()).toBe('Copied');
    delete view['ClipboardItem'];
  });

  it('should use the current language', () => {
    set({ downloadable: true });
    TestBed.inject(OhmyuiI18n).setLocale('it');
    fixture.detectChanges();
    expect(query('svg').getAttribute('aria-label')).toBe(
      'Codice QR: https://ohmyopensource.org',
    );
    expect(query('ohmyui-button button').textContent?.trim()).toBe('Scarica');
  });
});
