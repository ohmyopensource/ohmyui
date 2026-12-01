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
 * @file avatar-profile-panel.spec.ts
 * @description Unit tests of AvatarProfilePanelComponent: the avatar button,
 * opening and closing, the order and the alignment of the content for each
 * placement, the move to the opposite side, the keyboard, the events of the
 * rows and the texts.
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AvatarProfilePanelComponent } from './avatar-profile-panel';
import type {
  ProfileAccount,
  ProfilePanelAction,
} from './avatar-profile-panel';
import { OhmyuiI18n } from '../i18n/i18n';

const accounts: ProfileAccount[] = [
  { id: 'a', name: 'Ada Lovelace', email: 'ada@example.com', current: true },
  { id: 'b', name: 'Grace Hopper', email: 'grace@example.com' },
  { id: 'c', name: 'Alan Turing', badge: 'Admin' },
];

const actions: ProfilePanelAction[] = [
  { id: 'billing', label: 'Billing' },
  { id: 'export', label: 'Export data', disabled: true },
];

@Component({
  standalone: true,
  imports: [AvatarProfilePanelComponent],
  template: `
    <ohmyui-avatar-profile-panel [accounts]="accounts" [(visible)]="visible" />
    <button id="outside" type="button">Outside</button>
  `,
})
class HostComponent {
  readonly accounts = accounts;
  readonly visible = signal(false);
}

describe('AvatarProfilePanelComponent', () => {
  let fixture: ComponentFixture<AvatarProfilePanelComponent>;
  let component: AvatarProfilePanelComponent;

  function query<T extends HTMLElement = HTMLElement>(selector: string): T {
    return fixture.nativeElement.querySelector(selector) as T;
  }

  function queryAll(selector: string): HTMLElement[] {
    return Array.from(fixture.nativeElement.querySelectorAll(selector));
  }

  function trigger(): HTMLButtonElement {
    return query('.ohmyui-profile-panel__trigger');
  }

  function panel(): HTMLElement {
    return query('.ohmyui-profile-panel__panel');
  }

  function texts(selector: string): string[] {
    return queryAll(selector).map((el) => el.textContent?.trim() ?? '');
  }

  function set(inputs: Record<string, unknown>): void {
    for (const [name, value] of Object.entries(inputs)) {
      fixture.componentRef.setInput(name, value);
    }
    fixture.detectChanges();
  }

  async function open(): Promise<void> {
    trigger().click();
    fixture.detectChanges();
    await fixture.whenStable();
  }

  function key(target: HTMLElement, name: string): void {
    target.dispatchEvent(
      new KeyboardEvent('keydown', { key: name, bubbles: true }),
    );
    fixture.detectChanges();
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AvatarProfilePanelComponent],
    }).compileComponents();
    fixture = TestBed.createComponent(AvatarProfilePanelComponent);
    component = fixture.componentInstance;
    set({ accounts, actions, showAddAccount: true });
  });

  it('should render the avatar button of the current account', () => {
    expect(trigger().getAttribute('aria-haspopup')).toBe('dialog');
    expect(trigger().getAttribute('aria-expanded')).toBe('false');
    expect(trigger().getAttribute('aria-controls')).toBe(panel().id);
    expect(trigger().getAttribute('aria-label')).toBe(
      'Ada Lovelace, account menu',
    );
    expect(
      trigger().querySelector('ohmyui-avatar')?.getAttribute('aria-hidden'),
    ).toBe('true');
    expect(panel().getAttribute('role')).toBe('dialog');
    expect(panel().getAttribute('aria-label')).toBe('Account menu');
    expect(panel().hasAttribute('inert')).toBe(true);
  });

  it('should use the first account when none is current', () => {
    set({ accounts: accounts.map((a) => ({ ...a, current: false })) });
    expect(component.currentAccount?.id).toBe('a');
    set({ accounts: [] });
    expect(trigger().getAttribute('aria-label')).toBe('Account menu');
    expect(query('.ohmyui-profile-panel__current')).toBeNull();
  });

  it('should open and close with the avatar button', async () => {
    const changes = vi.fn();
    const opened = vi.fn();
    const closed = vi.fn();
    component.visibleChange.subscribe(changes);
    component.opened.subscribe(opened);
    component.closed.subscribe(closed);
    await open();
    expect(trigger().getAttribute('aria-expanded')).toBe('true');
    expect(panel().classList).toContain('ohmyui-profile-panel__panel--open');
    expect(panel().hasAttribute('inert')).toBe(false);
    expect(document.activeElement).toBe(panel());
    trigger().click();
    fixture.detectChanges();
    expect(panel().classList).not.toContain(
      'ohmyui-profile-panel__panel--open',
    );
    expect(changes.mock.calls).toEqual([[true], [false]]);
    expect(opened).toHaveBeenCalledTimes(1);
    expect(closed).toHaveBeenCalledTimes(1);
  });

  it('should list the sections from the avatar outward when it opens below', () => {
    const sections = queryAll('.ohmyui-profile-panel__section');
    expect(
      texts('.ohmyui-profile-panel__account .ohmyui-profile-panel__name'),
    ).toEqual(['Grace Hopper', 'Alan Turing']);
    expect(texts('.ohmyui-profile-panel__action-label')).toEqual([
      'Add account',
      'Billing',
      'Export data',
      'Profile settings',
      'Sign out',
    ]);
    expect(
      sections[0].querySelector('.ohmyui-profile-panel__current'),
    ).not.toBeNull();
    expect(
      sections[2].querySelector('.ohmyui-profile-panel__action'),
    ).not.toBeNull();
  });

  it('should reverse the content when the panel grows upward', () => {
    for (const placement of [
      { side: 'top', align: 'start' },
      { side: 'right', align: 'end' },
      { side: 'left', align: 'end' },
    ]) {
      set(placement);
      const sections = queryAll('.ohmyui-profile-panel__section');
      expect(
        sections[2].querySelector('.ohmyui-profile-panel__current'),
      ).not.toBeNull();
      expect(
        texts('.ohmyui-profile-panel__account .ohmyui-profile-panel__name'),
      ).toEqual(['Alan Turing', 'Grace Hopper']);
      expect(texts('.ohmyui-profile-panel__action-label')[0]).toBe('Sign out');
    }
    set({ side: 'right', align: 'center' });
    expect(
      queryAll('.ohmyui-profile-panel__section')[0].querySelector(
        '.ohmyui-profile-panel__current',
      ),
    ).not.toBeNull();
  });

  it('should align the content toward the avatar', () => {
    const cases: [Record<string, string>, string][] = [
      [{ side: 'bottom', align: 'start' }, 'start'],
      [{ side: 'bottom', align: 'end' }, 'end'],
      [{ side: 'top', align: 'center' }, 'center'],
      [{ side: 'right', align: 'end' }, 'start'],
      [{ side: 'left', align: 'start' }, 'end'],
    ];
    for (const [placement, content] of cases) {
      set(placement);
      expect(panel().classList).toContain(
        `ohmyui-profile-panel__panel--content-${content}`,
      );
      expect(panel().classList).toContain(
        `ohmyui-profile-panel__panel--${placement['side']}`,
      );
    }
    set({ contentAlign: 'start' });
    expect(panel().classList).toContain(
      'ohmyui-profile-panel__panel--content-start',
    );
  });

  it('should move the panel to the opposite side when it does not fit', async () => {
    const host = fixture.nativeElement as HTMLElement;
    vi.spyOn(host, 'getBoundingClientRect').mockReturnValue(
      new DOMRect(900, 700, 40, 40),
    );
    Object.defineProperty(panel(), 'offsetWidth', { value: 300 });
    Object.defineProperty(panel(), 'offsetHeight', { value: 320 });
    await open();
    expect(panel().classList).toContain('ohmyui-profile-panel__panel--top');
    expect(panel().classList).toContain(
      'ohmyui-profile-panel__panel--align-end',
    );
    expect(panel().classList).toContain(
      'ohmyui-profile-panel__panel--content-end',
    );
    component.close();
    set({ flip: false });
    fixture.detectChanges();
    await open();
    expect(panel().classList).toContain('ohmyui-profile-panel__panel--bottom');
    expect(panel().classList).toContain(
      'ohmyui-profile-panel__panel--align-start',
    );
  });

  it('should move between the rows with the keyboard', async () => {
    await open();
    const rows = queryAll('button.ohmyui-profile-panel__row').filter(
      (row) => !(row as HTMLButtonElement).disabled,
    );
    key(panel(), 'ArrowDown');
    expect(document.activeElement).toBe(rows[0]);
    key(rows[0], 'ArrowUp');
    expect(document.activeElement).toBe(rows[rows.length - 1]);
    key(rows[rows.length - 1], 'Home');
    expect(document.activeElement).toBe(rows[0]);
    key(rows[0], 'End');
    expect(document.activeElement).toBe(rows[rows.length - 1]);
    expect(rows.map((row) => row.textContent)).not.toContain('Export data');
  });

  it('should close with Escape and give the focus back to the avatar', async () => {
    await open();
    key(panel(), 'Escape');
    expect(component.visible).toBe(false);
    expect(document.activeElement).toBe(trigger());
  });

  it('should open with the arrow keys on the avatar', async () => {
    key(trigger(), 'ArrowDown');
    await fixture.whenStable();
    expect(component.visible).toBe(true);
    expect(document.activeElement).toBe(
      query('.ohmyui-profile-panel__current'),
    );
  });

  it('should close on a click outside and when the focus leaves', async () => {
    await open();
    query('.ohmyui-profile-panel__heading').click();
    expect(component.visible).toBe(true);
    document.body.click();
    expect(component.visible).toBe(false);
    await open();
    const outside = document.createElement('button');
    document.body.appendChild(outside);
    panel().dispatchEvent(
      new FocusEvent('focusout', { bubbles: true, relatedTarget: outside }),
    );
    expect(component.visible).toBe(false);
    outside.remove();
  });

  it('should emit the chosen account and close', async () => {
    const selected = vi.fn();
    const current = vi.fn();
    component.accountSelected.subscribe(selected);
    component.currentAccountClicked.subscribe(current);
    await open();
    query<HTMLButtonElement>('.ohmyui-profile-panel__account').click();
    expect(selected).toHaveBeenCalledWith(accounts[1]);
    expect(component.visible).toBe(false);
    await open();
    query<HTMLButtonElement>('.ohmyui-profile-panel__current').click();
    expect(current).toHaveBeenCalledWith(accounts[0]);
  });

  it('should emit the actions', async () => {
    const emitted: string[] = [];
    component.addAccountClicked.subscribe(() => emitted.push('add'));
    component.actionClicked.subscribe((a) => emitted.push(a.id));
    component.settingsClicked.subscribe(() => emitted.push('settings'));
    component.logoutClicked.subscribe(() => emitted.push('logout'));
    for (const index of [0, 1, 3, 4]) {
      await open();
      queryAll('.ohmyui-profile-panel__action')[index].click();
      fixture.detectChanges();
    }
    expect(emitted).toEqual(['add', 'billing', 'settings', 'logout']);
    const disabled = queryAll('.ohmyui-profile-panel__action')[2];
    expect((disabled as HTMLButtonElement).disabled).toBe(true);
    const logout = queryAll('.ohmyui-profile-panel__action')[4];
    expect(logout.classList).toContain('ohmyui-profile-panel__action--danger');
  });

  it('should render a static current account and hide the actions', () => {
    set({
      currentAccountClickable: false,
      actions: [],
      showAddAccount: false,
      showSettings: false,
      showLogout: false,
    });
    expect(query('.ohmyui-profile-panel__current').tagName).toBe('DIV');
    expect(query('.ohmyui-profile-panel__action')).toBeNull();
  });

  it('should label the rows for screen readers', () => {
    expect(
      query(
        '.ohmyui-profile-panel__current .ohmyui-profile-panel__hidden',
      ).textContent?.trim(),
    ).toBe('Current account');
    expect(
      query(
        '.ohmyui-profile-panel__account .ohmyui-profile-panel__hidden',
      ).textContent?.trim(),
    ).toBe('Switch to');
    expect(
      query(
        '.ohmyui-profile-panel__account .ohmyui-profile-panel__avatar',
      ).getAttribute('aria-hidden'),
    ).toBe('true');
  });

  it('should use the texts of the current language', () => {
    TestBed.inject(OhmyuiI18n).setLocale('it');
    fixture.detectChanges();
    expect(trigger().getAttribute('aria-label')).toBe(
      "Ada Lovelace, menu dell'account",
    );
    expect(query('.ohmyui-profile-panel__heading').textContent?.trim()).toBe(
      'Altri account',
    );
    expect(texts('.ohmyui-profile-panel__action-label').slice(-2)).toEqual([
      'Impostazioni profilo',
      'Esci',
    ]);
  });

  it('should set the width of the panel', () => {
    expect(panel().style.width).toBe('300px');
    set({ panelWidth: '20rem' });
    expect(panel().style.width).toBe('20rem');
  });

  it('should open and close with the visible input', async () => {
    const host = TestBed.createComponent(HostComponent);
    host.detectChanges();
    host.componentInstance.visible.set(true);
    host.detectChanges();
    await host.whenStable();
    const element = host.nativeElement as HTMLElement;
    const hostPanel = element.querySelector('.ohmyui-profile-panel__panel');
    expect(hostPanel?.classList).toContain('ohmyui-profile-panel__panel--open');
    (
      element.querySelector('.ohmyui-profile-panel__trigger') as HTMLElement
    ).click();
    host.detectChanges();
    expect(host.componentInstance.visible()).toBe(false);
  });
});
