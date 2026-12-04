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
 * @file otp.spec.ts
 * @description Unit tests of OtpComponent: the native input and the boxes,
 * typing and the accepted characters, the code completed, Backspace and
 * Delete, the arrows, pasting, the click on a box, hidden characters,
 * groups, the messages, Angular forms and the texts in Italian.
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { OtpComponent } from './otp';
import { OhmyuiI18n } from '../i18n/i18n';

@Component({
  standalone: true,
  imports: [OtpComponent, ReactiveFormsModule],
  template: `<ohmyui-otp label="Code" [length]="4" [formControl]="control" />`,
})
class FormHostComponent {
  readonly control = new FormControl('12');
}

describe('OtpComponent', () => {
  let fixture: ComponentFixture<OtpComponent>;
  let component: OtpComponent;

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
    return query('.ohmyui-otp__input');
  }

  /** Types text as the browser does: it replaces the selection. */
  function type(text: string): void {
    const field = input();
    for (const char of text) {
      const start = field.selectionStart ?? field.value.length;
      const end = field.selectionEnd ?? start;
      field.value = field.value.slice(0, start) + char + field.value.slice(end);
      field.setSelectionRange(start + 1, start + 1);
      field.dispatchEvent(new Event('input'));
      fixture.detectChanges();
    }
  }

  function edit(inputType: string, data: string | null = null): boolean {
    const event = new InputEvent('beforeinput', {
      inputType,
      data,
      cancelable: true,
    });
    input().dispatchEvent(event);
    fixture.detectChanges();
    return event.defaultPrevented;
  }

  function key(name: string): void {
    input().dispatchEvent(
      new KeyboardEvent('keydown', { key: name, cancelable: true }),
    );
    fixture.detectChanges();
  }

  function paste(text: string): void {
    const event = new Event('paste', { cancelable: true });
    Object.defineProperty(event, 'clipboardData', {
      value: { getData: () => text },
    });
    input().dispatchEvent(event);
    fixture.detectChanges();
  }

  function active(): number {
    return queryAll('.ohmyui-otp__box').findIndex((box) =>
      box.classList.contains('ohmyui-otp__box--active'),
    );
  }

  function chars(): string {
    return queryAll('.ohmyui-otp__char')
      .map((char) => char.textContent?.trim() || '_')
      .join('');
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OtpComponent, FormHostComponent],
    }).compileComponents();
    fixture = TestBed.createComponent(OtpComponent);
    component = fixture.componentInstance;
    set({ label: 'Verification code' });
  });

  it('should render one native input over six boxes', () => {
    const field = input();
    expect(query<HTMLLabelElement>('label').htmlFor).toBe(field.id);
    expect(field.getAttribute('autocomplete')).toBe('one-time-code');
    expect(field.getAttribute('inputmode')).toBe('numeric');
    expect(field.getAttribute('maxlength')).toBe('6');
    expect(field.type).toBe('text');
    expect(field.getAttribute('aria-describedby')).toBe(
      component.descriptionId,
    );
    expect(document.getElementById(component.descriptionId)?.textContent).toBe(
      '6-digit code',
    );
    expect(queryAll('.ohmyui-otp__box')).toHaveLength(6);
    expect(query('.ohmyui-otp__boxes').getAttribute('aria-hidden')).toBe(
      'true',
    );
  });

  it('should fill the boxes as the user types and emit the full code', () => {
    const changed = vi.fn();
    const completed = vi.fn();
    component.valueChange.subscribe(changed);
    component.completed.subscribe(completed);
    input().focus();
    fixture.detectChanges();
    expect(active()).toBe(0);
    type('12a3');
    expect(component.value).toBe('123');
    expect(chars()).toBe('123___');
    expect(active()).toBe(3);
    expect(completed).not.toHaveBeenCalled();
    type('456');
    expect(component.value).toBe('123456');
    expect(active()).toBe(5);
    expect(completed).toHaveBeenCalledWith('123456');
    expect(changed).toHaveBeenCalledTimes(6);
  });

  it('should clear the boxes with Backspace and Delete', () => {
    set({ value: '1234' });
    input().focus();
    fixture.detectChanges();
    expect(active()).toBe(4);
    edit('deleteContentBackward');
    expect(component.value).toBe('123');
    expect(active()).toBe(3);
    key('ArrowLeft');
    key('ArrowLeft');
    expect(active()).toBe(1);
    expect(input().selectionStart).toBe(1);
    expect(input().selectionEnd).toBe(2);
    edit('deleteContentForward');
    expect(component.value).toBe('13');
    expect(active()).toBe(1);
    edit('deleteContentBackward');
    expect(component.value).toBe('1');
    expect(active()).toBe(0);
  });

  it('should move between the boxes and replace a character', () => {
    set({ value: '123456' });
    input().focus();
    fixture.detectChanges();
    expect(active()).toBe(5);
    key('Home');
    expect(active()).toBe(0);
    key('ArrowRight');
    key('ArrowRight');
    expect(active()).toBe(2);
    expect(edit('insertText', 'x')).toBe(true);
    expect(edit('insertText', '9')).toBe(false);
    type('9');
    expect(component.value).toBe('129456');
    expect(active()).toBe(3);
    key('End');
    expect(input().selectionStart).toBe(6);
  });

  it('should paste a code', () => {
    const completed = vi.fn();
    component.completed.subscribe(completed);
    input().focus();
    paste('Your code: 123-456');
    expect(component.value).toBe('123456');
    expect(completed).toHaveBeenCalledWith('123456');
    set({ value: '12' });
    key('End');
    paste('7 8');
    expect(component.value).toBe('1278');
    expect(active()).toBe(4);
    paste('abc');
    expect(component.value).toBe('1278');
  });

  it('should move the caret to the box under the pointer', () => {
    set({ value: '1234' });
    input().focus();
    queryAll('.ohmyui-otp__box').forEach((box, index) => {
      vi.spyOn(box, 'getBoundingClientRect').mockReturnValue(
        new DOMRect(index * 50, 0, 42, 42),
      );
    });
    input().dispatchEvent(new MouseEvent('click', { clientX: 60 }));
    fixture.detectChanges();
    expect(active()).toBe(1);
    expect(input().selectionStart).toBe(1);
    input().dispatchEvent(new MouseEvent('click', { clientX: 290 }));
    fixture.detectChanges();
    expect(active()).toBe(4);
  });

  it('should hide the characters and show the groups', () => {
    set({ masked: true, groupSize: 3, value: '12' });
    expect(input().type).toBe('password');
    expect(chars()).toBe('______');
    const dots = queryAll('.ohmyui-otp__dot');
    expect(dots.filter((dot) => !dot.hidden)).toHaveLength(2);
    const separators = queryAll('.ohmyui-otp__separator');
    expect(separators.map((separator) => separator.hidden)).toEqual([
      true,
      true,
      false,
      true,
      true,
      true,
    ]);
  });

  it('should accept letters in the alphanumeric mode', () => {
    set({ mode: 'alphanumeric', length: 4 });
    expect(input().getAttribute('inputmode')).toBe('text');
    expect(document.getElementById(component.descriptionId)?.textContent).toBe(
      '4-character code',
    );
    input().focus();
    type('a-B9z');
    expect(component.value).toBe('aB9z');
    set({ mode: 'numeric' });
    expect(component.value).toBe('9');
  });

  it('should show the messages and the disabled state', () => {
    set({ hint: 'Sent by text message.' });
    expect(input().getAttribute('aria-describedby')).toBe(
      `${component.descriptionId} ${component.hintId}`,
    );
    set({ hint: '', errorMessage: 'The code is not valid.' });
    expect(input().getAttribute('aria-invalid')).toBe('true');
    expect(query('[role="alert"]').textContent?.trim()).toBe(
      'The code is not valid.',
    );
    set({ errorMessage: '', disabled: true });
    expect(input().disabled).toBe(true);
  });

  it('should work with Angular forms', () => {
    const host = TestBed.createComponent(FormHostComponent);
    host.detectChanges();
    const element = host.nativeElement as HTMLElement;
    const control = host.componentInstance.control;
    const field = element.querySelector('input') as HTMLInputElement;
    expect(field.value).toBe('12');
    expect(element.querySelectorAll('.ohmyui-otp__box')).toHaveLength(4);
    field.focus();
    field.value = '1234';
    field.setSelectionRange(4, 4);
    field.dispatchEvent(new Event('input'));
    expect(control.value).toBe('1234');
    field.dispatchEvent(new FocusEvent('blur'));
    expect(control.touched).toBe(true);
    control.setValue('9');
    host.detectChanges();
    expect(field.value).toBe('9');
    control.disable();
    host.detectChanges();
    expect(field.disabled).toBe(true);
  });

  it('should use the language of the texts', () => {
    TestBed.inject(OhmyuiI18n).setLocale('it');
    set({ label: '' });
    expect(input().getAttribute('aria-label')).toBe('Codice di verifica');
    expect(document.getElementById(component.descriptionId)?.textContent).toBe(
      'Codice di 6 cifre',
    );
  });
});
