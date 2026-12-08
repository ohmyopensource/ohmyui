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
 * @file reactions.spec.ts
 * @description Unit tests of ReactionsComponent: the toolbar of toggle
 * buttons, the reaction emitted without changing the input, the counts, the
 * keyboard, the popover with the emoji to choose, the reactions only shown,
 * the focus kept when a reaction goes away and the classes.
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OhmyuiI18n } from '../i18n/i18n';
import { ReactionsComponent } from './reactions';
import type { Reaction, ReactionToggle } from './reactions';

describe('ReactionsComponent', () => {
  let fixture: ComponentFixture<ReactionsComponent>;
  let toggles: ReactionToggle[];

  const reactions: Reaction[] = [
    { emoji: '👍', count: 3, reacted: true, label: 'Luca, Anna and you' },
    { emoji: '❤️', count: 1 },
    { emoji: '😂', count: 0 },
  ];

  function root(): HTMLElement {
    return fixture.nativeElement.querySelector('.ohmyui-reactions');
  }

  function items(): HTMLElement[] {
    return Array.from(
      fixture.nativeElement.querySelectorAll('.ohmyui-reactions__item'),
    );
  }

  function add(): HTMLButtonElement {
    return fixture.nativeElement.querySelector('.ohmyui-reactions__add');
  }

  function options(): HTMLButtonElement[] {
    return Array.from(
      fixture.nativeElement.querySelectorAll('.ohmyui-reactions__option'),
    );
  }

  function set(inputs: Record<string, unknown>): void {
    for (const [name, value] of Object.entries(inputs)) {
      fixture.componentRef.setInput(name, value);
    }
    fixture.detectChanges();
  }

  function press(element: HTMLElement, key: string): void {
    element.dispatchEvent(
      new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }),
    );
    fixture.detectChanges();
  }

  beforeEach(() => {
    fixture = TestBed.createComponent(ReactionsComponent);
    document.body.appendChild(fixture.nativeElement);
    toggles = [];
    fixture.componentInstance.toggled.subscribe((t) => toggles.push(t));
    set({ reactions });
  });

  afterEach(() => {
    fixture.destroy();
    fixture.nativeElement.remove();
    TestBed.inject(OhmyuiI18n).setLocale('en');
  });

  it('should show the reactions as toggle buttons in a toolbar', () => {
    expect(root().getAttribute('role')).toBe('toolbar');
    expect(root().getAttribute('aria-label')).toBe('Reactions');
    const [thumbs, heart, plus] = items();
    expect(items().length).toBe(3);
    expect(thumbs.textContent?.replace(/\s+/g, ' ').trim()).toBe('👍 3');
    expect(thumbs.getAttribute('aria-pressed')).toBe('true');
    expect(thumbs.classList).toContain('ohmyui-reactions__item--reacted');
    expect(heart.getAttribute('aria-pressed')).toBe('false');
    expect(plus).toBe(add());
    expect(plus.getAttribute('aria-label')).toBe('Add a reaction');
    expect(plus.getAttribute('aria-haspopup')).toBe('dialog');
  });

  it('should emit the reaction and leave the input to the page', () => {
    items()[0].click();
    items()[1].click();
    fixture.detectChanges();
    expect(toggles).toEqual([
      { emoji: '👍', reacted: false },
      { emoji: '❤️', reacted: true },
    ]);
    expect(items()[0].getAttribute('aria-pressed')).toBe('true');
  });

  it('should write large counts short, in the language of the page', () => {
    set({ reactions: [{ emoji: '🎉', count: 1200 }] });
    expect(items()[0].textContent).toContain('1.2K');
    TestBed.inject(OhmyuiI18n).setLocale('it');
    fixture.componentRef.setInput('reactions', [{ emoji: '🎉', count: 1201 }]);
    fixture.detectChanges();
    expect(items()[0].textContent).toContain('1,2K');
    expect(root().getAttribute('aria-label')).toBe('Reazioni');
  });

  it('should be one Tab stop moved by the arrows, Home and End', () => {
    const tabbable = () => items().filter((item) => item.tabIndex === 0);
    expect(tabbable()).toEqual([items()[0]]);
    items()[0].focus();
    press(items()[0], 'ArrowRight');
    expect(document.activeElement).toBe(items()[1]);
    expect(tabbable()).toEqual([items()[1]]);
    press(items()[1], 'End');
    expect(document.activeElement).toBe(add());
    press(add(), 'ArrowRight');
    expect(document.activeElement).toBe(items()[0]);
    press(items()[0], 'ArrowLeft');
    expect(document.activeElement).toBe(add());
    press(add(), 'Home');
    expect(document.activeElement).toBe(items()[0]);
  });

  it('should open the emoji to choose and emit the chosen one', () => {
    add().click();
    fixture.detectChanges();
    expect(add().getAttribute('aria-expanded')).toBe('true');
    expect(options().map((option) => option.textContent?.trim())).toEqual([
      '👍',
      '❤️',
      '😂',
      '😮',
      '😢',
      '🙏',
    ]);
    expect(options()[0].getAttribute('aria-pressed')).toBe('true');
    expect(options()[3].getAttribute('aria-pressed')).toBe('false');
    // jsdom does not show popovers: their content cannot take the focus.
    fixture.nativeElement
      .querySelector('.ohmyui-popover')
      .removeAttribute('popover');
    options()[3].focus();
    press(options()[3], 'ArrowDown');
    expect(document.activeElement).toBe(options()[4]);
    options()[4].click();
    fixture.detectChanges();
    expect(toggles).toEqual([{ emoji: '😢', reacted: true }]);
    expect(add().getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(add());
    options()[0].click();
    expect(toggles[1]).toEqual({ emoji: '👍', reacted: false });
  });

  it('should only show the reactions when they are read-only', () => {
    set({ readonly: true });
    expect(root().getAttribute('role')).toBe('group');
    expect(fixture.nativeElement.querySelector('button')).toBeNull();
    expect(
      items().map((item) => item.textContent?.replace(/\s+/g, '')),
    ).toEqual(['👍3', '❤️1']);
  });

  it('should hide the add button without options or when not addable', () => {
    set({ addable: false });
    expect(add()).toBeNull();
    set({ addable: true, options: [] });
    expect(add()).toBeNull();
    expect(items().length).toBe(2);
  });

  it('should keep the focus in the toolbar when a reaction goes away', async () => {
    items()[1].focus();
    set({ reactions: [reactions[0]] });
    await fixture.whenStable();
    expect(items().length).toBe(2);
    expect(document.activeElement).toBe(add());
    expect(add().tabIndex).toBe(0);
  });

  it('should set the classes of the color and the size', () => {
    expect(root().classList).toContain('ohmyui-reactions--primary');
    expect(root().classList).toContain('ohmyui-reactions--md');
    set({ variant: 'error', size: 'sm' });
    expect(root().classList).toContain('ohmyui-reactions--error');
    expect(root().classList).toContain('ohmyui-reactions--sm');
  });
});
