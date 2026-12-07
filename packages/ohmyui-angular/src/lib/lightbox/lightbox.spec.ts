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
 * @file lightbox.spec.ts
 * @description Unit tests of LightboxComponent: opening and closing, the
 * focus and the scroll of the page, the image and its announcement, the
 * arrows, keys, thumbnails and swipes, the zoom, a missing image and the
 * texts in Italian.
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { Component, ViewChild } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OhmyuiI18n } from '../i18n/i18n';
import { LightboxComponent } from './lightbox';
import type { LightboxImage } from './lightbox';

const images: LightboxImage[] = [
  { src: '/a.jpg', alt: 'Library', caption: 'The library at night' },
  { src: '/b.jpg', alt: 'Lab', thumbnail: '/b-small.jpg' },
  { src: '/c.jpg', alt: 'Canteen' },
  { src: '/d.jpg', alt: 'Gym' },
];

@Component({
  standalone: true,
  imports: [LightboxComponent],
  template: `
    <button type="button" class="opener" (click)="box.open(1)">Open</button>
    <ohmyui-lightbox
      #box
      [images]="images"
      [loop]="loop"
      (visibleChange)="visible.push($event)"
      (indexChange)="indexes.push($event)"
    />
  `,
})
class HostComponent {
  @ViewChild('box', { static: true }) box!: LightboxComponent;
  images = images;
  loop = true;
  visible: boolean[] = [];
  indexes: number[] = [];
}

describe('LightboxComponent', () => {
  let fixture: ComponentFixture<HostComponent>;

  function query<T extends Element = HTMLElement>(selector: string): T {
    return fixture.nativeElement.querySelector(selector);
  }

  function all(selector: string): HTMLElement[] {
    return Array.from(fixture.nativeElement.querySelectorAll(selector));
  }

  function counter(): string {
    return query('.ohmyui-lightbox__counter')?.textContent?.trim() ?? '';
  }

  function key(name: string): void {
    query('dialog').dispatchEvent(
      new KeyboardEvent('keydown', { key: name, bubbles: true }),
    );
    fixture.detectChanges();
  }

  function pointer(
    type: string,
    x: number,
    target = '.ohmyui-lightbox__stage',
  ): void {
    const event = new MouseEvent(type, {
      clientX: x,
      clientY: 200,
      bubbles: true,
    });
    Object.defineProperty(event, 'pointerId', { value: 1 });
    Object.defineProperty(event, 'pointerType', { value: 'touch' });
    query(target).dispatchEvent(event);
    fixture.detectChanges();
  }

  function tap(target: string): void {
    pointer('pointerdown', 100, target);
    pointer('pointerup', 100, target);
  }

  async function open(): Promise<void> {
    query<HTMLButtonElement>('.opener').focus();
    query<HTMLButtonElement>('.opener').click();
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  }

  function load(): void {
    query('.ohmyui-lightbox__image').dispatchEvent(new Event('load'));
    fixture.detectChanges();
  }

  beforeEach(() => {
    fixture = TestBed.createComponent(HostComponent);
    document.body.appendChild(fixture.nativeElement);
    fixture.detectChanges();
  });

  afterEach(() => {
    fixture.componentInstance.box.close();
    fixture.nativeElement.remove();
    vi.useRealTimers();
    TestBed.inject(OhmyuiI18n).setLocale('en');
  });

  it('should open at an image and lock the page', async () => {
    const dialog = query<HTMLDialogElement>('dialog');
    expect(dialog.hasAttribute('open')).toBe(false);
    expect(query('.ohmyui-lightbox__image')).toBeNull();
    await open();
    expect(dialog.hasAttribute('open')).toBe(true);
    expect(dialog.getAttribute('aria-label')).toBe('Image viewer');
    expect(counter()).toBe('2 / 4');
    expect(query<HTMLImageElement>('.ohmyui-lightbox__image').alt).toBe('Lab');
    expect(fixture.componentInstance.visible).toEqual([true]);
    expect(fixture.componentInstance.indexes).toEqual([1]);
    expect(document.body.style.overflow).toBe('hidden');
  });

  it('should say the image after opening', async () => {
    vi.useFakeTimers();
    await open();
    vi.advanceTimersByTime(200);
    fixture.detectChanges();
    expect(query('[role="status"]').textContent).toBe('Image 2 of 4: Lab');
  });

  it('should close, give back the focus and the scroll', async () => {
    await open();
    const closed = vi.fn();
    fixture.componentInstance.box.closed.subscribe(closed);
    const close = all('.ohmyui-lightbox__actions button').at(-1);
    expect(close?.getAttribute('aria-label')).toBe('Close');
    close?.click();
    query('dialog').dispatchEvent(new Event('close'));
    fixture.detectChanges();
    expect(query('dialog').hasAttribute('open')).toBe(false);
    expect(query('.ohmyui-lightbox__image')).toBeNull();
    expect(closed).toHaveBeenCalledTimes(1);
    expect(fixture.componentInstance.visible).toEqual([true, false]);
    expect(document.activeElement).toBe(query('.opener'));
    expect(document.body.style.overflow).toBe('');
  });

  it('should close on a tap beside the image', async () => {
    await open();
    load();
    tap('.ohmyui-lightbox__image');
    expect(fixture.componentInstance.box.active).toBe(true);
    tap('.ohmyui-lightbox__stage');
    query('dialog').dispatchEvent(new Event('close'));
    fixture.detectChanges();
    expect(fixture.componentInstance.box.active).toBe(false);
  });

  it('should move with the arrows, the keys and the thumbnails', async () => {
    await open();
    query<HTMLButtonElement>('.ohmyui-lightbox__arrow--next').click();
    fixture.detectChanges();
    expect(counter()).toBe('3 / 4');
    expect(query('[role="status"]').textContent).toBe('Image 3 of 4: Canteen');
    key('End');
    expect(counter()).toBe('4 / 4');
    key('ArrowRight');
    expect(counter()).toBe('1 / 4');
    expect(query('.ohmyui-lightbox__caption').textContent).toBe(
      'The library at night',
    );
    key('ArrowLeft');
    expect(counter()).toBe('4 / 4');
    const thumbnails = all('.ohmyui-lightbox__thumbnail');
    expect(thumbnails[3].getAttribute('aria-current')).toBe('true');
    expect(thumbnails[1].getAttribute('aria-label')).toBe('Show image 2');
    expect(thumbnails[1].querySelector('img')?.getAttribute('src')).toBe(
      '/b-small.jpg',
    );
    thumbnails[2].click();
    fixture.detectChanges();
    expect(counter()).toBe('3 / 4');
    expect(fixture.componentInstance.indexes).toEqual([1, 2, 3, 0, 3, 2]);
  });

  it('should stop at the ends without loop', async () => {
    fixture.componentInstance.loop = false;
    fixture.detectChanges();
    await open();
    key('Home');
    expect(
      query<HTMLButtonElement>('.ohmyui-lightbox__arrow--previous').disabled,
    ).toBe(true);
    key('ArrowLeft');
    expect(counter()).toBe('1 / 4');
  });

  it('should change image with a swipe', async () => {
    await open();
    pointer('pointerdown', 300);
    pointer('pointermove', 200);
    expect(
      query<HTMLElement>('.ohmyui-lightbox__image').style.transform,
    ).toContain('translate3d(-100px');
    pointer('pointerup', 200);
    expect(counter()).toBe('3 / 4');
    pointer('pointerdown', 200);
    pointer('pointermove', 290);
    pointer('pointerup', 290);
    expect(counter()).toBe('2 / 4');
  });

  it('should zoom with the buttons, the keys and a double tap', async () => {
    await open();
    const [zoomOut, zoomIn] = all(
      '.ohmyui-lightbox__actions button',
    ) as HTMLButtonElement[];
    expect(zoomIn.disabled).toBe(true);
    load();
    expect(zoomIn.disabled).toBe(false);
    expect(zoomOut.disabled).toBe(true);
    zoomIn.click();
    fixture.detectChanges();
    const image = query<HTMLElement>('.ohmyui-lightbox__image');
    expect(image.style.transform).toContain('scale(1.5)');
    key('+');
    expect(image.style.transform).toContain('scale(2.25)');
    key('0');
    expect(image.style.transform).toContain('scale(1)');
    tap('.ohmyui-lightbox__image');
    tap('.ohmyui-lightbox__image');
    expect(image.style.transform).toContain('scale(2)');
    key('ArrowRight');
    expect(
      query<HTMLElement>('.ohmyui-lightbox__image').style.transform,
    ).toContain('scale(1)');
  });

  it('should say when an image cannot load', async () => {
    await open();
    query('.ohmyui-lightbox__image').dispatchEvent(new Event('error'));
    fixture.detectChanges();
    expect(query('.ohmyui-lightbox__error').textContent).toContain(
      'Image not available',
    );
    expect(query('ohmyui-spinner')).toBeNull();
  });

  it('should use the texts of the current language', async () => {
    TestBed.inject(OhmyuiI18n).setLocale('it');
    await open();
    expect(query('dialog').getAttribute('aria-label')).toBe(
      'Visualizzatore di immagini',
    );
    expect(
      query('.ohmyui-lightbox__arrow--next').getAttribute('aria-label'),
    ).toBe('Immagine successiva');
  });
});
