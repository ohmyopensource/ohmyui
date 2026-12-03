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
 * @file combobox.spec.ts
 * @description Unit tests of ComboboxComponent: the combobox attributes, the
 * filter and the highlighted match, the keys, the text that the field keeps
 * or gives back when it loses the focus, free text, the search event, the
 * loading and empty rows, the clear button, groups and second lines, Angular
 * forms and the texts in Italian.
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { ComboboxComponent } from './combobox';
import type { ComboboxOption } from './combobox';
import { OhmyuiI18n } from '../i18n/i18n';

const options: ComboboxOption[] = [
  { label: 'Ancona', value: 'an' },
  { label: 'Bari', value: 'ba', disabled: true },
  { label: 'Cantù', value: 'co' },
  { label: 'Roma', value: 'rm' },
  { label: 'Romagna', value: 'rn' },
  { label: 'Torino', value: 10 },
];

@Component({
  standalone: true,
  imports: [ComboboxComponent, ReactiveFormsModule],
  template: `
    <ohmyui-combobox label="City" [options]="options" [formControl]="control" />
    <button id="outside" type="button">Outside</button>
  `,
})
class FormHostComponent {
  readonly options = options;
  readonly control = new FormControl<string | number | null>('co');
}

describe('ComboboxComponent', () => {
  let fixture: ComponentFixture<ComboboxComponent>;
  let component: ComboboxComponent;

  function query<T extends HTMLElement = HTMLElement>(selector: string): T {
    return fixture.nativeElement.querySelector(selector) as T;
  }

  function queryAll(selector: string): HTMLElement[] {
    return Array.from(fixture.nativeElement.querySelectorAll(selector));
  }

  function set(inputs: Record<string, unknown>): void {
    for (const [name, value] of Object.entries(inputs)) {
      fixture.componentRef.setInput(name, value);
    }
    fixture.detectChanges();
  }

  function input(): HTMLInputElement {
    return query('.ohmyui-combobox__input');
  }

  function list(): HTMLElement | null {
    return query('[role="listbox"]');
  }

  function labels(): string[] {
    return queryAll('[role="option"]').map(
      (el) => el.textContent?.trim() ?? '',
    );
  }

  function active(): string {
    const id = input().getAttribute('aria-activedescendant');
    return id ? (document.getElementById(id)?.textContent?.trim() ?? '') : '';
  }

  function type(text: string): void {
    input().value = text;
    input().dispatchEvent(new Event('input'));
    fixture.detectChanges();
  }

  function key(name: string, init = {}): KeyboardEvent {
    const event = new KeyboardEvent('keydown', {
      key: name,
      bubbles: true,
      cancelable: true,
      ...init,
    });
    input().dispatchEvent(event);
    fixture.detectChanges();
    return event;
  }

  function leave(): void {
    input().dispatchEvent(
      new FocusEvent('focusout', {
        bubbles: true,
        relatedTarget: document.body,
      }),
    );
    fixture.detectChanges();
  }

  function status(): string {
    return query('[role="status"]').textContent?.trim() ?? '';
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ComboboxComponent],
    }).compileComponents();
    fixture = TestBed.createComponent(ComboboxComponent);
    component = fixture.componentInstance;
    set({ options, label: 'City', debounce: 0 });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('should render a closed combobox named by its label', () => {
    const field = input();
    expect(query<HTMLLabelElement>('label').htmlFor).toBe(field.id);
    expect(field.getAttribute('role')).toBe('combobox');
    expect(field.getAttribute('aria-autocomplete')).toBe('list');
    expect(field.getAttribute('aria-expanded')).toBe('false');
    expect(field.getAttribute('aria-controls')).toBeNull();
    expect(field.getAttribute('autocomplete')).toBe('off');
    const toggle = query<HTMLButtonElement>('.ohmyui-combobox__toggle');
    expect(toggle.tabIndex).toBe(-1);
    expect(toggle.getAttribute('aria-label')).toBe('Show options');
    expect(list()).toBeNull();
  });

  it('should filter the options while typing and highlight the first', () => {
    type('rom');
    expect(input().getAttribute('aria-expanded')).toBe('true');
    expect(input().getAttribute('aria-controls')).toBe(list()?.id);
    expect(labels()).toEqual(['Roma', 'Romagna']);
    expect(active()).toBe('Roma');
    expect(status()).toBe('Options found: 2');
    const match = query('.ohmyui-listbox__match');
    expect(match.textContent).toBe('Rom');
    expect(list()?.getAttribute('aria-labelledby')).toBe(query('label').id);
  });

  it('should ignore case and accents and filter by the start', () => {
    type('CANTU');
    expect(labels()).toEqual(['Cantù']);
    set({ filter: 'startsWith' });
    type('ma');
    expect(labels()).toEqual([]);
    expect(query('.ohmyui-listbox__note').textContent?.trim()).toBe(
      'No options found',
    );
    expect(status()).toBe('No options found');
    set({ filter: 'none' });
    expect(labels()).toHaveLength(6);
  });

  it('should choose the highlighted option with Enter', () => {
    const changed = vi.fn();
    const chosen = vi.fn();
    component.valueChange.subscribe(changed);
    component.optionChange.subscribe(chosen);
    type('ma');
    key('ArrowDown');
    expect(active()).toBe('Romagna');
    const event = key('Enter');
    expect(event.defaultPrevented).toBe(true);
    expect(changed).toHaveBeenCalledWith('rn');
    expect(chosen).toHaveBeenCalledWith(options[4]);
    expect(input().value).toBe('Romagna');
    expect(list()).toBeNull();
  });

  it('should open all the options with the arrows and the button', async () => {
    set({ value: 'rm' });
    expect(input().value).toBe('Roma');
    key('ArrowDown');
    await fixture.whenStable();
    expect(labels()).toHaveLength(6);
    expect(active()).toBe('Roma');
    expect(query('.ohmyui-listbox__option--selected').textContent?.trim()).toBe(
      'Roma',
    );
    key('ArrowUp', { altKey: true });
    expect(list()).toBeNull();
    set({ value: null });
    key('ArrowUp');
    expect(active()).toBe('Torino');
    key('ArrowDown');
    expect(active()).toBe('Torino');
    key('Escape');
    query<HTMLButtonElement>('.ohmyui-combobox__toggle').click();
    fixture.detectChanges();
    expect(list()).not.toBeNull();
    expect(active()).toBe('');
    query<HTMLButtonElement>('.ohmyui-combobox__toggle').click();
    fixture.detectChanges();
    expect(list()).toBeNull();
  });

  it('should skip disabled options and choose one on click', () => {
    const changed = vi.fn();
    component.valueChange.subscribe(changed);
    type('a');
    expect(active()).toBe('Ancona');
    key('ArrowDown');
    expect(active()).toBe('Cantù');
    const bari = queryAll('[role="option"]').find(
      (el) => el.textContent?.trim() === 'Bari',
    ) as HTMLElement;
    expect(bari.getAttribute('aria-disabled')).toBe('true');
    bari.click();
    fixture.detectChanges();
    expect(changed).not.toHaveBeenCalled();
    const mousedown = new MouseEvent('mousedown', {
      bubbles: true,
      cancelable: true,
    });
    bari.dispatchEvent(mousedown);
    expect(mousedown.defaultPrevented).toBe(true);
    const romagna = queryAll('[role="option"]').at(-1) as HTMLElement;
    romagna.click();
    fixture.detectChanges();
    expect(changed).toHaveBeenCalledWith('rn');
    expect(input().value).toBe('Romagna');
  });

  it('should close, give back the text and clear with Escape', () => {
    const cleared = vi.fn();
    component.cleared.subscribe(cleared);
    set({ value: 'an' });
    type('Ro');
    const first = key('Escape');
    expect(first.defaultPrevented).toBe(true);
    expect(list()).toBeNull();
    expect(input().value).toBe('Ro');
    key('Escape');
    expect(input().value).toBe('Ancona');
    expect(component.value).toBe('an');
    key('Escape');
    expect(input().value).toBe('');
    expect(component.value).toBeNull();
    expect(cleared).toHaveBeenCalledTimes(1);
    const last = key('Escape');
    expect(last.defaultPrevented).toBe(false);
  });

  it('should choose a typed label and give back any other text on blur', () => {
    set({ value: 'an' });
    type('romagna');
    leave();
    expect(component.value).toBe('rn');
    expect(input().value).toBe('Romagna');
    type('Milano');
    leave();
    expect(component.value).toBe('rn');
    expect(input().value).toBe('Romagna');
    type('');
    leave();
    expect(component.value).toBeNull();
  });

  it('should keep free text with allowCustom', () => {
    const chosen = vi.fn();
    component.optionChange.subscribe(chosen);
    set({ allowCustom: true });
    type('Rom');
    expect(active()).toBe('');
    key('Enter');
    expect(component.value).toBe('Rom');
    expect(chosen).toHaveBeenLastCalledWith(null);
    type('Milano');
    expect(input().getAttribute('aria-expanded')).toBe('false');
    leave();
    expect(component.value).toBe('Milano');
    expect(input().value).toBe('Milano');
    type('roma');
    expect(active()).toBe('Roma');
  });

  it('should emit the typed text after a pause', () => {
    vi.useFakeTimers();
    const search = vi.fn();
    component.searchChange.subscribe(search);
    set({ debounce: 300 });
    type('R');
    type('Ro');
    vi.advanceTimersByTime(299);
    expect(search).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(search).toHaveBeenCalledTimes(1);
    expect(search).toHaveBeenCalledWith('Ro');
  });

  it('should show options from a server and the loading row', () => {
    set({ filter: 'none', options: [], minLength: 2 });
    type('R');
    expect(list()).toBeNull();
    type('Ro');
    set({ loading: true });
    expect(query('.ohmyui-listbox__note').textContent?.trim()).toBe(
      'Loading options…',
    );
    expect(status()).toBe('Loading options…');
    expect(input().getAttribute('aria-busy')).toBe('true');
    expect(query('.ohmyui-combobox__spinner')).not.toBeNull();
    set({ loading: false, options: options.slice(3, 5) });
    expect(labels()).toEqual(['Roma', 'Romagna']);
    expect(active()).toBe('Roma');
  });

  it('should show groups and second lines', () => {
    set({
      options: [
        { label: 'Angular', value: 'ng', group: 'Frontend', description: 'TS' },
        { label: 'Spring', value: 'sp', group: 'Backend' },
        { label: 'React', value: 're', group: 'Frontend' },
      ],
    });
    key('ArrowDown');
    const groups = queryAll('[role="group"]');
    expect(groups).toHaveLength(2);
    expect(groups[0].getAttribute('aria-labelledby')).toBe(
      query('.ohmyui-listbox__group-label').id,
    );
    expect(labels()).toEqual(['AngularTS', 'React', 'Spring']);
    expect(query('.ohmyui-listbox__description').textContent?.trim()).toBe(
      'TS',
    );
    key('ArrowDown');
    expect(active()).toBe('React');
  });

  it('should clear the value and the text', () => {
    const cleared = vi.fn();
    component.cleared.subscribe(cleared);
    set({ clearable: true });
    expect(query('.ohmyui-combobox__button[aria-label="Clear"]')).toBeNull();
    set({ value: 'co' });
    const clear = query<HTMLButtonElement>(
      '.ohmyui-combobox__button[aria-label="Clear"]',
    );
    clear.click();
    fixture.detectChanges();
    expect(component.value).toBeNull();
    expect(input().value).toBe('');
    expect(cleared).toHaveBeenCalled();
    expect(document.activeElement).toBe(input());
  });

  it('should close when the pointer or the focus goes outside', () => {
    type('ro');
    document.body.dispatchEvent(
      new MouseEvent('pointerdown', { bubbles: true }),
    );
    fixture.detectChanges();
    expect(list()).toBeNull();
    expect(input().value).toBe('');
    type('ro');
    input().dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
    fixture.detectChanges();
    expect(list()).not.toBeNull();
    leave();
    expect(list()).toBeNull();
  });

  it('should focus the field on a label click without opening the list', () => {
    query('label').click();
    fixture.detectChanges();
    expect(document.activeElement).toBe(input());
    expect(list()).toBeNull();
    input().click();
    fixture.detectChanges();
    expect(list()).not.toBeNull();
  });

  it('should link the messages and set the states', () => {
    set({ hint: 'Pick a city', required: true });
    expect(input().getAttribute('aria-describedby')).toBe(
      query('.ohmyui-combobox__hint').id,
    );
    expect(input().getAttribute('aria-required')).toBe('true');
    set({ errorMessage: 'Required' });
    expect(input().getAttribute('aria-invalid')).toBe('true');
    expect(query('.ohmyui-combobox__hint').getAttribute('role')).toBe('alert');
    set({ disabled: true });
    expect(input().disabled).toBe(true);
    input().click();
    fixture.detectChanges();
    expect(list()).toBeNull();
    set({ size: 'xl', variant: 'info', appearance: 'ghost' });
    const classes = query('.ohmyui-combobox').classList;
    expect(classes).toContain('ohmyui-combobox--xl');
    expect(classes).toContain('ohmyui-combobox--info');
    expect(classes).toContain('ohmyui-combobox--ghost');
    expect(classes).toContain('ohmyui-combobox--invalid');
  });

  it('should name the field without a label', () => {
    set({ label: '', placeholder: 'Search a city' });
    expect(input().getAttribute('aria-label')).toBe('Search a city');
    set({ ariaLabel: 'City' });
    expect(input().getAttribute('aria-label')).toBe('City');
    type('ro');
    expect(list()?.getAttribute('aria-label')).toBe('City');
  });

  it('should work with Angular forms', () => {
    const host = TestBed.createComponent(FormHostComponent);
    host.detectChanges();
    const element = host.nativeElement as HTMLElement;
    const field = element.querySelector('input') as HTMLInputElement;
    const control = host.componentInstance.control;
    expect(field.value).toBe('Cantù');
    control.setValue(10);
    host.detectChanges();
    expect(field.value).toBe('Torino');
    field.value = 'ancona';
    field.dispatchEvent(new Event('input'));
    field.dispatchEvent(
      new FocusEvent('focusout', {
        bubbles: true,
        relatedTarget: element.querySelector('#outside'),
      }),
    );
    host.detectChanges();
    expect(control.value).toBe('an');
    expect(control.touched).toBe(true);
    control.disable();
    host.detectChanges();
    expect(field.disabled).toBe(true);
  });

  it('should use the texts of the current language', () => {
    TestBed.inject(OhmyuiI18n).setLocale('it');
    set({ clearable: true, value: 'rm' });
    expect(query('.ohmyui-combobox__toggle').getAttribute('aria-label')).toBe(
      'Mostra opzioni',
    );
    expect(query('.ohmyui-combobox__button').getAttribute('aria-label')).toBe(
      'Cancella',
    );
    type('r');
    expect(status()).toBe('Opzioni trovate: 4');
    type('xyz');
    expect(status()).toBe('Nessuna opzione trovata');
  });
});
