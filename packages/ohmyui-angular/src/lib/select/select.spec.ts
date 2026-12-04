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
 * @file select.spec.ts
 * @description Unit tests of SelectComponent: the field and its label, the
 * list, choosing with the pointer and the keyboard, typed letters, multiple
 * choice, search, groups, second lines, clearing, the disabled and loading
 * states, the messages, Angular forms, closing, the placement and the texts.
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { SelectComponent } from './select';
import type { SelectOption } from './select';
import { OhmyuiI18n } from '../i18n/i18n';

const options: SelectOption[] = [
  { label: 'Ancona', value: 1 },
  { label: 'Bari', value: 2, disabled: true },
  { label: 'Cantù', value: 3 },
  { label: 'Chieti', value: 4 },
  { label: 'Roma', value: 'rm' },
];

const grouped: SelectOption[] = [
  { label: 'Angular', value: 'angular', group: 'Frontend' },
  { label: 'Spring', value: 'spring', group: 'Backend' },
  { label: 'React', value: 'react', group: 'Frontend' },
  { label: 'Other', value: 'other' },
];

@Component({
  standalone: true,
  imports: [SelectComponent, ReactiveFormsModule],
  template: `
    <ohmyui-select label="City" [options]="options" [formControl]="control" />
    <button id="outside" type="button">Outside</button>
  `,
})
class FormHostComponent {
  readonly options = options;
  readonly control = new FormControl<number | string | null>(3);
}

describe('SelectComponent', () => {
  let fixture: ComponentFixture<SelectComponent>;
  let component: SelectComponent;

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

  function field(): HTMLButtonElement {
    return query('.ohmyui-select__trigger');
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
    const id = field().getAttribute('aria-activedescendant');
    return id ? (document.getElementById(id)?.textContent?.trim() ?? '') : '';
  }

  async function open(): Promise<void> {
    field().click();
    fixture.detectChanges();
    await fixture.whenStable();
  }

  function key(target: HTMLElement, name: string, init = {}): KeyboardEvent {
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

  function option(label: string): HTMLElement {
    return queryAll('[role="option"]').find(
      (el) => el.textContent?.trim() === label,
    ) as HTMLElement;
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SelectComponent],
    }).compileComponents();
    fixture = TestBed.createComponent(SelectComponent);
    component = fixture.componentInstance;
    set({ options, label: 'City' });
    // jsdom does not open popovers and keeps the focus out of a closed one:
    // the list becomes a plain element, as it behaves in a browser once open.
    query('.ohmyui-listbox').removeAttribute('popover');
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it('should render a closed combobox named by its label', () => {
    const label = query<HTMLLabelElement>('label');
    expect(label.htmlFor).toBe(field().id);
    expect(field().getAttribute('role')).toBe('combobox');
    expect(field().getAttribute('aria-haspopup')).toBe('listbox');
    expect(field().getAttribute('aria-expanded')).toBe('false');
    expect(field().getAttribute('aria-controls')).toBeNull();
    expect(field().getAttribute('aria-label')).toBeNull();
    expect(field().textContent?.trim()).toBe('Select an option');
    expect(list()).toBeNull();
  });

  it('should open the list on click and highlight the first option', async () => {
    const opened = vi.fn();
    component.opened.subscribe(opened);
    await open();
    expect(field().getAttribute('aria-expanded')).toBe('true');
    expect(field().getAttribute('aria-controls')).toBe(list()?.id);
    expect(list()?.getAttribute('aria-labelledby')).toBe(query('label').id);
    expect(labels()).toEqual(['Ancona', 'Bari', 'Cantù', 'Chieti', 'Roma']);
    expect(option('Bari').getAttribute('aria-disabled')).toBe('true');
    expect(active()).toBe('Ancona');
    expect(opened).toHaveBeenCalledTimes(1);
  });

  it('should choose an option on click and keep its type', async () => {
    const values: unknown[] = [];
    const chosen: unknown[] = [];
    component.valueChange.subscribe((value) => values.push(value));
    component.selectChange.subscribe((value) => chosen.push(value));
    await open();
    option('Cantù').click();
    fixture.detectChanges();
    expect(values).toEqual([3]);
    expect(chosen).toEqual([options[2]]);
    expect(list()).toBeNull();
    expect(field().textContent?.trim()).toBe('Cantù');
    expect(document.activeElement).toBe(field());
    await open();
    expect(option('Cantù').getAttribute('aria-selected')).toBe('true');
    expect(active()).toBe('Cantù');
    option('Bari').click();
    fixture.detectChanges();
    expect(values).toEqual([3]);
    expect(list()).not.toBeNull();
  });

  it('should move through the options with the keyboard', async () => {
    key(field(), 'ArrowDown');
    await fixture.whenStable();
    expect(list()).not.toBeNull();
    expect(active()).toBe('Ancona');
    key(field(), 'ArrowDown');
    expect(active()).toBe('Cantù');
    key(field(), 'End');
    expect(active()).toBe('Roma');
    key(field(), 'ArrowDown');
    expect(active()).toBe('Roma');
    key(field(), 'Home');
    expect(active()).toBe('Ancona');
    key(field(), 'ArrowUp');
    expect(active()).toBe('Ancona');
    key(field(), 'End');
    key(field(), 'Enter');
    expect(component.value).toBe('rm');
    expect(list()).toBeNull();
    expect(field().getAttribute('aria-activedescendant')).toBeNull();
  });

  it('should open on the last option with ArrowUp and on the chosen one', async () => {
    key(field(), 'ArrowUp');
    expect(active()).toBe('Roma');
    key(field(), 'Escape');
    set({ value: 4 });
    key(field(), 'ArrowUp');
    expect(active()).toBe('Chieti');
    key(field(), ' ');
    expect(component.value).toBe(4);
  });

  it('should close with Escape without closing an outer dialog', async () => {
    const outer = vi.fn();
    fixture.nativeElement.parentElement.addEventListener('keydown', outer);
    await open();
    const event = key(field(), 'Escape');
    expect(list()).toBeNull();
    expect(event.defaultPrevented).toBe(true);
    expect(outer).not.toHaveBeenCalled();
    key(field(), 'Escape');
    expect(outer).toHaveBeenCalledTimes(1);
  });

  it('should highlight the option that starts with the typed letters', () => {
    vi.useFakeTimers();
    key(field(), 'c');
    expect(list()).not.toBeNull();
    expect(active()).toBe('Cantù');
    key(field(), 'c');
    expect(active()).toBe('Chieti');
    vi.advanceTimersByTime(600);
    key(field(), 'r');
    key(field(), 'o');
    expect(active()).toBe('Roma');
    vi.advanceTimersByTime(600);
    key(field(), 'b');
    expect(active()).toBe('Roma');
  });

  it('should choose many options with multiple', async () => {
    const values: unknown[] = [];
    component.valueChange.subscribe((value) => values.push(value));
    set({ multiple: true, value: [1] });
    await open();
    expect(list()?.getAttribute('aria-multiselectable')).toBe('true');
    option('Chieti').click();
    fixture.detectChanges();
    expect(list()).not.toBeNull();
    key(field(), 'Home');
    key(field(), 'Enter');
    expect(values).toEqual([[1, 4], [4]]);
    option('Roma').click();
    fixture.detectChanges();
    expect(component.value).toEqual([4, 'rm']);
    expect(field().textContent?.trim()).toBe('2 selected');
    expect(option('Roma').getAttribute('aria-selected')).toBe('true');
    expect(option('Ancona').getAttribute('aria-selected')).toBe('false');
  });

  it('should filter the options with the search field', async () => {
    set({ searchable: true });
    await open();
    const search = query<HTMLInputElement>('.ohmyui-select__search-input');
    expect(document.activeElement).toBe(search);
    expect(search.getAttribute('aria-controls')).toBe(list()?.id);
    const press = (target: HTMLElement) => {
      const event = new MouseEvent('mousedown', {
        bubbles: true,
        cancelable: true,
      });
      target.dispatchEvent(event);
      return event.defaultPrevented;
    };
    expect(press(search)).toBe(false);
    expect(press(option('Roma'))).toBe(true);
    expect(field().getAttribute('aria-activedescendant')).toBeNull();
    search.value = 'CANTU';
    search.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(labels()).toEqual(['Cantù']);
    expect(query('[role="status"]').textContent?.trim()).toBe(
      'Options found: 1',
    );
    const id = search.getAttribute('aria-activedescendant') ?? '';
    expect(document.getElementById(id)?.textContent?.trim()).toBe('Cantù');
    search.value = 'zz';
    search.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(labels()).toEqual([]);
    expect(query('.ohmyui-listbox__note').textContent?.trim()).toBe(
      'No options found',
    );
    expect(query('[role="status"]').textContent?.trim()).toBe(
      'No options found',
    );
    search.value = 'chi';
    search.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    key(search, 'Enter');
    expect(component.value).toBe(4);
    expect(list()).toBeNull();
    expect(document.activeElement).toBe(field());
    expect(query('[role="status"]').textContent?.trim()).toBe('');
  });

  it('should start the search when typing on the closed field', async () => {
    set({ searchable: true });
    key(field(), 'm');
    await fixture.whenStable();
    const search = query<HTMLInputElement>('.ohmyui-select__search-input');
    expect(search.value).toBe('m');
    expect(document.activeElement).toBe(search);
    expect(labels()).toEqual(['Roma']);
    key(search, 'Escape');
    expect(list()).toBeNull();
    expect(document.activeElement).toBe(field());
  });

  it('should show the groups with their labels', async () => {
    set({ options: grouped });
    await open();
    const groups = queryAll('[role="group"]');
    expect(groups.length).toBe(2);
    const label = document.getElementById(
      groups[0].getAttribute('aria-labelledby') ?? '',
    );
    expect(label?.textContent?.trim()).toBe('Frontend');
    expect(labels()).toEqual(['Angular', 'React', 'Spring', 'Other']);
    key(field(), 'ArrowDown');
    expect(active()).toBe('React');
    key(field(), 'ArrowDown');
    expect(active()).toBe('Spring');
  });

  it('should show second lines and the searched text in bold', async () => {
    set({
      searchable: true,
      options: [
        { label: 'Angular', value: 'angular', description: 'Signals' },
        { label: 'React', value: 'react' },
      ],
    });
    await open();
    expect(query('.ohmyui-listbox__description').textContent?.trim()).toBe(
      'Signals',
    );
    const search = query<HTMLInputElement>('.ohmyui-select__search-input');
    search.value = 'ang';
    search.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(query('.ohmyui-listbox__match').textContent).toBe('Ang');
  });

  it('should clear the value', () => {
    const values: unknown[] = [];
    const cleared = vi.fn();
    component.valueChange.subscribe((value) => values.push(value));
    component.cleared.subscribe(cleared);
    set({ value: 1 });
    expect(query('.ohmyui-select__clear')).toBeNull();
    set({ clearable: true });
    const clear = query<HTMLButtonElement>('.ohmyui-select__clear');
    expect(clear.getAttribute('aria-label')).toBe('Clear selection');
    clear.click();
    fixture.detectChanges();
    expect(values).toEqual([null]);
    expect(cleared).toHaveBeenCalledTimes(1);
    expect(component.value).toBeNull();
    expect(query('.ohmyui-select__clear')).toBeNull();
    expect(document.activeElement).toBe(field());
  });

  it('should stay closed when disabled or loading', async () => {
    set({ disabled: true });
    expect(field().disabled).toBe(true);
    component.open();
    fixture.detectChanges();
    expect(list()).toBeNull();
    set({ disabled: false, loading: true });
    expect(field().getAttribute('aria-busy')).toBe('true');
    expect(query('.ohmyui-select__spinner')).not.toBeNull();
    expect(query('.ohmyui-select__chevron')).toBeNull();
    await open();
    expect(list()).toBeNull();
  });

  it('should link the messages and set the validation state', () => {
    set({ hint: 'Where you live', required: true });
    const hint = query('.ohmyui-select__hint');
    expect(field().getAttribute('aria-describedby')).toBe(hint.id);
    expect(field().getAttribute('aria-required')).toBe('true');
    expect(field().getAttribute('aria-invalid')).toBeNull();
    set({ errorMessage: 'Choose a city' });
    const error = query('.ohmyui-select__hint');
    expect(error.getAttribute('role')).toBe('alert');
    expect(error.textContent?.trim()).toBe('Choose a city');
    expect(field().getAttribute('aria-invalid')).toBe('true');
    expect(query('.ohmyui-select').classList).toContain(
      'ohmyui-select--invalid',
    );
    set({ errorMessage: '', successMessage: 'Saved' });
    expect(query('.ohmyui-select').classList).toContain('ohmyui-select--valid');
    expect(query('.ohmyui-select__status')).not.toBeNull();
  });

  it('should work with Angular forms', async () => {
    const host = TestBed.createComponent(FormHostComponent);
    host.detectChanges();
    const element = host.nativeElement as HTMLElement;
    const trigger = element.querySelector(
      '.ohmyui-select__trigger',
    ) as HTMLButtonElement;
    const control = host.componentInstance.control;
    expect(trigger.textContent?.trim()).toBe('Cantù');
    control.setValue('rm');
    host.detectChanges();
    expect(trigger.textContent?.trim()).toBe('Roma');
    trigger.click();
    host.detectChanges();
    await host.whenStable();
    (element.querySelector('[role="option"]') as HTMLElement).click();
    host.detectChanges();
    expect(control.value).toBe(1);
    expect(control.touched).toBe(false);
    trigger.dispatchEvent(
      new FocusEvent('focusout', {
        bubbles: true,
        relatedTarget: element.querySelector('#outside'),
      }),
    );
    expect(control.touched).toBe(true);
    control.disable();
    host.detectChanges();
    expect(trigger.disabled).toBe(true);
  });

  it('should close when the pointer or the focus goes outside', async () => {
    const closed = vi.fn();
    component.closed.subscribe(closed);
    await open();
    document.body.dispatchEvent(
      new MouseEvent('pointerdown', { bubbles: true }),
    );
    fixture.detectChanges();
    expect(list()).toBeNull();
    await open();
    field().dispatchEvent(
      new FocusEvent('focusout', {
        bubbles: true,
        relatedTarget: document.body,
      }),
    );
    fixture.detectChanges();
    expect(list()).toBeNull();
    await open();
    field().dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
    fixture.detectChanges();
    expect(list()).not.toBeNull();
    expect(closed).toHaveBeenCalledTimes(2);
  });

  it('should open the list above the field when it does not fit below', async () => {
    let top = 660;
    const rect = HTMLElement.prototype.getBoundingClientRect;
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(
      function (this: HTMLElement): DOMRect {
        if (this.classList.contains('ohmyui-select__field')) {
          return new DOMRect(0, top, 300, 44);
        }
        if (this.classList.contains('ohmyui-listbox')) {
          return new DOMRect(0, 0, 300, 200);
        }
        return rect.call(this);
      },
    );
    const panel = query('.ohmyui-listbox');
    await open();
    expect(panel.dataset['side']).toBe('top');
    component.close();
    fixture.detectChanges();
    top = 100;
    await open();
    expect(panel.dataset['side']).toBe('bottom');
  });

  it('should name the field without a label', () => {
    set({ label: '' });
    expect(query('label')).toBeNull();
    expect(field().getAttribute('aria-label')).toBe('Select an option');
    set({ ariaLabel: 'City' });
    expect(field().getAttribute('aria-label')).toBe('City');
  });

  it('should use the texts of the current language', async () => {
    TestBed.inject(OhmyuiI18n).setLocale('it');
    set({ clearable: true, multiple: true, value: [1, 3], searchable: true });
    expect(field().textContent?.trim()).toBe('2 selezionate');
    expect(query('.ohmyui-select__clear').getAttribute('aria-label')).toBe(
      'Cancella selezione',
    );
    set({ value: [] });
    expect(field().textContent?.trim()).toBe("Seleziona un'opzione");
    await open();
    const search = query<HTMLInputElement>('.ohmyui-select__search-input');
    expect(search.placeholder).toBe('Cerca…');
    expect(search.getAttribute('aria-label')).toBe('Cerca tra le opzioni');
  });

  it('should set the size, the color and the appearance', () => {
    set({ size: 'xl', variant: 'tertiary', appearance: 'filled' });
    const classes = query('.ohmyui-select').classList;
    expect(classes).toContain('ohmyui-select--xl');
    expect(classes).toContain('ohmyui-select--tertiary');
    expect(classes).toContain('ohmyui-select--filled');
  });
});
