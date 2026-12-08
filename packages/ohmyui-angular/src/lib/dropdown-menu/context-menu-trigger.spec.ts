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
 * @file context-menu-trigger.spec.ts
 * @description Unit tests of ContextMenuTriggerDirective: the right click,
 * Shift with the right click, Shift+F10 and the Menu key, the long press,
 * the events of the same gesture, the focus that comes back, the value
 * returned with the chosen item, and the menu of the browser without a menu.
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DropdownMenuComponent } from './dropdown-menu';
import type {
  DropdownMenuItem,
  DropdownMenuSelectEvent,
} from './dropdown-menu';
import { ContextMenuTriggerDirective } from './context-menu-trigger';
import { DropdownMenuTriggerDirective } from './dropdown-menu-trigger';

const items: DropdownMenuItem[] = [
  { id: 'open', label: 'Open' },
  { id: 'rename', label: 'Rename' },
  { type: 'separator' },
  { id: 'delete', label: 'Delete', danger: true },
];

@Component({
  standalone: true,
  imports: [
    DropdownMenuComponent,
    ContextMenuTriggerDirective,
    DropdownMenuTriggerDirective,
  ],
  template: `
    <ul>
      <li
        id="report"
        tabindex="0"
        [ohmyuiContextMenu]="enabled() ? menu : null"
        [ohmyuiContextMenuData]="'report.pdf'"
      >
        report.pdf
      </li>
      <li id="photo" tabindex="0" [ohmyuiContextMenu]="menu">photo.png</li>
    </ul>
    <button
      id="trigger"
      type="button"
      [ohmyuiMenuTrigger]="menu"
      [ohmyuiMenuTriggerData]="'toolbar'"
    >
      Actions
    </button>
    <ohmyui-dropdown-menu
      #menu
      [items]="items"
      (selected)="events.push($event)"
      (opened)="log.push('opened')"
      (closed)="log.push('closed')"
    />
  `,
})
class HostComponent {
  readonly items = items;
  readonly enabled = signal(true);
  readonly events: DropdownMenuSelectEvent[] = [];
  readonly log: string[] = [];
}

describe('ContextMenuTriggerDirective', () => {
  let fixture: ComponentFixture<HostComponent>;
  let host: HostComponent;

  function query<T extends HTMLElement = HTMLElement>(selector: string): T {
    return fixture.nativeElement.querySelector(selector) as T;
  }

  function menu(): HTMLElement {
    return query('.ohmyui-menu');
  }

  function isOpen(): boolean {
    return query('#trigger').getAttribute('aria-expanded') === 'true';
  }

  function item(label: string): HTMLElement {
    return Array.from<HTMLElement>(
      fixture.nativeElement.querySelectorAll('[data-menu-item]'),
    ).find((el) => el.textContent?.trim() === label) as HTMLElement;
  }

  async function settle(): Promise<void> {
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  }

  /** Sends a `contextmenu` event, as a right click or the Menu key do. */
  function contextMenu(
    target: HTMLElement,
    init: MouseEventInit = {},
  ): MouseEvent {
    const event = new MouseEvent('contextmenu', {
      bubbles: true,
      cancelable: true,
      button: 2,
      clientX: 120,
      clientY: 80,
      ...init,
    });
    target.dispatchEvent(event);
    fixture.detectChanges();
    return event;
  }

  function key(target: HTMLElement, init: KeyboardEventInit): KeyboardEvent {
    const event = new KeyboardEvent('keydown', {
      bubbles: true,
      cancelable: true,
      ...init,
    });
    target.dispatchEvent(event);
    fixture.detectChanges();
    return event;
  }

  function pointer(
    target: HTMLElement,
    type: string,
    x = 50,
    y = 60,
    pointerType = 'touch',
  ): void {
    const event = new Event(type, { bubbles: true });
    Object.defineProperties(event, {
      pointerType: { value: pointerType },
      clientX: { value: x },
      clientY: { value: y },
    });
    target.dispatchEvent(event);
    fixture.detectChanges();
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HostComponent],
    }).compileComponents();
    fixture = TestBed.createComponent(HostComponent);
    host = fixture.componentInstance;
    fixture.detectChanges();
    // jsdom does not open popovers and keeps the focus out of a closed one:
    // the menus become plain elements, as they behave in a browser once open.
    for (const panel of fixture.nativeElement.querySelectorAll(
      '.ohmyui-menu',
    )) {
      panel.removeAttribute('popover');
    }
  });

  afterEach(() => {
    vi.useRealTimers();
    fixture.destroy();
  });

  it('should open at the pointer on a right click, with its value', async () => {
    const report = query('#report');
    report.focus();
    const event = contextMenu(report);
    await settle();
    expect(event.defaultPrevented).toBe(true);
    expect(isOpen()).toBe(true);
    expect(document.activeElement).toBe(menu());
    expect(menu().getAttribute('aria-labelledby')).toBeNull();
    item('Rename').click();
    await settle();
    expect(host.events).toEqual([
      { item: items[1], checked: null, context: 'report.pdf' },
    ]);
    expect(isOpen()).toBe(false);
    expect(document.activeElement).toBe(report);
  });

  it('should give the focus back to the element that had it', async () => {
    const photo = query('#photo');
    photo.focus();
    contextMenu(query('#report'));
    await settle();
    expect(document.activeElement).toBe(menu());
    key(menu(), { key: 'Escape' });
    expect(isOpen()).toBe(false);
    expect(document.activeElement).toBe(photo);
  });

  it('should move to a second right click and keep the menu of the browser with Shift', async () => {
    contextMenu(query('#report'));
    await settle();
    // The press of the second click closes the menu, then it opens again.
    pointer(query('#photo'), 'pointerdown', 300, 200, 'mouse');
    expect(isOpen()).toBe(false);
    contextMenu(query('#photo'), { clientX: 300, clientY: 200 });
    await settle();
    expect(isOpen()).toBe(true);
    expect(host.log).toEqual(['opened', 'closed', 'opened']);
    pointer(query('#photo'), 'pointerdown', 300, 200, 'mouse');
    const native = contextMenu(query('#photo'), { shiftKey: true });
    expect(native.defaultPrevented).toBe(false);
    expect(isOpen()).toBe(false);
  });

  it('should open below the focused element with Shift+F10 and the Menu key', async () => {
    const report = query('#report');
    report.focus();
    const shiftF10 = key(report, { key: 'F10', shiftKey: true });
    await settle();
    expect(shiftF10.defaultPrevented).toBe(true);
    expect(isOpen()).toBe(true);
    expect(document.activeElement).toBe(item('Open'));
    // Windows then sends a contextmenu event to the focused item.
    expect(contextMenu(item('Open')).defaultPrevented).toBe(true);
    expect(isOpen()).toBe(true);
    key(item('Open'), { key: 'Escape' });
    expect(document.activeElement).toBe(report);
    const menuKey = key(report, { key: 'ContextMenu' });
    await settle();
    expect(menuKey.defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(item('Open'));
    expect(key(report, { key: 'F10' }).defaultPrevented).toBe(false);
  });

  it('should open with a long press of a finger', async () => {
    vi.useFakeTimers();
    const report = query('#report');
    pointer(report, 'pointerdown');
    vi.advanceTimersByTime(300);
    expect(isOpen()).toBe(false);
    vi.advanceTimersByTime(250);
    fixture.detectChanges();
    expect(isOpen()).toBe(true);
    // Android then sends a contextmenu event for the same press.
    expect(contextMenu(report).defaultPrevented).toBe(true);
    expect(host.log).toEqual(['opened']);
  });

  it('should not open when the finger moves or lifts, or with the mouse', () => {
    vi.useFakeTimers();
    const report = query('#report');
    pointer(report, 'pointerdown');
    pointer(report, 'pointermove', 50, 80);
    vi.advanceTimersByTime(600);
    pointer(report, 'pointerdown');
    pointer(report, 'pointermove', 53, 64);
    pointer(report, 'pointerup');
    vi.advanceTimersByTime(600);
    pointer(report, 'pointerdown', 50, 60, 'mouse');
    vi.advanceTimersByTime(600);
    fixture.detectChanges();
    expect(isOpen()).toBe(false);
  });

  it('should leave the menu of the browser without a menu', () => {
    host.enabled.set(false);
    fixture.detectChanges();
    const report = query('#report');
    expect(contextMenu(report).defaultPrevented).toBe(false);
    expect(key(report, { key: 'ContextMenu' }).defaultPrevented).toBe(false);
    expect(isOpen()).toBe(false);
  });

  it('should return the value of a dropdown trigger', async () => {
    query('#trigger').dispatchEvent(
      new MouseEvent('click', { bubbles: true, detail: 0 }),
    );
    await settle();
    expect(menu().getAttribute('aria-labelledby')).toBe('trigger');
    item('Delete').click();
    await settle();
    expect(host.events).toEqual([
      { item: items[3], checked: null, context: 'toolbar' },
    ]);
    expect(document.activeElement).toBe(query('#trigger'));
  });
});
