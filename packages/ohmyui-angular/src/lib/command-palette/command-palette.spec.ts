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
 * @file command-palette.spec.ts
 * @description Unit tests of CommandPaletteComponent and of its trigger: the
 * dialog and the field, the groups and the recent commands, the search and
 * the live region, the keys, also inside another dialog, the pages of
 * commands, the shortcut, the mouse, the filter done elsewhere, the loading
 * and empty rows, the lock of the page and the texts in Italian.
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { Component, ViewChild, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OhmyuiI18n } from '../i18n/i18n';
import { CommandPaletteComponent } from './command-palette';
import type {
  CommandPaletteFilter,
  CommandPaletteItem,
  CommandPaletteSelection,
} from './command-palette';
import { CommandPaletteTriggerDirective } from './command-palette-trigger';

const commands: CommandPaletteItem[] = [
  { id: 'dashboard', label: 'Dashboard', group: 'Pages' },
  {
    id: 'exams',
    label: 'Exams',
    group: 'Pages',
    description: 'Booked and passed exams',
    keywords: ['grades'],
    shortcut: 'Alt+3',
  },
  {
    id: 'upload',
    label: 'Upload a file',
    group: 'Actions',
    description: 'Share a file with the class',
    shortcut: 'Ctrl+U',
  },
  { id: 'export', label: 'Export grades', group: 'Actions', disabled: true },
  {
    id: 'theme',
    label: 'Change theme',
    group: 'Settings',
    placeholder: 'Choose a theme…',
    children: [
      { id: 'light', label: 'Light' },
      { id: 'dark', label: 'Dark' },
    ],
  },
  { id: 'sign-out', label: 'Sign out' },
];

@Component({
  standalone: true,
  imports: [CommandPaletteComponent, CommandPaletteTriggerDirective],
  template: `
    <button
      type="button"
      class="trigger"
      [ohmyuiCommandPaletteTrigger]="palette"
    >
      Search
    </button>
    <ohmyui-command-palette
      #palette
      [commands]="commands()"
      [recent]="recent()"
      [hotkey]="hotkey()"
      [filter]="filter()"
      [loading]="loading()"
      [closeOnSelect]="closeOnSelect()"
      [visible]="shown()"
      (selected)="selections.push($event)"
      (searchChange)="searches.push($event)"
      (visibleChange)="visible.push($event)"
    />
  `,
})
class HostComponent {
  @ViewChild('palette', { static: true }) palette!: CommandPaletteComponent;
  readonly commands = signal<CommandPaletteItem[]>(commands);
  readonly recent = signal<string[]>([]);
  readonly hotkey = signal<string | null>('mod+k');
  readonly filter = signal<CommandPaletteFilter>('contains');
  readonly loading = signal(false);
  readonly closeOnSelect = signal(true);
  readonly shown = signal(false);
  readonly selections: CommandPaletteSelection[] = [];
  readonly searches: string[] = [];
  readonly visible: boolean[] = [];
}

describe('CommandPaletteComponent', () => {
  let fixture: ComponentFixture<HostComponent>;
  let host: HostComponent;

  function query<T extends Element = HTMLElement>(selector: string): T {
    return fixture.nativeElement.querySelector(selector);
  }

  function all(selector: string): HTMLElement[] {
    return Array.from(fixture.nativeElement.querySelectorAll(selector));
  }

  function text(element: Element | null | undefined): string {
    return element?.textContent?.replace(/\s+/g, ' ').trim() ?? '';
  }

  function input(): HTMLInputElement {
    return query('.ohmyui-command-palette__input');
  }

  function names(): string[] {
    return all('[role="option"]').map((option) =>
      text(option.querySelector('.ohmyui-command-palette__label')),
    );
  }

  function active(): string {
    return text(
      query(
        '.ohmyui-command-palette__option--active .ohmyui-command-palette__name',
      ),
    );
  }

  function key(
    name: string,
    target: Element = input(),
    init: KeyboardEventInit = {},
  ): KeyboardEvent {
    const event = new KeyboardEvent('keydown', {
      key: name,
      bubbles: true,
      cancelable: true,
      ...init,
    });
    target.dispatchEvent(event);
    fixture.detectChanges();
    return event;
  }

  function type(value: string): void {
    input().value = value;
    input().dispatchEvent(new Event('input'));
    fixture.detectChanges();
  }

  function mouse(type: string, target: Element, x = 0): void {
    target.dispatchEvent(
      new MouseEvent(type, { bubbles: true, clientX: x, clientY: x }),
    );
    fixture.detectChanges();
  }

  async function open(): Promise<void> {
    query<HTMLButtonElement>('.trigger').focus();
    query<HTMLButtonElement>('.trigger').click();
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  }

  beforeEach(() => {
    fixture = TestBed.createComponent(HostComponent);
    host = fixture.componentInstance;
    document.body.appendChild(fixture.nativeElement);
    fixture.detectChanges();
  });

  afterEach(() => {
    host.palette.close();
    fixture.nativeElement.remove();
    vi.useRealTimers();
    TestBed.inject(OhmyuiI18n).setLocale('en');
  });

  it('should open a dialog with a field that controls the commands', async () => {
    const dialog = query<HTMLDialogElement>('dialog');
    const trigger = query('.trigger');
    expect(dialog.hasAttribute('open')).toBe(false);
    expect(dialog.getAttribute('aria-label')).toBe('Command palette');
    expect(trigger.getAttribute('aria-haspopup')).toBe('dialog');
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(trigger.getAttribute('aria-keyshortcuts')).toBe('Control+K');
    expect(input()).toBeNull();
    await open();
    expect(dialog.hasAttribute('open')).toBe(true);
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    expect(trigger.getAttribute('aria-controls')).toBe(dialog.id);
    expect(document.activeElement).toBe(input());
    expect(input().getAttribute('role')).toBe('combobox');
    expect(input().getAttribute('aria-label')).toBe('Search commands');
    expect(input().placeholder).toBe('Type a command or search…');
    const list = query('[role="listbox"]');
    expect(input().getAttribute('aria-controls')).toBe(list.id);
    expect(input().getAttribute('aria-activedescendant')).toBe(
      all('[role="option"]')[0].id,
    );
    expect(host.visible).toEqual([true]);
    expect(document.body.style.overflow).toBe('hidden');
  });

  it('should show the commands in groups, with the recent ones first', async () => {
    host.recent.set(['dark', 'exams', 'missing']);
    fixture.detectChanges();
    await open();
    const groups = all('[role="group"]').map((group) =>
      text(
        document.getElementById(group.getAttribute('aria-labelledby') ?? ''),
      ),
    );
    expect(groups).toEqual(['Recent', 'Pages', 'Actions', 'Settings']);
    expect(names()).toEqual([
      'Change theme Dark',
      'Exams',
      'Dashboard',
      'Exams',
      'Upload a file',
      'Export grades',
      'Change theme, more commands',
      'Sign out',
    ]);
    const exams = all('[role="option"]')[3];
    expect(text(exams)).toBe('Exams Booked and passed exams Alt+3');
    const exported = all('[role="option"]')[5];
    expect(exported.getAttribute('aria-disabled')).toBe('true');
    expect(active()).toBe('Dark');
    expect(all('[role="option"]')[0].getAttribute('aria-selected')).toBe(
      'true',
    );
  });

  it('should find and order the commands as the user types', async () => {
    vi.useFakeTimers();
    await open();
    type('grad');
    expect(names()).toEqual(['Export grades', 'Exams']);
    expect(active()).toBe('Exams');
    expect(text(query('.ohmyui-command-palette__match'))).toBe('grad');
    expect(text(query('[role="status"]'))).toBe('');
    vi.advanceTimersByTime(500);
    fixture.detectChanges();
    expect(text(query('[role="status"]'))).toBe('2 results');
    type('dark');
    expect(names()).toEqual(['Change theme Dark']);
    type('xyz');
    expect(names()).toEqual([]);
    expect(text(query('.ohmyui-command-palette__note'))).toBe(
      'No results for “xyz”',
    );
    vi.advanceTimersByTime(500);
    fixture.detectChanges();
    expect(text(query('[role="status"]'))).toBe('No results for “xyz”');
    expect(host.searches).toEqual(['grad', 'dark', 'xyz']);
    query<HTMLButtonElement>('.ohmyui-command-palette__button').click();
    fixture.detectChanges();
    expect(input().value).toBe('');
    expect(document.activeElement).toBe(input());
  });

  it('should keep the order of the list when the groups mix', async () => {
    await open();
    type('the');
    expect(names()).toEqual([
      'Change theme, more commands',
      'Change theme Light',
      'Change theme Dark',
      'Upload a file',
    ]);
    key('ArrowUp');
    expect(active()).toBe('Upload a file');
    mouse('click', all('[role="option"]')[2]);
    expect(host.selections).toEqual([
      { item: commands[4].children?.[1], path: [commands[4]] },
    ]);
  });

  it('should move with the keys and choose with Enter', async () => {
    await open();
    key('ArrowUp');
    expect(active()).toBe('Sign out');
    key('ArrowDown');
    expect(active()).toBe('Dashboard');
    key('ArrowDown');
    key('ArrowDown');
    key('ArrowDown');
    expect(active()).toBe('Change theme');
    key('PageUp');
    expect(active()).toBe('Dashboard');
    key('PageDown');
    expect(active()).toBe('Sign out');
    key('ArrowUp');
    key('ArrowUp');
    expect(active()).toBe('Upload a file');
    const enter = key('Enter');
    expect(enter.defaultPrevented).toBe(true);
    expect(host.selections).toEqual([{ item: commands[2], path: [] }]);
    expect(query<HTMLDialogElement>('dialog').hasAttribute('open')).toBe(false);
    expect(document.activeElement).toBe(query('.trigger'));
    expect(host.visible).toEqual([true, false]);
    expect(document.body.style.overflow).toBe('');
  });

  it('should open a page of commands and go back', async () => {
    await open();
    type('change theme');
    key('Enter');
    expect(names()).toEqual(['Light', 'Dark']);
    expect(input().value).toBe('');
    expect(input().placeholder).toBe('Choose a theme…');
    expect(input().getAttribute('aria-label')).toBe('Search in Change theme');
    expect(text(query('.ohmyui-command-palette__page'))).toBe(
      'Change theme, Back',
    );
    expect(text(query('[role="status"]'))).toBe('Change theme, 2 results');
    expect(document.activeElement).toBe(input());
    const escape = key('Escape');
    expect(escape.defaultPrevented).toBe(true);
    expect(names()).toContain('Dashboard');
    type('change theme');
    key('Enter');
    key('Backspace');
    expect(names()).toContain('Dashboard');
    type('change theme');
    key('Enter');
    query<HTMLButtonElement>('.ohmyui-command-palette__page').click();
    fixture.detectChanges();
    expect(names()).toContain('Dashboard');
    key('Escape');
    expect(query<HTMLDialogElement>('dialog').hasAttribute('open')).toBe(false);
    expect(host.selections).toEqual([]);
  });

  it('should keep the composition and the keys of the dialog to itself', async () => {
    const outside = vi.fn();
    await open();
    document.body.addEventListener('keydown', outside);
    key('ArrowDown', input(), { isComposing: true });
    expect(active()).toBe('Dashboard');
    key('Escape', input(), { isComposing: true });
    expect(query('dialog').hasAttribute('open')).toBe(true);
    outside.mockClear();
    key('Tab');
    key('Escape');
    expect(outside).not.toHaveBeenCalled();
    document.body.removeEventListener('keydown', outside);
  });

  it('should go back when the browser asks to close', async () => {
    const cancel = () => {
      const event = new Event('cancel', { cancelable: true });
      query('dialog').dispatchEvent(event);
      fixture.detectChanges();
      return event.defaultPrevented;
    };
    await open();
    type('change theme');
    key('Enter');
    expect(cancel()).toBe(true);
    expect(names()).toContain('Dashboard');
    cancel();
    expect(query('dialog').hasAttribute('open')).toBe(false);
  });

  it('should tell when it empties the field and follow visible', async () => {
    host.shown.set(true);
    fixture.detectChanges();
    await fixture.whenStable();
    type('theme');
    key('Enter');
    type('dark');
    host.shown.set(false);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    expect(query('dialog').hasAttribute('open')).toBe(false);
    expect(host.searches).toEqual(['theme', '', 'dark', '']);
  });

  it('should choose a command of a page with its path', async () => {
    await open();
    type('dark');
    key('Enter');
    expect(host.selections).toEqual([
      { item: commands[4].children?.[1], path: [commands[4]] },
    ]);
  });

  it('should open and close with the shortcut from the page', async () => {
    const press = (init: KeyboardEventInit) => key('k', document.body, init);
    press({ ctrlKey: true });
    await fixture.whenStable();
    fixture.detectChanges();
    expect(query<HTMLDialogElement>('dialog').hasAttribute('open')).toBe(true);
    press({ ctrlKey: true });
    expect(query<HTMLDialogElement>('dialog').hasAttribute('open')).toBe(false);
    press({ ctrlKey: true, shiftKey: true });
    expect(input()).toBeNull();
    host.hotkey.set(null);
    fixture.detectChanges();
    const event = press({ ctrlKey: true });
    expect(event.defaultPrevented).toBe(false);
    expect(input()).toBeNull();
    expect(query('.trigger').hasAttribute('aria-keyshortcuts')).toBe(false);
    host.hotkey.set('/');
    fixture.detectChanges();
    key('/', document.body);
    await fixture.whenStable();
    fixture.detectChanges();
    expect(input()).not.toBeNull();
    expect(key('/').defaultPrevented).toBe(false);
    expect(input()).not.toBeNull();
  });

  it('should follow the mouse and close on a click outside', async () => {
    await open();
    const options = all('[role="option"]');
    mouse('pointermove', options[1]);
    expect(active()).toBe('Exams');
    mouse('pointermove', options[3]);
    expect(active()).toBe('Exams');
    mouse('click', options[3]);
    expect(host.selections).toEqual([]);
    mouse('click', options[4]);
    expect(names()).toEqual(['Light', 'Dark']);
    expect(document.activeElement).toBe(input());
    const dialog = query('dialog');
    mouse('pointerdown', dialog, 5);
    mouse('click', dialog, 5);
    expect(dialog.hasAttribute('open')).toBe(false);
    expect(document.activeElement).toBe(query('.trigger'));
  });

  it('should keep the palette open with closeOnSelect off', async () => {
    host.closeOnSelect.set(false);
    fixture.detectChanges();
    await open();
    mouse('click', all('[role="option"]')[0]);
    expect(host.selections.map((entry) => entry.item.id)).toEqual([
      'dashboard',
    ]);
    expect(query('dialog').hasAttribute('open')).toBe(true);
    expect(document.activeElement).toBe(input());
    // The highlight follows its command when the list changes.
    key('ArrowDown');
    expect(active()).toBe('Exams');
    host.recent.set(['dashboard']);
    fixture.detectChanges();
    expect(active()).toBe('Exams');
  });

  it('should show commands filtered elsewhere, loading and none', async () => {
    vi.useFakeTimers();
    host.filter.set('none');
    host.commands.set([commands[2], commands[0]]);
    fixture.detectChanges();
    await open();
    type('file');
    expect(names()).toEqual(['Upload a file', 'Dashboard']);
    expect(text(query('.ohmyui-command-palette__match'))).toBe('file');
    host.commands.set([]);
    host.loading.set(true);
    fixture.detectChanges();
    expect(query('[role="listbox"]').getAttribute('aria-busy')).toBe('true');
    expect(text(query('.ohmyui-command-palette__note'))).toBe('Loading…');
    vi.advanceTimersByTime(500);
    fixture.detectChanges();
    expect(text(query('[role="status"]'))).toBe('Loading…');
    host.loading.set(false);
    fixture.detectChanges();
    expect(text(query('.ohmyui-command-palette__note'))).toBe(
      'No results for “file”',
    );
    expect(text(query('[role="status"]'))).toBe('No results for “file”');
    type('');
    expect(text(query('.ohmyui-command-palette__note'))).toBe('No commands');
  });

  it('should write its texts in Italian', async () => {
    TestBed.inject(OhmyuiI18n).setLocale('it');
    host.recent.set(['exams']);
    fixture.detectChanges();
    await open();
    expect(query('dialog').getAttribute('aria-label')).toBe(
      'Palette dei comandi',
    );
    expect(input().getAttribute('aria-label')).toBe('Cerca comandi');
    expect(input().placeholder).toBe('Scrivi un comando o cerca…');
    expect(text(query('.ohmyui-command-palette__group-label'))).toBe('Recenti');
    expect(text(query('.ohmyui-command-palette__footer'))).toBe(
      '↑↓ Muoviti Invio Scegli Esc Chiudi',
    );
  });
});
