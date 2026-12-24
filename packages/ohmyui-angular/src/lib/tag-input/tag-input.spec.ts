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
 * @file tag-input.spec.ts
 * @description Unit tests of TagInputComponent: the tags added with Enter,
 * a separator, a paste or on blur, the repeated tags and the limit with its
 * counter, the removal with Backspace, the arrows between the tags and the
 * remove buttons, the suggestions, the clear button, Angular forms and the
 * texts in Italian.
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { TagInputComponent } from './tag-input';
import { OhmyuiI18n } from '../i18n/i18n';

const suggestions = ['Angular', 'React', 'Spring Boot', 'Svelte', 'Vue'];

@Component({
  standalone: true,
  imports: [TagInputComponent, ReactiveFormsModule],
  template: `
    <ohmyui-tag-input label="Skills" [formControl]="control" />
    <button id="outside" type="button">Outside</button>
  `,
})
class FormHostComponent {
  readonly control = new FormControl<string[]>(['Java']);
}

describe('TagInputComponent', () => {
  let fixture: ComponentFixture<TagInputComponent>;
  let component: TagInputComponent;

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
    return query('.ohmyui-tag-input__input');
  }

  function tags(): string[] {
    return queryAll('.ohmyui-tag-input__tag-text').map(
      (el) => el.textContent?.trim() ?? '',
    );
  }

  function removeButtons(): HTMLButtonElement[] {
    return queryAll('.ohmyui-tag-input__remove') as HTMLButtonElement[];
  }

  function type(text: string): void {
    input().value = text;
    input().dispatchEvent(new Event('input'));
    fixture.detectChanges();
  }

  function key(name: string, target: HTMLElement = input()): KeyboardEvent {
    const event = new KeyboardEvent('keydown', {
      key: name,
      bubbles: true,
      cancelable: true,
    });
    target.dispatchEvent(event);
    fixture.detectChanges();
    return event;
  }

  function status(): string {
    return query('[role="status"]').textContent?.trim() ?? '';
  }

  function labels(): string[] {
    return queryAll('[role="option"]').map(
      (el) => el.textContent?.trim() ?? '',
    );
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TagInputComponent],
    }).compileComponents();
    fixture = TestBed.createComponent(TagInputComponent);
    component = fixture.componentInstance;
    set({ label: 'Skills', placeholder: 'Add a skill', debounce: 0 });
  });

  it('should render a text field named by its label and a list of tags', () => {
    set({ value: ['Java', 'Kotlin'] });
    expect(query<HTMLLabelElement>('label').htmlFor).toBe(input().id);
    expect(input().getAttribute('role')).toBeNull();
    expect(input().getAttribute('aria-expanded')).toBeNull();
    expect(query('ul').children).toHaveLength(2);
    expect(tags()).toEqual(['Java', 'Kotlin']);
    expect(removeButtons()[0].getAttribute('aria-label')).toBe('Remove Java');
    expect(removeButtons()[0].tabIndex).toBe(-1);
    expect(input().placeholder).toBe('');
    set({ value: [] });
    expect(input().placeholder).toBe('Add a skill');
  });

  it('should add the typed text with Enter and with a separator', () => {
    const changed = vi.fn();
    const added = vi.fn();
    component.valueChange.subscribe(changed);
    component.added.subscribe(added);
    type('  Angular ');
    const enter = key('Enter');
    expect(enter.defaultPrevented).toBe(true);
    expect(tags()).toEqual(['Angular']);
    expect(input().value).toBe('');
    expect(changed).toHaveBeenLastCalledWith(['Angular']);
    expect(added).toHaveBeenCalledWith('Angular');
    expect(status()).toBe('Tag added: Angular');
    type('Spring');
    const comma = key(',');
    expect(comma.defaultPrevented).toBe(true);
    expect(tags()).toEqual(['Angular', 'Spring']);
    expect(key(',').defaultPrevented).toBe(true);
    expect(key('Enter').defaultPrevented).toBe(false);
    expect(tags()).toHaveLength(2);
    set({ separators: [';', ' '] });
    type('Java');
    key(' ');
    expect(tags()).toEqual(['Angular', 'Spring', 'Java']);
  });

  it('should refuse a repeated tag and a tag beyond the limit', () => {
    set({ value: ['Java'], maxTags: 2 });
    const count = query('.ohmyui-tag-input__count');
    expect(count.textContent).toContain('1/2');
    expect(input().getAttribute('aria-describedby')).toBe(count.id);
    expect(count.querySelector('.ohmyui-tag-input__hidden')?.textContent).toBe(
      '1 of 2 tags',
    );
    type('JAVA');
    key('Enter');
    expect(tags()).toEqual(['Java']);
    expect(input().value).toBe('JAVA');
    expect(status()).toBe('Tag already added: JAVA');
    type('Go');
    key('Enter');
    type('Rust');
    key('Enter');
    expect(tags()).toEqual(['Java', 'Go']);
    expect(status()).toBe('You can add up to 2 tags');
    expect(count.classList).toContain('ohmyui-tag-input__count--full');
    set({ allowDuplicates: true, maxTags: 0 });
    type('java');
    key('Enter');
    expect(tags()).toEqual(['Java', 'Go', 'java']);
  });

  it('should remove the last tag with Backspace in the empty field', () => {
    const removed = vi.fn();
    component.removed.subscribe(removed);
    set({ value: ['Java', 'Go'] });
    type('x');
    expect(key('Backspace').defaultPrevented).toBe(false);
    type('');
    expect(key('Backspace').defaultPrevented).toBe(true);
    expect(tags()).toEqual(['Java']);
    expect(removed).toHaveBeenCalledWith('Go');
    expect(status()).toBe('Tag removed: Go');
  });

  it('should move between the tags with the arrows and remove one', () => {
    set({ value: ['Java', 'Go', 'Rust'] });
    key('ArrowLeft');
    expect(document.activeElement).toBe(removeButtons()[2]);
    key('ArrowLeft', removeButtons()[2]);
    expect(document.activeElement).toBe(removeButtons()[1]);
    key('Home', removeButtons()[1]);
    expect(document.activeElement).toBe(removeButtons()[0]);
    key('End', removeButtons()[0]);
    expect(document.activeElement).toBe(removeButtons()[2]);
    key('ArrowRight', removeButtons()[2]);
    expect(document.activeElement).toBe(input());
    key('ArrowLeft');
    key('ArrowLeft', removeButtons()[2]);
    key('Delete', removeButtons()[1]);
    expect(tags()).toEqual(['Java', 'Rust']);
    expect(document.activeElement).toBe(removeButtons()[1]);
    key('Backspace', removeButtons()[1]);
    expect(tags()).toEqual(['Java']);
    expect(document.activeElement).toBe(removeButtons()[0]);
    key('Escape', removeButtons()[0]);
    expect(document.activeElement).toBe(input());
  });

  it('should remove a tag with its button', () => {
    set({ value: ['Java', 'Go', 'Rust'] });
    removeButtons()[0].dispatchEvent(
      new MouseEvent('click', { bubbles: true, detail: 1 }),
    );
    fixture.detectChanges();
    expect(tags()).toEqual(['Go', 'Rust']);
    expect(document.activeElement).toBe(input());
    removeButtons()[0].focus();
    removeButtons()[0].dispatchEvent(
      new MouseEvent('click', { bubbles: true, detail: 0 }),
    );
    fixture.detectChanges();
    expect(tags()).toEqual(['Rust']);
    expect(document.activeElement).toBe(removeButtons()[0]);
  });

  it('should split a pasted list into tags', () => {
    set({ value: ['Go'] });
    const paste = (text: string): Event => {
      const event = new Event('paste', { bubbles: true, cancelable: true });
      Object.assign(event, {
        clipboardData: { getData: () => text },
      });
      input().dispatchEvent(event);
      fixture.detectChanges();
      return event;
    };
    expect(paste('Rust').defaultPrevented).toBe(false);
    type('Ja');
    expect(paste('va, Kotlin\nGo\n, Scala').defaultPrevented).toBe(true);
    expect(tags()).toEqual(['Go', 'Java', 'Kotlin', 'Scala']);
    expect(input().value).toBe('');
  });

  it('should add the typed text when the focus leaves', () => {
    type('Java');
    input().dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
    fixture.detectChanges();
    expect(tags()).toEqual([]);
    input().dispatchEvent(
      new FocusEvent('focusout', {
        bubbles: true,
        relatedTarget: document.body,
      }),
    );
    fixture.detectChanges();
    expect(tags()).toEqual(['Java']);
    set({ addOnBlur: false });
    type('Go');
    document.body.dispatchEvent(
      new MouseEvent('pointerdown', { bubbles: true }),
    );
    fixture.detectChanges();
    expect(tags()).toEqual(['Java']);
    expect(input().value).toBe('Go');
  });

  it('should suggest the matching tags that are not added yet', () => {
    set({ suggestions, value: ['React'] });
    expect(input().getAttribute('role')).toBe('combobox');
    expect(input().getAttribute('aria-expanded')).toBe('false');
    type('v');
    expect(input().getAttribute('aria-expanded')).toBe('true');
    expect(labels()).toEqual(['Svelte', 'Vue']);
    expect(status()).toBe('Options found: 2');
    key('ArrowDown');
    const id = input().getAttribute('aria-activedescendant') as string;
    expect(document.getElementById(id)?.textContent?.trim()).toBe('Vue');
    key('Enter');
    expect(tags()).toEqual(['React', 'Vue']);
    expect(input().getAttribute('aria-expanded')).toBe('false');
    type('angular');
    key(',');
    expect(tags()).toEqual(['React', 'Vue', 'Angular']);
    type('');
    key('ArrowDown');
    expect(labels()).toEqual(['Spring Boot', 'Svelte']);
    (queryAll('[role="option"]')[1] as HTMLElement).click();
    fixture.detectChanges();
    expect(tags()).toEqual(['React', 'Vue', 'Angular', 'Svelte']);
    type('xyz');
    expect(input().getAttribute('aria-expanded')).toBe('false');
    expect(key('Escape').defaultPrevented).toBe(true);
    expect(input().value).toBe('');
    expect(input().getAttribute('aria-expanded')).toBe('false');
    expect(key('Escape').defaultPrevented).toBe(false);
  });

  it('should accept only the suggestions without allowCustom', () => {
    set({ suggestions, allowCustom: false });
    type('Java');
    expect(query('.ohmyui-listbox__note').textContent?.trim()).toBe(
      'No options found',
    );
    key('Enter');
    expect(tags()).toEqual([]);
    expect(input().value).toBe('Java');
    type('vue');
    key(',');
    expect(tags()).toEqual(['Vue']);
  });

  it('should remove all the tags with the clear button', () => {
    const removed = vi.fn();
    component.removed.subscribe(removed);
    set({ clearable: true });
    expect(query('.ohmyui-tag-input__clear')).toBeNull();
    set({ value: ['Java', 'Go'] });
    query<HTMLButtonElement>('.ohmyui-tag-input__clear').click();
    fixture.detectChanges();
    expect(tags()).toEqual([]);
    expect(removed).toHaveBeenCalledTimes(2);
    expect(document.activeElement).toBe(input());
  });

  it('should focus the field on a click in the field or on the label', () => {
    set({ value: ['Java'] });
    query('.ohmyui-tag-input__tag-text').click();
    expect(document.activeElement).toBe(input());
    input().blur();
    query('label').click();
    expect(document.activeElement).toBe(input());
  });

  it('should link the messages and set the states', () => {
    set({ hint: 'Up to five', required: true, value: ['Java'] });
    expect(input().getAttribute('aria-describedby')).toBe(
      query('.ohmyui-tag-input__hint').id,
    );
    expect(input().getAttribute('aria-required')).toBe('true');
    set({ errorMessage: 'Add a skill' });
    expect(input().getAttribute('aria-invalid')).toBe('true');
    set({ disabled: true });
    expect(input().disabled).toBe(true);
    expect(removeButtons()).toHaveLength(0);
    set({ size: 'sm', variant: 'secondary', appearance: 'filled' });
    const classes = query('.ohmyui-tag-input').classList;
    expect(classes).toContain('ohmyui-tag-input--sm');
    expect(classes).toContain('ohmyui-tag-input--secondary');
    expect(classes).toContain('ohmyui-tag-input--filled');
    expect(classes).toContain('ohmyui-tag-input--disabled');
  });

  it('should emit the typed text for suggestions from a server', () => {
    vi.useFakeTimers();
    const search = vi.fn();
    component.searchChange.subscribe(search);
    set({ suggestions: [], debounce: 200 });
    type('sp');
    vi.advanceTimersByTime(200);
    expect(search).toHaveBeenCalledWith('sp');
    set({ loading: true });
    expect(query('.ohmyui-listbox__note').textContent?.trim()).toBe(
      'Loading options…',
    );
    expect(query('.ohmyui-tag-input__spinner')).not.toBeNull();
    set({ loading: false, suggestions: ['Spring', 'Spark'] });
    expect(labels()).toEqual(['Spring', 'Spark']);
    vi.useRealTimers();
  });

  it('should work with Angular forms', () => {
    const host = TestBed.createComponent(FormHostComponent);
    host.detectChanges();
    const element = host.nativeElement as HTMLElement;
    const field = element.querySelector('input') as HTMLInputElement;
    const control = host.componentInstance.control;
    expect(element.querySelectorAll('li')).toHaveLength(1);
    control.setValue(['Java', 'Go']);
    host.detectChanges();
    expect(element.querySelectorAll('li')).toHaveLength(2);
    field.value = 'Rust';
    field.dispatchEvent(new Event('input'));
    field.dispatchEvent(
      new FocusEvent('focusout', {
        bubbles: true,
        relatedTarget: element.querySelector('#outside'),
      }),
    );
    host.detectChanges();
    expect(control.value).toEqual(['Java', 'Go', 'Rust']);
    expect(control.touched).toBe(true);
    control.disable();
    host.detectChanges();
    expect(field.disabled).toBe(true);
  });

  it('should use the texts of the current language', () => {
    TestBed.inject(OhmyuiI18n).setLocale('it');
    set({ value: ['Java'], maxTags: 3, clearable: true });
    expect(removeButtons()[0].getAttribute('aria-label')).toBe('Rimuovi Java');
    expect(query('.ohmyui-tag-input__clear').getAttribute('aria-label')).toBe(
      'Rimuovi tutti i tag',
    );
    expect(
      query('.ohmyui-tag-input__count .ohmyui-tag-input__hidden').textContent,
    ).toBe('1 tag su 3');
    type('Go');
    key('Enter');
    expect(status()).toBe('Tag aggiunto: Go');
  });
});
