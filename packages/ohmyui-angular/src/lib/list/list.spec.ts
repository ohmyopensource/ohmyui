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
 * @file list.spec.ts
 * @description Unit tests of ListComponent: the rows and their content,
 * the links, the buttons, the current row, the listbox to choose one or
 * more rows with the keyboard, the loading rows, the empty state, the
 * template of the rows, the classes and the texts.
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { LucideFolder } from '@lucide/angular';
import { OhmyuiI18n } from '../i18n/i18n';
import { ListComponent } from './list';
import type { ListItem, ListItemEvent, ListKey } from './list';

const people: ListItem[] = [
  {
    id: 'ada',
    title: 'Ada Lovelace',
    description: 'Computer Science',
    meta: '10:24',
    avatar: { name: 'Ada Lovelace', status: 'online' },
    badge: 3,
  },
  { id: 'alan', title: 'Alan Turing', icon: LucideFolder.icon },
  { id: 'grace', title: 'Grace Hopper', disabled: true },
  { id: 'linus', title: 'Linus Torvalds' },
];

@Component({
  standalone: true,
  imports: [ListComponent],
  template: `
    <ohmyui-list [items]="items" [itemTemplate]="row">
      <button ohmyuiListEmptyActions type="button">Add</button>
    </ohmyui-list>
    <ng-template #row let-item let-index="index" let-selected="selected">
      <b class="custom">{{ index }}: {{ item.title }} {{ selected }}</b>
    </ng-template>
  `,
})
class HostComponent {
  items: ListItem[] = people;
}

describe('ListComponent', () => {
  let fixture: ComponentFixture<ListComponent>;

  function queryAll<T extends Element = HTMLElement>(selector: string): T[] {
    return Array.from(fixture.nativeElement.querySelectorAll(selector));
  }

  function query<T extends Element = HTMLElement>(selector: string): T {
    return fixture.nativeElement.querySelector(selector);
  }

  function set(inputs: Record<string, unknown>): void {
    for (const [name, value] of Object.entries(inputs)) {
      fixture.componentRef.setInput(name, value);
    }
    fixture.detectChanges();
  }

  function press(target: HTMLElement, key: string, ctrlKey = false): void {
    target.dispatchEvent(
      new KeyboardEvent('keydown', { key, ctrlKey, bubbles: true }),
    );
    fixture.detectChanges();
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [provideRouter([{ path: '**', children: [] }])],
    }).compileComponents();
    fixture = TestBed.createComponent(ListComponent);
    set({ items: people });
  });

  afterEach(() => TestBed.inject(OhmyuiI18n).setLocale('en'));

  it('should render the rows with their content', () => {
    const list = query('ul');
    expect(list.getAttribute('role')).toBe('list');
    expect(list.hasAttribute('aria-label')).toBe(false);
    const rows = queryAll('li');
    expect(rows.length).toBe(4);
    const first = rows[0];
    expect(first.querySelector('.ohmyui-list__title')?.textContent).toContain(
      'Ada Lovelace',
    );
    expect(
      first.querySelector('.ohmyui-list__hidden')?.textContent?.trim(),
    ).toBe(', online');
    expect(first.querySelector('.ohmyui-list__description')?.textContent).toBe(
      'Computer Science',
    );
    expect(first.querySelector('.ohmyui-list__meta')?.textContent).toBe(
      '10:24',
    );
    expect(first.querySelector('ohmyui-badge')?.textContent).toContain('3');
    expect(
      first.querySelector('.ohmyui-list__avatar')?.getAttribute('aria-hidden'),
    ).toBe('true');
    expect(
      rows[1].querySelector('.ohmyui-list__tile')?.getAttribute('aria-hidden'),
    ).toBe('true');
    expect(queryAll('a, button').length).toBe(0);
  });

  it('should make links of the rows with a destination', () => {
    const events: ListItemEvent[] = [];
    fixture.componentInstance.clicked.subscribe((e) => events.push(e));
    set({
      items: [
        { title: 'Reports', href: '/reports?month=11#summary' },
        { title: 'Docs', href: 'https://example.org', external: true },
        { title: 'Archive', href: '/archive', disabled: true },
      ],
      current: 0,
    });
    const links = queryAll<HTMLAnchorElement>('a');
    expect(links[0].getAttribute('href')).toBe('/reports?month=11#summary');
    expect(links[0].getAttribute('aria-current')).toBe('page');
    expect(links[1].getAttribute('href')).toBe('https://example.org');
    expect(links[2].hasAttribute('href')).toBe(false);
    expect(links[2].getAttribute('role')).toBe('link');
    expect(links[2].getAttribute('aria-disabled')).toBe('true');
    expect(queryAll('.ohmyui-list__chevron').length).toBe(2);
    links[1].addEventListener('click', (e) => e.preventDefault());
    links[1].click();
    expect(events.map((e) => e.index)).toEqual([1]);
  });

  it('should make buttons of the rows with clickable', () => {
    const events: ListItemEvent[] = [];
    fixture.componentInstance.clicked.subscribe((e) => events.push(e));
    set({ clickable: true, current: 'alan' });
    const buttons = queryAll<HTMLButtonElement>('button');
    expect(buttons.length).toBe(4);
    expect(buttons[1].getAttribute('aria-current')).toBe('true');
    expect(buttons[1].classList).toContain('ohmyui-list__row--current');
    expect(buttons[2].disabled).toBe(true);
    buttons[3].click();
    expect(events).toEqual([{ item: people[3], index: 3 }]);
  });

  it('should choose one row in a listbox', () => {
    const changes: ListKey[][] = [];
    fixture.componentInstance.selectionChange.subscribe((k) => changes.push(k));
    set({ selectable: true, clickable: true, selection: ['alan'] });
    const listbox = query('ul');
    expect(listbox.getAttribute('role')).toBe('listbox');
    expect(listbox.getAttribute('aria-label')).toBe('List');
    expect(listbox.hasAttribute('aria-multiselectable')).toBe(false);
    const options = queryAll('[role="option"]');
    expect(options.map((o) => o.getAttribute('aria-selected'))).toEqual([
      'false',
      'true',
      'false',
      'false',
    ]);
    expect(options.map((o) => o.getAttribute('tabindex'))).toEqual([
      '-1',
      '0',
      '-1',
      '-1',
    ]);
    expect(options[2].getAttribute('aria-disabled')).toBe('true');
    expect(options[1].querySelector('.ohmyui-list__check')).not.toBeNull();
    expect(queryAll('button').length).toBe(0);

    options[1].focus();
    press(options[1], 'ArrowDown');
    expect(document.activeElement).toBe(options[3]);
    press(options[3], 'Enter');
    expect(changes).toEqual([['linus']]);
    press(options[3], 'Home');
    expect(document.activeElement).toBe(options[0]);
    options[2].click();
    options[0].click();
    expect(changes).toEqual([['linus'], ['ada']]);
    options[0].click();
    expect(changes.length).toBe(2);
  });

  it('should choose more rows with multiple', () => {
    const changes: ListKey[][] = [];
    fixture.componentInstance.selectionChange.subscribe((k) => changes.push(k));
    set({ selectable: true, multiple: true });
    expect(query('ul').getAttribute('aria-multiselectable')).toBe('true');
    const options = queryAll('[role="option"]');
    options[0].focus();
    press(options[0], ' ');
    press(options[0], 'End');
    expect(document.activeElement).toBe(options[3]);
    press(options[3], ' ');
    press(options[3], ' ');
    expect(changes).toEqual([['ada'], ['ada', 'linus'], ['ada']]);
    press(options[3], 'a', true);
    expect(changes.at(-1)).toEqual(['ada', 'alan', 'linus']);
    press(options[3], 'a', true);
    expect(changes.at(-1)).toEqual([]);
  });

  it('should move to the row that starts with the typed letters', () => {
    set({ selectable: true });
    const options = queryAll('[role="option"]');
    options[0].focus();
    press(options[0], 'l');
    expect(document.activeElement).toBe(options[3]);
    press(options[3], 'g');
    expect(document.activeElement).toBe(options[3]);
  });

  it('should go on with the same letter typed again', () => {
    set({ selectable: true });
    const options = queryAll('[role="option"]');
    options[0].focus();
    press(options[0], 'a');
    expect(document.activeElement).toBe(options[1]);
    press(options[1], 'a');
    expect(document.activeElement).toBe(options[0]);
  });

  it('should shimmer while loading', () => {
    set({ loading: true, loadingItems: 2 });
    const root = query('.ohmyui-list');
    expect(root.getAttribute('aria-busy')).toBe('true');
    expect(query('ul')).toBeNull();
    const loading = query('.ohmyui-list__loading');
    expect(loading.getAttribute('aria-hidden')).toBe('true');
    expect(loading.querySelectorAll('ohmyui-skeleton-list-item').length).toBe(
      2,
    );
    expect(query('[role="status"].ohmyui-list__status').textContent).toContain(
      'Loading',
    );
  });

  it('should show an empty state without rows', () => {
    set({ items: [] });
    expect(query('ohmyui-empty-state').textContent).toContain(
      'Nothing to show',
    );
    TestBed.inject(OhmyuiI18n).setLocale('it');
    fixture.detectChanges();
    expect(query('ohmyui-empty-state').textContent).toContain(
      'Niente da mostrare',
    );

    const host = TestBed.createComponent(HostComponent);
    host.componentInstance.items = [];
    host.detectChanges();
    expect(
      host.nativeElement.querySelector('.ohmyui-empty-state__actions button')
        ?.textContent,
    ).toBe('Add');
  });

  it('should draw the rows with the template', () => {
    const host = TestBed.createComponent(HostComponent);
    host.detectChanges();
    const custom = host.nativeElement.querySelectorAll('.custom');
    expect(custom.length).toBe(4);
    expect(custom[1].textContent).toBe('1: Alan Turing false');
    expect(host.nativeElement.querySelector('.ohmyui-list__title')).toBeNull();
  });

  it('should set the classes of the look, color and size', () => {
    set({ appearance: 'cards', variant: 'info', size: 'sm', framed: true });
    const classes = query('.ohmyui-list').classList;
    expect(classes).toContain('ohmyui-list--cards');
    expect(classes).toContain('ohmyui-list--info');
    expect(classes).toContain('ohmyui-list--sm');
    expect(classes).toContain('ohmyui-list--framed');
  });
});
