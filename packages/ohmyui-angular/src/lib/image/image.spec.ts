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
 * @file image.spec.ts
 * @description Unit tests of ImageComponent: loading, the loaded image, the
 * placeholder with and without a text alternative, the description and the
 * caption, the loading attributes, the classes and the texts.
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ImageComponent } from './image';
import { OhmyuiI18n } from '../i18n/i18n';

describe('ImageComponent', () => {
  let fixture: ComponentFixture<ImageComponent>;
  let component: ImageComponent;

  function query<T extends HTMLElement = HTMLElement>(selector: string): T {
    return fixture.nativeElement.querySelector(selector) as T;
  }

  function img(): HTMLImageElement {
    return query('img');
  }

  function set(inputs: Record<string, unknown>): void {
    for (const [name, value] of Object.entries(inputs)) {
      fixture.componentRef.setInput(name, value);
    }
    fixture.detectChanges();
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ImageComponent],
    }).compileComponents();
    fixture = TestBed.createComponent(ImageComponent);
    component = fixture.componentInstance;
    set({ src: 'photo.jpg', alt: 'A lake' });
  });

  it('should show a spinner while the image loads', () => {
    expect(img().getAttribute('src')).toBe('photo.jpg');
    expect(img().alt).toBe('A lake');
    expect(img().getAttribute('loading')).toBe('lazy');
    expect(img().getAttribute('decoding')).toBe('async');
    const overlay = query('.ohmyui-image__overlay');
    expect(overlay.getAttribute('aria-hidden')).toBe('true');
    expect(query('.ohmyui-image__spinner')).not.toBeNull();
    expect(query('.ohmyui-image').classList).toContain('ohmyui-image--loading');
  });

  it('should show the image once it has loaded', () => {
    let loaded = 0;
    component.loaded.subscribe(() => loaded++);
    img().dispatchEvent(new Event('load'));
    fixture.detectChanges();
    expect(loaded).toBe(1);
    expect(query('.ohmyui-image__overlay')).toBeNull();
    expect(query('.ohmyui-image').classList).toContain('ohmyui-image--loaded');
  });

  it('should replace an image that cannot load with a placeholder', () => {
    let failed = 0;
    component.failed.subscribe(() => failed++);
    img().dispatchEvent(new Event('error'));
    fixture.detectChanges();
    expect(failed).toBe(1);
    expect(img()).toBeNull();
    const placeholder = query('.ohmyui-image__placeholder');
    expect(placeholder.getAttribute('role')).toBe('img');
    expect(placeholder.getAttribute('aria-label')).toBe(
      'A lake, Image unavailable',
    );
    expect(placeholder.textContent?.trim()).toBe('Image unavailable');
    set({ src: 'other.jpg' });
    expect(img().getAttribute('src')).toBe('other.jpg');
    expect(query('.ohmyui-image__placeholder')).toBeNull();
  });

  it('should keep the placeholder of a decorative image silent', () => {
    set({ src: '', alt: '' });
    const placeholder = query('.ohmyui-image__placeholder');
    expect(placeholder.getAttribute('role')).toBeNull();
    expect(placeholder.getAttribute('aria-hidden')).toBe('true');
  });

  it('should link the description and make a captioned image a figure', () => {
    const figure = query('figure');
    expect(figure.getAttribute('role')).toBe('none');
    set({ description: 'A still lake', caption: 'Lago di Braies' });
    const description = query('.ohmyui-image__description');
    expect(description.textContent?.trim()).toBe('A still lake');
    expect(img().getAttribute('aria-describedby')).toBe(description.id);
    expect(figure.getAttribute('role')).toBeNull();
    expect(query('figcaption').textContent?.trim()).toBe('Lago di Braies');
  });

  it('should load eagerly and pass the intrinsic size', () => {
    set({ lazy: false, width: '800', height: '600' });
    expect(img().getAttribute('loading')).toBe('eager');
    expect(img().getAttribute('width')).toBe('800');
    expect(img().getAttribute('height')).toBe('600');
  });

  it('should set the shape, the ratio, the fit and the frame', () => {
    set({
      shape: 'circle',
      ratio: '3/2',
      fit: 'contain',
      shadow: 'lg',
      bordered: true,
    });
    const classes = query('.ohmyui-image').classList;
    expect(classes).toContain('ohmyui-image--circle');
    expect(classes).toContain('ohmyui-image--ratio-3-2');
    expect(classes).toContain('ohmyui-image--contain');
    expect(classes).toContain('ohmyui-image--shadow-lg');
    expect(classes).toContain('ohmyui-image--bordered');
  });

  it('should use the texts of the current language', () => {
    TestBed.inject(OhmyuiI18n).setLocale('it');
    set({ src: '' });
    expect(query('.ohmyui-image__placeholder-text').textContent?.trim()).toBe(
      'Immagine non disponibile',
    );
  });
});
