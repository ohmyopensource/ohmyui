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
 * @file speed-dial.spec.ts
 * @description Unit tests of SpeedDialComponent: the menu button and the
 * menu, opening with the mouse and the keyboard, the arrow keys, Escape, the
 * chosen action, closing from outside, the classes and the texts.
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LucideMail, LucidePhone, LucideShare } from '@lucide/angular';
import { OhmyuiI18n } from '../i18n/i18n';
import { SpeedDialComponent } from './speed-dial';
import type {
  SpeedDialAction,
  SpeedDialDirection,
  SpeedDialLabelSide,
} from './speed-dial';
import type { FabPlacement } from '../fab/fab';

const actions: SpeedDialAction[] = [
  { id: 'mail', label: 'Email', icon: LucideMail.icon },
  { id: 'call', label: 'Call', icon: LucidePhone.icon, disabled: true },
  { id: 'share', label: 'Share', icon: LucideShare.icon },
];

@Component({
  standalone: true,
  imports: [SpeedDialComponent],
  template: `
    <button id="outside">Outside</button>
    <ohmyui-speed-dial
      [actions]="actions"
      [expanded]="expanded()"
      [direction]="direction()"
      [placement]="placement()"
      [labelSide]="labelSide()"
      [showLabels]="showLabels()"
      (expandedChange)="expanded.set($event); changes.push($event)"
      (selected)="chosen.push($event)"
    />
  `,
})
class HostComponent {
  readonly actions = actions;
  readonly expanded = signal(false);
  readonly direction = signal<SpeedDialDirection>('up');
  readonly placement = signal<FabPlacement>('inline');
  readonly labelSide = signal<SpeedDialLabelSide>('auto');
  readonly showLabels = signal(true);
  readonly changes: boolean[] = [];
  readonly chosen: SpeedDialAction[] = [];
}

describe('SpeedDialComponent', () => {
  let fixture: ComponentFixture<HostComponent>;
  let host: HostComponent;

  function query<T extends HTMLElement = HTMLElement>(selector: string): T {
    return fixture.nativeElement.querySelector(selector) as T;
  }

  function trigger(): HTMLButtonElement {
    return query<HTMLButtonElement>('.ohmyui-fab');
  }

  function menu(): HTMLElement {
    return query('[role="menu"]');
  }

  function items(): HTMLButtonElement[] {
    return Array.from(
      fixture.nativeElement.querySelectorAll('[role="menuitem"]'),
    );
  }

  function root(): HTMLElement {
    return query('.ohmyui-speed-dial');
  }

  function key(target: HTMLElement, name: string): void {
    target.dispatchEvent(
      new KeyboardEvent('keydown', { key: name, bubbles: true }),
    );
    fixture.detectChanges();
  }

  function keyboardClick(target: HTMLElement): void {
    target.focus();
    target.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 0 }));
    fixture.detectChanges();
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HostComponent],
    }).compileComponents();
    fixture = TestBed.createComponent(HostComponent);
    host = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should render a menu button and a closed menu', () => {
    expect(trigger().textContent?.trim()).toBe('Actions');
    expect(trigger().getAttribute('aria-haspopup')).toBe('menu');
    expect(trigger().getAttribute('aria-expanded')).toBe('false');
    expect(trigger().getAttribute('aria-controls')).toBe(menu().id);
    expect(menu().getAttribute('aria-label')).toBe('Actions');
    expect(menu().hasAttribute('inert')).toBe(true);
    expect(items().map((i) => i.textContent?.trim())).toEqual([
      'Email',
      'Call',
      'Share',
    ]);
    expect(items().every((i) => i.tabIndex === -1)).toBe(true);
    expect(items()[1].getAttribute('aria-disabled')).toBe('true');
  });

  it('should open and close with a click, keeping the focus', () => {
    trigger().focus();
    trigger().dispatchEvent(
      new MouseEvent('click', { bubbles: true, detail: 1 }),
    );
    fixture.detectChanges();
    expect(trigger().getAttribute('aria-expanded')).toBe('true');
    expect(menu().hasAttribute('inert')).toBe(false);
    expect(root().classList).toContain('ohmyui-speed-dial--expanded');
    expect(document.activeElement).toBe(trigger());
    trigger().click();
    fixture.detectChanges();
    expect(trigger().getAttribute('aria-expanded')).toBe('false');
    expect(host.changes).toEqual([true, false]);
  });

  it('should open on the first action from the keyboard', () => {
    keyboardClick(trigger());
    expect(host.expanded()).toBe(true);
    expect(document.activeElement).toBe(items()[0]);
  });

  it('should move with the arrow keys and skip disabled actions', () => {
    trigger().focus();
    key(trigger(), 'ArrowUp');
    expect(document.activeElement).toBe(items()[0]);
    key(items()[0], 'ArrowUp');
    expect(document.activeElement).toBe(items()[2]);
    key(items()[2], 'ArrowUp');
    expect(document.activeElement).toBe(items()[2]);
    key(items()[2], 'Home');
    expect(document.activeElement).toBe(items()[0]);
    key(items()[0], 'End');
    expect(document.activeElement).toBe(items()[2]);
    key(items()[2], 'ArrowDown');
    expect(document.activeElement).toBe(items()[0]);
    key(items()[0], 'ArrowDown');
    expect(document.activeElement).toBe(trigger());
    expect(host.expanded()).toBe(true);
  });

  it('should use the keys of its direction', () => {
    host.direction.set('down');
    fixture.detectChanges();
    trigger().focus();
    key(trigger(), 'ArrowUp');
    expect(host.expanded()).toBe(false);
    key(trigger(), 'ArrowDown');
    expect(document.activeElement).toBe(items()[0]);
    host.direction.set('end');
    fixture.detectChanges();
    key(items()[0], 'ArrowRight');
    expect(document.activeElement).toBe(items()[2]);
  });

  it('should close with Escape and give the focus back', () => {
    keyboardClick(trigger());
    key(items()[0], 'Escape');
    expect(host.expanded()).toBe(false);
    expect(document.activeElement).toBe(trigger());
  });

  it('should close when Tab leaves an action', () => {
    keyboardClick(trigger());
    key(items()[0], 'Tab');
    expect(host.expanded()).toBe(false);
  });

  it('should emit the chosen action and close', () => {
    keyboardClick(trigger());
    items()[1].click();
    fixture.detectChanges();
    expect(host.chosen).toEqual([]);
    expect(host.expanded()).toBe(true);
    items()[2].click();
    fixture.detectChanges();
    expect(host.chosen.map((a) => a.id)).toEqual(['share']);
    expect(host.expanded()).toBe(false);
    expect(document.activeElement).toBe(trigger());
  });

  it('should close on a press outside and when the focus leaves', () => {
    host.expanded.set(true);
    fixture.detectChanges();
    items()[0].dispatchEvent(new Event('pointerdown', { bubbles: true }));
    expect(host.expanded()).toBe(true);
    query('#outside').dispatchEvent(
      new Event('pointerdown', { bubbles: true }),
    );
    fixture.detectChanges();
    expect(host.expanded()).toBe(false);
    keyboardClick(trigger());
    items()[0].dispatchEvent(
      new FocusEvent('focusout', {
        bubbles: true,
        relatedTarget: query('#outside'),
      }),
    );
    fixture.detectChanges();
    expect(host.expanded()).toBe(false);
  });

  it('should place the labels toward the middle of the viewport', () => {
    expect(root().classList).toContain('ohmyui-speed-dial--labels-start');
    host.placement.set('bottom-start');
    fixture.detectChanges();
    expect(root().classList).toContain('ohmyui-speed-dial--labels-end');
    host.labelSide.set('start');
    fixture.detectChanges();
    expect(root().classList).toContain('ohmyui-speed-dial--labels-start');
    expect(
      fixture.nativeElement
        .querySelector('ohmyui-speed-dial')
        .getAttribute('data-placement'),
    ).toBe('bottom-start');
  });

  it('should show the labels on hover only when asked or horizontal', () => {
    expect(root().classList).not.toContain('ohmyui-speed-dial--hover-labels');
    host.showLabels.set(false);
    fixture.detectChanges();
    expect(root().classList).toContain('ohmyui-speed-dial--hover-labels');
    host.showLabels.set(true);
    host.direction.set('start');
    fixture.detectChanges();
    expect(root().classList).toContain('ohmyui-speed-dial--hover-labels');
    expect(root().classList).not.toContain('ohmyui-speed-dial--labels-start');
  });

  it('should use the text of the current language', () => {
    TestBed.inject(OhmyuiI18n).setLocale('it');
    fixture.detectChanges();
    expect(trigger().textContent?.trim()).toBe('Azioni');
    expect(menu().getAttribute('aria-label')).toBe('Azioni');
    TestBed.inject(OhmyuiI18n).setLocale('en');
  });
});
