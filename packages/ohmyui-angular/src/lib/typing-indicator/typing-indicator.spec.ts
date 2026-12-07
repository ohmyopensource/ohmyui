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
 * @file typing-indicator.spec.ts
 * @description Unit tests of TypingIndicatorComponent: the dots and the text
 * in a live region, the texts for no name, one, two and more names in both
 * languages, the region that stays when nobody writes, the hidden text and
 * the classes.
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OhmyuiI18n } from '../i18n/i18n';
import { TypingIndicatorComponent } from './typing-indicator';

describe('TypingIndicatorComponent', () => {
  let fixture: ComponentFixture<TypingIndicatorComponent>;

  function region(): HTMLElement {
    return fixture.nativeElement.querySelector('.ohmyui-typing-indicator');
  }

  function text(): string {
    return region().textContent?.replace(/\s+/g, ' ').trim() ?? '';
  }

  function set(inputs: Record<string, unknown>): void {
    for (const [name, value] of Object.entries(inputs)) {
      fixture.componentRef.setInput(name, value);
    }
    fixture.detectChanges();
  }

  beforeEach(() => {
    fixture = TestBed.createComponent(TypingIndicatorComponent);
    fixture.detectChanges();
  });

  afterEach(() => {
    TestBed.inject(OhmyuiI18n).setLocale('en');
  });

  it('should show three hidden dots and the text in a live region', () => {
    expect(region().getAttribute('role')).toBe('status');
    const dots = region().querySelector('.ohmyui-typing-indicator__dots');
    expect(dots?.getAttribute('aria-hidden')).toBe('true');
    expect(dots?.children.length).toBe(3);
    expect(text()).toBe('Someone is typing');
  });

  it('should say who is writing', () => {
    set({ names: ['Luca'] });
    expect(text()).toBe('Luca is typing');
    set({ names: ['Luca', ' Anna '] });
    expect(text()).toBe('Luca and Anna are typing');
    set({ names: ['Luca', 'Anna', 'Marco'] });
    expect(text()).toBe('3 people are typing');
    set({ names: ['', ' '] });
    expect(text()).toBe('Someone is typing');
  });

  it('should say it in the language of the page', () => {
    TestBed.inject(OhmyuiI18n).setLocale('it');
    set({ names: ['Luca'] });
    expect(text()).toBe('Luca sta scrivendo');
    set({ names: ['Luca', 'Anna'] });
    expect(text()).toBe('Luca e Anna stanno scrivendo');
    set({ names: [] });
    expect(text()).toBe('Qualcuno sta scrivendo');
  });

  it('should keep an empty live region when nobody writes', () => {
    set({ active: false, names: ['Luca'] });
    expect(region().getAttribute('role')).toBe('status');
    expect(region().children.length).toBe(0);
    expect(text()).toBe('');
    set({ active: true });
    expect(text()).toBe('Luca is typing');
  });

  it('should hide the text visually and keep it for screen readers', () => {
    set({ showText: false, names: ['Luca'] });
    const label = region().querySelector('.ohmyui-typing-indicator__text');
    expect(label?.classList).toContain('ohmyui-typing-indicator__text--hidden');
    expect(text()).toBe('Luca is typing');
  });

  it('should set the classes of the look, color and size', () => {
    expect(region().classList).toContain('ohmyui-typing-indicator--bubble');
    expect(region().classList).toContain('ohmyui-typing-indicator--primary');
    expect(region().classList).toContain('ohmyui-typing-indicator--md');
    expect(region().classList).toContain('ohmyui-typing-indicator--active');
    set({ appearance: 'plain', variant: 'success', size: 'lg', active: false });
    expect(region().classList).toContain('ohmyui-typing-indicator--plain');
    expect(region().classList).toContain('ohmyui-typing-indicator--success');
    expect(region().classList).toContain('ohmyui-typing-indicator--lg');
    expect(region().classList).not.toContain('ohmyui-typing-indicator--active');
  });
});
