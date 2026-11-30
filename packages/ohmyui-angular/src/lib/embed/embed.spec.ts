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
 * @file embed.spec.ts
 * @description Unit tests of EmbedComponent: the iframe and its attributes,
 * loading, the addresses that are not embedded, a page that cannot load,
 * the sandbox levels, the permissions, a new iframe when they change, the
 * server, the height, the classes and the texts.
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { PLATFORM_ID } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EmbedComponent } from './embed';
import { OhmyuiI18n } from '../i18n/i18n';

const MAP = 'https://maps.example.com/embed?city=rome';

describe('EmbedComponent', () => {
  let fixture: ComponentFixture<EmbedComponent>;
  let component: EmbedComponent;

  function query<T extends HTMLElement = HTMLElement>(selector: string): T {
    return fixture.nativeElement.querySelector(selector) as T;
  }

  function frame(): HTMLIFrameElement {
    return query('iframe');
  }

  function set(inputs: Record<string, unknown>): void {
    for (const [name, value] of Object.entries(inputs)) {
      fixture.componentRef.setInput(name, value);
    }
    fixture.detectChanges();
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EmbedComponent],
    }).compileComponents();
    fixture = TestBed.createComponent(EmbedComponent);
    component = fixture.componentInstance;
    set({ src: MAP, title: 'Map of Rome' });
  });

  it('should render a titled, sandboxed iframe that loads lazily', () => {
    expect(frame().getAttribute('src')).toBe(MAP);
    expect(frame().title).toBe('Map of Rome');
    expect(frame().getAttribute('sandbox')).toBe(
      'allow-same-origin allow-scripts',
    );
    expect(frame().getAttribute('allow')).toBe('fullscreen');
    expect(frame().hasAttribute('allowfullscreen')).toBe(true);
    expect(frame().getAttribute('loading')).toBe('lazy');
    expect(frame().getAttribute('referrerpolicy')).toBe(
      'strict-origin-when-cross-origin',
    );
    expect(fixture.nativeElement.getAttribute('title')).toBeNull();
  });

  it('should show a spinner until the page has loaded', () => {
    let loaded = 0;
    component.loaded.subscribe(() => loaded++);
    const overlay = query('.ohmyui-embed__overlay');
    expect(overlay.getAttribute('aria-hidden')).toBe('true');
    expect(overlay.textContent?.trim()).toBe('Loading content');
    frame().dispatchEvent(new Event('load'));
    fixture.detectChanges();
    expect(loaded).toBe(1);
    expect(query('.ohmyui-embed__overlay')).toBeNull();
    expect(query('.ohmyui-embed').classList).toContain('ohmyui-embed--loaded');
  });

  it('should not embed addresses other than http and https', () => {
    for (const src of ['javascript:alert(1)', 'data:text/html,hi', '']) {
      set({ src });
      expect(frame()).toBeNull();
      expect(query('.ohmyui-embed__text').textContent?.trim()).toBe(
        'This content could not be loaded.',
      );
      expect(query('.ohmyui-embed__link')).toBeNull();
    }
  });

  it('should offer a link when the page cannot load', () => {
    let failed = 0;
    component.failed.subscribe(() => failed++);
    frame().dispatchEvent(new Event('error'));
    fixture.detectChanges();
    expect(failed).toBe(1);
    expect(frame()).toBeNull();
    const link = query<HTMLAnchorElement>('.ohmyui-embed__link');
    expect(link.href).toBe(MAP);
    expect(link.target).toBe('_blank');
    expect(link.rel).toBe('noopener noreferrer');
    expect(link.textContent?.trim()).toBe('Open in a new tab');
    set({ errorMessage: 'The map is not available.' });
    expect(query('.ohmyui-embed__text').textContent?.trim()).toBe(
      'The map is not available.',
    );
  });

  it('should set the sandbox level and the permissions', () => {
    set({ sandbox: 'strict' });
    expect(frame().getAttribute('sandbox')).toBe('');
    set({ sandbox: 'forms' });
    expect(frame().getAttribute('sandbox')).toContain('allow-forms');
    set({ sandbox: 'none' });
    expect(frame().hasAttribute('sandbox')).toBe(false);
    set({
      allowCamera: true,
      allowMicrophone: true,
      allowAutoplay: true,
      allowFullscreen: false,
    });
    expect(frame().getAttribute('allow')).toBe('camera; microphone; autoplay');
    expect(frame().hasAttribute('allowfullscreen')).toBe(false);
  });

  it('should replace the iframe only when the browser must reload it', () => {
    const first = frame();
    set({ title: 'Map of Milan' });
    expect(frame()).toBe(first);
    expect(first.title).toBe('Map of Milan');
    set({ sandbox: 'popups' });
    expect(frame()).not.toBe(first);
    expect(fixture.nativeElement.querySelectorAll('iframe')).toHaveLength(1);
  });

  it('should not create the iframe on the server', () => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      imports: [EmbedComponent],
      providers: [{ provide: PLATFORM_ID, useValue: 'server' }],
    });
    fixture = TestBed.createComponent(EmbedComponent);
    set({ src: MAP });
    expect(frame()).toBeNull();
    expect(query('.ohmyui-embed').classList).toContain('ohmyui-embed--loading');
  });

  it('should use a fixed height instead of the aspect ratio', () => {
    set({ height: 240 });
    const element = query('.ohmyui-embed');
    expect(element.style.height).toBe('240px');
    expect(element.classList).toContain('ohmyui-embed--ratio-auto');
    expect(element.classList).toContain('ohmyui-embed--fixed');
  });

  it('should set the shape, the ratio and the frame', () => {
    set({ shape: 'square', ratio: '4/3', shadow: 'md', bordered: false });
    const classes = query('.ohmyui-embed').classList;
    expect(classes).toContain('ohmyui-embed--square');
    expect(classes).toContain('ohmyui-embed--ratio-4-3');
    expect(classes).toContain('ohmyui-embed--shadow-md');
    expect(classes).not.toContain('ohmyui-embed--bordered');
  });

  it('should use the texts of the current language', () => {
    TestBed.inject(OhmyuiI18n).setLocale('it');
    set({ title: '' });
    expect(frame().title).toBe('Contenuto incorporato');
    frame().dispatchEvent(new Event('error'));
    fixture.detectChanges();
    expect(query('.ohmyui-embed__text').textContent?.trim()).toBe(
      'Impossibile caricare questo contenuto.',
    );
    expect(query('.ohmyui-embed__link').textContent?.trim()).toBe(
      'Apri in una nuova scheda',
    );
  });
});
