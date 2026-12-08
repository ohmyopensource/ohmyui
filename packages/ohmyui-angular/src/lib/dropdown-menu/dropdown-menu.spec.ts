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
 * @file dropdown-menu.spec.ts
 * @description Unit tests of DropdownMenuComponent and of its trigger: the
 * names and states of the button and the menu, opening with the pointer and
 * the keyboard, moving through the items, typed letters, choosing, closing,
 * checkbox and radio items, groups, submenus with the keyboard and the
 * pointer, links, and the colors and sizes.
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { LucidePencil } from '@lucide/angular';
import { DropdownMenuComponent } from './dropdown-menu';
import type {
  DropdownMenuItem,
  DropdownMenuSelectEvent,
  DropdownMenuSize,
  DropdownMenuVariant,
} from './dropdown-menu';
import { DropdownMenuTriggerDirective } from './dropdown-menu-trigger';

const items: DropdownMenuItem[] = [
  { id: 'edit', label: 'Edit', icon: LucidePencil.icon, shortcut: 'Ctrl+E' },
  { id: 'duplicate', label: 'Duplicate' },
  { id: 'archive', label: 'Archive', disabled: true },
  {
    id: 'share',
    label: 'Share',
    children: [
      { id: 'email', label: 'Email' },
      { id: 'copy', label: 'Copy link' },
    ],
  },
  { type: 'separator' },
  { type: 'label', label: 'View' },
  { type: 'checkbox', id: 'grid', label: 'Grid', checked: true },
  { type: 'checkbox', id: 'rulers', label: 'Rulers' },
  { type: 'separator' },
  { type: 'label', label: 'Density' },
  { type: 'radio', id: 'compact', label: 'Compact' },
  { type: 'radio', id: 'cozy', label: 'Cozy', checked: true },
  { type: 'separator' },
  { id: 'settings', label: 'Settings', href: '/settings?tab=1#top' },
  { id: 'help', label: 'Help', href: 'https://example.org', external: true },
  { id: 'delete', label: 'Delete', danger: true },
];

@Component({
  standalone: true,
  imports: [DropdownMenuComponent, DropdownMenuTriggerDirective],
  template: `
    <button id="trigger" type="button" [ohmyuiMenuTrigger]="menu">
      Actions
    </button>
    <ohmyui-dropdown-menu
      #menu
      [items]="items()"
      [variant]="variant()"
      [size]="size()"
      [ariaLabel]="ariaLabel()"
      (selected)="events.push($event)"
      (opened)="log.push('opened')"
      (closed)="log.push('closed')"
    />
    <button id="outside" type="button">Outside</button>
  `,
})
class HostComponent {
  readonly items = signal(items);
  readonly variant = signal<DropdownMenuVariant>('primary');
  readonly size = signal<DropdownMenuSize>('md');
  readonly ariaLabel = signal('');
  readonly events: DropdownMenuSelectEvent[] = [];
  readonly log: string[] = [];
}

describe('DropdownMenuComponent', () => {
  let fixture: ComponentFixture<HostComponent>;
  let host: HostComponent;

  function query<T extends HTMLElement = HTMLElement>(selector: string): T {
    return fixture.nativeElement.querySelector(selector) as T;
  }

  function queryAll(selector: string, root?: HTMLElement): HTMLElement[] {
    return Array.from(
      (root ?? fixture.nativeElement).querySelectorAll(selector),
    );
  }

  function trigger(): HTMLButtonElement {
    return query('#trigger');
  }

  function menu(): HTMLElement {
    return query('.ohmyui-menu');
  }

  function submenu(): HTMLElement {
    return queryAll('.ohmyui-menu')[1];
  }

  /** Items of the root menu, without those of its submenus. */
  function rootItems(): HTMLElement[] {
    return queryAll('[data-menu-item]').filter(
      (el) => el.closest('.ohmyui-menu') === menu(),
    );
  }

  function item(label: string): HTMLElement {
    return queryAll('[data-menu-item]').find(
      (el) => el.querySelector('.ohmyui-menu__text')?.textContent === label,
    ) as HTMLElement;
  }

  function focused(): string {
    const el = document.activeElement as HTMLElement | null;
    return el?.querySelector('.ohmyui-menu__text')?.textContent ?? '';
  }

  async function settle(): Promise<void> {
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  }

  /** Clicks the trigger, from the keyboard (`detail` 0) or the pointer. */
  async function click(pointer = false): Promise<void> {
    trigger().dispatchEvent(
      new MouseEvent('click', { bubbles: true, detail: pointer ? 1 : 0 }),
    );
    await settle();
  }

  /** Presses a key on an element, by default the focused one. */
  function press(name: string, target?: HTMLElement): KeyboardEvent {
    const event = new KeyboardEvent('keydown', {
      key: name,
      bubbles: true,
      cancelable: true,
    });
    (target ?? (document.activeElement as HTMLElement)).dispatchEvent(event);
    fixture.detectChanges();
    return event;
  }

  /** Presses a key and waits for the focus to move into a new menu. */
  async function key(
    name: string,
    target?: HTMLElement,
  ): Promise<KeyboardEvent> {
    const event = press(name, target);
    await settle();
    return event;
  }

  function hover(element: HTMLElement): void {
    const event = new Event('pointermove', { bubbles: true });
    Object.defineProperty(event, 'pointerType', { value: 'mouse' });
    element.dispatchEvent(event);
    fixture.detectChanges();
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HostComponent],
      providers: [provideRouter([{ path: '**', children: [] }])],
    }).compileComponents();
    fixture = TestBed.createComponent(HostComponent);
    host = fixture.componentInstance;
    fixture.detectChanges();
    // jsdom does not open popovers and keeps the focus out of a closed one:
    // the menus become plain elements, as they behave in a browser once open.
    for (const panel of queryAll('.ohmyui-menu')) {
      panel.removeAttribute('popover');
    }
  });

  afterEach(() => {
    vi.useRealTimers();
    fixture.destroy();
  });

  it('should describe the trigger and the closed menu', () => {
    expect(trigger().getAttribute('aria-haspopup')).toBe('menu');
    expect(trigger().getAttribute('aria-expanded')).toBe('false');
    expect(trigger().getAttribute('aria-controls')).toBe(menu().id);
    expect(menu().getAttribute('role')).toBe('menu');
    expect(queryAll('[role="separator"]', menu())).toHaveLength(3);
    expect(host.log).toEqual([]);
  });

  it('should open from the keyboard on the first item, named by the trigger', async () => {
    await click();
    expect(trigger().getAttribute('aria-expanded')).toBe('true');
    expect(menu().getAttribute('aria-labelledby')).toBe('trigger');
    expect(menu().getAttribute('aria-label')).toBeNull();
    expect(focused()).toBe('Edit');
    expect(host.log).toEqual(['opened']);
  });

  it('should open from the pointer on the menu, then move from either end', async () => {
    await click(true);
    expect(document.activeElement).toBe(menu());
    await key('ArrowUp');
    expect(focused()).toBe('Delete');
    await click(true);
    expect(trigger().getAttribute('aria-expanded')).toBe('false');
    await click(true);
    await key('ArrowDown');
    expect(focused()).toBe('Edit');
  });

  it('should open on the first or the last item with the arrows', async () => {
    await key('ArrowDown', trigger());
    expect(focused()).toBe('Edit');
    await key('Escape');
    expect(document.activeElement).toBe(trigger());
    await key('ArrowUp', trigger());
    expect(focused()).toBe('Delete');
  });

  it('should move through the enabled items and wrap around', async () => {
    await click();
    expect(rootItems()).toHaveLength(11);
    await key('ArrowDown');
    expect(focused()).toBe('Duplicate');
    await key('ArrowDown');
    expect(focused()).toBe('Share');
    await key('End');
    expect(focused()).toBe('Delete');
    await key('ArrowDown');
    expect(focused()).toBe('Edit');
    await key('ArrowUp');
    expect(focused()).toBe('Delete');
    await key('Home');
    expect(focused()).toBe('Edit');
    expect(item('Archive').getAttribute('aria-disabled')).toBe('true');
  });

  it('should move to the items that start with the typed letters', async () => {
    await click();
    vi.useFakeTimers();
    press('d');
    expect(focused()).toBe('Duplicate');
    press('d');
    expect(focused()).toBe('Delete');
    vi.advanceTimersByTime(600);
    press('c');
    press('o');
    expect(focused()).toBe('Compact');
    press('z');
    expect(focused()).toBe('Cozy');
    vi.advanceTimersByTime(600);
    press('H');
    expect(focused()).toBe('Help');
  });

  it('should choose an action, close and give the focus back', async () => {
    await click();
    await key('ArrowDown');
    await key('Enter');
    expect(host.events).toEqual([{ item: items[1], checked: null }]);
    expect(trigger().getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(trigger());
    expect(host.log).toEqual(['opened', 'closed']);
    await click(true);
    item('Delete').click();
    await settle();
    expect(host.events[1]).toEqual({ item: items[15], checked: null });
    expect(trigger().getAttribute('aria-expanded')).toBe('false');
    expect(item('Delete').classList).toContain('ohmyui-menu__item--danger');
  });

  it('should not choose a disabled item', async () => {
    await click(true);
    item('Archive').click();
    await settle();
    expect(host.events).toEqual([]);
    expect(trigger().getAttribute('aria-expanded')).toBe('true');
  });

  it('should close on Escape, Tab and a press outside', async () => {
    await click();
    const escape = await key('Escape');
    expect(escape.defaultPrevented).toBe(true);
    expect(trigger().getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(trigger());
    await click();
    await key('Tab');
    expect(trigger().getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(trigger());
    await click();
    query('#outside').dispatchEvent(
      new Event('pointerdown', { bubbles: true }),
    );
    await settle();
    expect(trigger().getAttribute('aria-expanded')).toBe('false');
    await click();
    item('Edit').dispatchEvent(new Event('pointerdown', { bubbles: true }));
    await settle();
    expect(trigger().getAttribute('aria-expanded')).toBe('true');
  });

  it('should toggle checkbox items and keep the menu open on Space', async () => {
    await click();
    const grid = item('Grid');
    const rulers = item('Rulers');
    expect(grid.getAttribute('role')).toBe('menuitemcheckbox');
    expect(grid.getAttribute('aria-checked')).toBe('true');
    expect(rulers.getAttribute('aria-checked')).toBe('false');
    expect(grid.querySelector('.ohmyui-menu__lead svg')).not.toBeNull();
    grid.focus();
    await key(' ');
    expect(grid.getAttribute('aria-checked')).toBe('false');
    expect(host.events).toEqual([{ item: items[6], checked: false }]);
    expect(trigger().getAttribute('aria-expanded')).toBe('true');
    rulers.click();
    await settle();
    expect(rulers.getAttribute('aria-checked')).toBe('true');
    expect(trigger().getAttribute('aria-expanded')).toBe('true');
    rulers.focus();
    await key('Enter');
    expect(rulers.getAttribute('aria-checked')).toBe('false');
    expect(trigger().getAttribute('aria-expanded')).toBe('false');
  });

  it('should check one radio item of a set', async () => {
    await click();
    const compact = item('Compact');
    const cozy = item('Cozy');
    expect(compact.getAttribute('role')).toBe('menuitemradio');
    expect(cozy.getAttribute('aria-checked')).toBe('true');
    expect(cozy.querySelector('.ohmyui-menu__dot')).not.toBeNull();
    compact.click();
    await settle();
    expect(compact.getAttribute('aria-checked')).toBe('true');
    expect(cozy.getAttribute('aria-checked')).toBe('false');
    expect(host.events).toEqual([{ item: items[10], checked: true }]);
    compact.click();
    await settle();
    expect(compact.getAttribute('aria-checked')).toBe('true');
  });

  it('should keep separate sets by group name and reset on new items', async () => {
    host.items.set([
      { type: 'radio', id: 'a1', label: 'A1', group: 'a', checked: true },
      { type: 'radio', id: 'b1', label: 'B1', group: 'b', checked: true },
      { type: 'radio', id: 'a2', label: 'A2', group: 'a' },
    ]);
    fixture.detectChanges();
    await click();
    item('A2').click();
    await settle();
    expect(item('A1').getAttribute('aria-checked')).toBe('false');
    expect(item('B1').getAttribute('aria-checked')).toBe('true');
    expect(item('A2').getAttribute('aria-checked')).toBe('true');
  });

  it('should name the groups by their labels', async () => {
    const groups = queryAll('[role="group"]', menu()).filter(
      (el) => el.closest('.ohmyui-menu') === menu(),
    );
    expect(groups).toHaveLength(4);
    expect(groups[0].getAttribute('aria-labelledby')).toBeNull();
    expect(queryAll('[role="group"]', submenu())).toHaveLength(1);
    const label = document.getElementById(
      groups[1].getAttribute('aria-labelledby') ?? '',
    );
    expect(label?.textContent?.trim()).toBe('View');
    const separator = queryAll('[role="separator"]', menu())[0];
    expect(separator.nextElementSibling).toBe(groups[1]);
    expect(item('Edit').querySelector('kbd')?.textContent).toBe('Ctrl+E');
    expect(menu().classList).toContain('ohmyui-menu--lead');
  });

  it('should open and close a submenu with the keyboard', async () => {
    await click();
    const share = item('Share');
    expect(share.getAttribute('aria-haspopup')).toBe('menu');
    expect(share.getAttribute('aria-expanded')).toBe('false');
    expect(share.getAttribute('aria-controls')).toBe(submenu().id);
    expect(submenu().getAttribute('aria-labelledby')).toBe(share.id);
    share.focus();
    await key('ArrowRight');
    expect(share.getAttribute('aria-expanded')).toBe('true');
    expect(focused()).toBe('Email');
    await key('ArrowDown');
    expect(focused()).toBe('Copy link');
    await key('ArrowLeft');
    expect(share.getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(share);
    await key('Enter');
    expect(focused()).toBe('Email');
    await key('Escape');
    expect(document.activeElement).toBe(share);
    expect(trigger().getAttribute('aria-expanded')).toBe('true');
    await key(' ');
    await key('Enter');
    expect(host.events).toEqual([
      { item: items[3].children?.[0], checked: null },
    ]);
    expect(trigger().getAttribute('aria-expanded')).toBe('false');
    expect(share.getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(trigger());
  });

  it('should open and close a submenu with the pointer after a pause', async () => {
    await click(true);
    vi.useFakeTimers();
    const share = item('Share');
    hover(share);
    expect(document.activeElement).toBe(share);
    expect(share.getAttribute('aria-expanded')).toBe('false');
    vi.advanceTimersByTime(200);
    fixture.detectChanges();
    expect(share.getAttribute('aria-expanded')).toBe('true');
    expect(document.activeElement).toBe(share);
    // On the way to the submenu the pointer crosses another item.
    hover(item('Duplicate'));
    submenu().dispatchEvent(new Event('pointerenter'));
    vi.advanceTimersByTime(200);
    fixture.detectChanges();
    expect(share.getAttribute('aria-expanded')).toBe('true');
    hover(item('Duplicate'));
    vi.advanceTimersByTime(200);
    fixture.detectChanges();
    expect(share.getAttribute('aria-expanded')).toBe('false');
    share.click();
    fixture.detectChanges();
    expect(share.getAttribute('aria-expanded')).toBe('true');
  });

  it('should render links and choose them from the keyboard', async () => {
    await click();
    const settings = item('Settings') as HTMLAnchorElement;
    const help = item('Help') as HTMLAnchorElement;
    expect(settings.tagName).toBe('A');
    expect(settings.getAttribute('href')).toBe('/settings?tab=1#top');
    expect(help.getAttribute('href')).toBe('https://example.org');
    expect(help.getAttribute('role')).toBe('menuitem');
    const clicked = vi.fn((event: Event) => event.preventDefault());
    help.addEventListener('click', clicked);
    help.focus();
    await key('Enter');
    expect(clicked).toHaveBeenCalledTimes(1);
    expect(host.events).toEqual([{ item: items[14], checked: null }]);
    expect(trigger().getAttribute('aria-expanded')).toBe('false');
  });

  it('should apply the color, the size and the accessible name', async () => {
    host.variant.set('success');
    host.size.set('lg');
    host.ariaLabel.set('Document actions');
    fixture.detectChanges();
    expect(menu().classList).toContain('ohmyui-menu--success');
    expect(menu().classList).toContain('ohmyui-menu--lg');
    expect(menu().getAttribute('aria-label')).toBe('Document actions');
    expect(menu().getAttribute('aria-labelledby')).toBeNull();
    expect(submenu().classList).toContain('ohmyui-menu--success');
  });
});
