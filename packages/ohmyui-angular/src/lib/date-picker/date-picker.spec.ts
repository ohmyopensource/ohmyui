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
 * @file date-picker.spec.ts
 * @description Unit tests of DatePickerComponent: the field and its button,
 * the dialog with the calendar and the focus, the typed date, a range of
 * days, the limits, the clear button, the press outside, Angular forms and
 * the texts in Italian.
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { DatePickerComponent } from './date-picker';
import type { DatePickerValue } from './date-picker';
import { OhmyuiI18n } from '../i18n/i18n';

@Component({
  standalone: true,
  imports: [DatePickerComponent, ReactiveFormsModule],
  template: `
    <ohmyui-date-picker label="Start" [formControl]="control" />
    <button id="outside" type="button">Outside</button>
  `,
})
class FormHostComponent {
  readonly control = new FormControl<DatePickerValue>('2027-01-15');
}

describe('DatePickerComponent', () => {
  let fixture: ComponentFixture<DatePickerComponent>;
  let component: DatePickerComponent;
  let popoverMode: string | null;

  function query<T extends HTMLElement = HTMLElement>(selector: string): T {
    return fixture.nativeElement.querySelector(selector) as T;
  }

  function set(inputs: Record<string, unknown>): void {
    for (const [name, value] of Object.entries(inputs)) {
      fixture.componentRef.setInput(name, value);
    }
    fixture.detectChanges();
  }

  function input(): HTMLInputElement {
    return query('.ohmyui-date-picker__input');
  }

  function toggle(): HTMLButtonElement {
    return query('.ohmyui-date-picker__toggle');
  }

  function dialog(): HTMLElement {
    return query('[role="dialog"]');
  }

  function title(): string {
    return query('.ohmyui-calendar__title').textContent?.trim() ?? '';
  }

  function day(date: string): HTMLButtonElement {
    return query(`[data-date="${date}"]`);
  }

  function focused(): string | undefined {
    return (document.activeElement as HTMLElement | null)?.dataset['date'];
  }

  function type(text: string): void {
    input().value = text;
    input().dispatchEvent(new Event('input'));
    fixture.detectChanges();
  }

  function key(target: HTMLElement, name: string, init = {}): void {
    target.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: name,
        bubbles: true,
        cancelable: true,
        ...init,
      }),
    );
    fixture.detectChanges();
  }

  function open(): void {
    toggle().click();
    fixture.detectChanges();
  }

  beforeEach(async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date(2026, 11, 3, 12));
    await TestBed.configureTestingModule({
      imports: [DatePickerComponent, FormHostComponent],
    }).compileComponents();
    fixture = TestBed.createComponent(DatePickerComponent);
    component = fixture.componentInstance;
    set({ label: 'Delivery' });
    // jsdom hides a popover and cannot show it, so its days could not take
    // the focus: the tests show the dialog as a plain element.
    popoverMode = dialog().getAttribute('popover');
    dialog().removeAttribute('popover');
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('should render a field named by its label with a button', () => {
    const field = input();
    expect(query<HTMLLabelElement>('label').htmlFor).toBe(field.id);
    expect(field.placeholder).toBe('mm/dd/yyyy');
    const format = document.getElementById(component.formatId);
    expect(field.getAttribute('aria-describedby')).toBe(component.formatId);
    expect(format?.textContent?.trim()).toBe('mm/dd/yyyy');
    expect(toggle().getAttribute('aria-label')).toBe('Choose date');
    expect(toggle().getAttribute('aria-haspopup')).toBe('dialog');
    expect(toggle().getAttribute('aria-expanded')).toBe('false');
    expect(toggle().tabIndex).toBe(0);
    expect(popoverMode).toBe('manual');
    expect(dialog().getAttribute('aria-label')).toBe('Choose date');
  });

  it('should open the calendar and choose a day', () => {
    const changed = vi.fn();
    component.valueChange.subscribe(changed);
    toggle().focus();
    open();
    expect(component.isOpen()).toBe(true);
    expect(toggle().getAttribute('aria-expanded')).toBe('true');
    expect(toggle().getAttribute('aria-controls')).toBe(dialog().id);
    expect(title()).toBe('December 2026');
    expect(focused()).toBe('2026-12-03');
    key(document.activeElement as HTMLElement, 'ArrowRight');
    expect(focused()).toBe('2026-12-04');
    day('2026-12-10').click();
    fixture.detectChanges();
    expect(changed).toHaveBeenCalledWith('2026-12-10');
    expect(component.isOpen()).toBe(false);
    expect(input().value).toBe('12/10/2026');
    expect(document.activeElement).toBe(toggle());
    expect(toggle().getAttribute('aria-label')).toBe(
      'Change date, Thursday, December 10, 2026',
    );
  });

  it('should close with Escape and give the focus back', () => {
    set({ value: '2027-03-15' });
    toggle().focus();
    open();
    expect(title()).toBe('March 2027');
    expect(focused()).toBe('2027-03-15');
    key(document.activeElement as HTMLElement, 'PageDown');
    key(document.activeElement as HTMLElement, 'Escape');
    expect(component.isOpen()).toBe(false);
    expect(document.activeElement).toBe(toggle());
    expect(component.value).toBe('2027-03-15');
    open();
    expect(title()).toBe('March 2027');
  });

  it('should read a typed date', () => {
    const changed = vi.fn();
    component.valueChange.subscribe(changed);
    type('12/24/2026');
    key(input(), 'Enter');
    expect(changed).toHaveBeenLastCalledWith('2026-12-24');
    expect(input().value).toBe('12/24/2026');
    type('1-5-27');
    key(input(), 'Enter');
    expect(component.value).toBe('2027-01-05');
    expect(input().value).toBe('01/05/2027');
    type('13/45/2026');
    key(input(), 'Enter');
    expect(component.value).toBe('2027-01-05');
    expect(input().value).toBe('01/05/2027');
    type('02/30/2027');
    key(input(), 'Escape');
    expect(input().value).toBe('01/05/2027');
    type('');
    key(input(), 'Enter');
    expect(component.value).toBeNull();
    expect(changed).toHaveBeenCalledTimes(3);
  });

  it('should keep the typed dates within the limits', () => {
    set({
      min: '2026-12-01',
      max: '2026-12-31',
      isDateDisabled: (date: string) => date === '2026-12-25',
      value: '2026-12-10',
    });
    for (const text of ['11/30/2026', '01/01/2027', '12/25/2026']) {
      type(text);
      key(input(), 'Enter');
      expect(component.value).toBe('2026-12-10');
    }
    type('12/24/2026');
    key(input(), 'Enter');
    expect(component.value).toBe('2026-12-24');
  });

  it('should read a typed date on Alt + Arrow Down and on blur', () => {
    input().focus();
    type('05/20/2027');
    key(input(), 'ArrowDown', { altKey: true });
    expect(component.isOpen()).toBe(true);
    expect(component.value).toBe('2027-05-20');
    expect(title()).toBe('May 2027');
    expect(focused()).toBe('2027-05-20');
    key(document.activeElement as HTMLElement, 'Escape');
    expect(document.activeElement).toBe(input());
    type('06/02/2027');
    input().dispatchEvent(new FocusEvent('blur', { relatedTarget: toggle() }));
    expect(component.value).toBe('2027-06-02');
    expect(component.isOpen()).toBe(false);
  });

  it('should choose a range of days', () => {
    const changed = vi.fn();
    component.valueChange.subscribe(changed);
    set({ range: true });
    expect(input().placeholder).toBe('mm/dd/yyyy – mm/dd/yyyy');
    expect(toggle().getAttribute('aria-label')).toBe('Choose dates');
    open();
    day('2026-12-10').click();
    fixture.detectChanges();
    expect(component.isOpen()).toBe(true);
    expect(changed).not.toHaveBeenCalled();
    day('2026-12-07').click();
    fixture.detectChanges();
    expect(changed).toHaveBeenCalledWith({
      start: '2026-12-07',
      end: '2026-12-10',
    });
    expect(component.isOpen()).toBe(false);
    expect(input().value).toBe('12/07/2026 – 12/10/2026');
    expect(toggle().getAttribute('aria-label')).toBe(
      'Change dates, Monday, December 7, 2026 to Thursday, December 10, 2026',
    );
    type('12/20/2026 - 12/18/2026');
    key(input(), 'Enter');
    expect(component.value).toEqual({
      start: '2026-12-18',
      end: '2026-12-20',
    });
    type('12/20/2026');
    key(input(), 'Enter');
    expect(input().value).toBe('12/18/2026 – 12/20/2026');
  });

  it('should drop a range without its last day when it closes', () => {
    set({ range: true, value: { start: '2026-12-07', end: '2026-12-10' } });
    open();
    day('2026-12-15').click();
    fixture.detectChanges();
    expect(
      day('2026-12-07').parentElement?.getAttribute('aria-selected'),
    ).toBeNull();
    key(document.activeElement as HTMLElement, 'Escape');
    expect(component.value).toEqual({
      start: '2026-12-07',
      end: '2026-12-10',
    });
    open();
    expect(day('2026-12-07').parentElement?.getAttribute('aria-selected')).toBe(
      'true',
    );
    expect(
      day('2026-12-15').parentElement?.getAttribute('aria-selected'),
    ).toBeNull();
  });

  it('should clear the value', () => {
    const cleared = vi.fn();
    component.cleared.subscribe(cleared);
    set({ clearable: true, value: '2026-12-10' });
    const button = query<HTMLButtonElement>(
      '.ohmyui-date-picker__button:not(.ohmyui-date-picker__toggle)',
    );
    expect(button.getAttribute('aria-label')).toBe('Clear');
    button.click();
    fixture.detectChanges();
    expect(component.value).toBeNull();
    expect(input().value).toBe('');
    expect(cleared).toHaveBeenCalled();
    expect(document.activeElement).toBe(input());
  });

  it('should show the messages and the disabled state', () => {
    set({ hint: 'Weekdays only.' });
    expect(input().getAttribute('aria-describedby')).toBe(
      `${component.formatId} ${component.hintId}`,
    );
    set({ hint: '', errorMessage: 'Choose a date.' });
    expect(input().getAttribute('aria-invalid')).toBe('true');
    expect(query('[role="alert"]').textContent?.trim()).toBe('Choose a date.');
    set({ errorMessage: '', disabled: true });
    expect(input().disabled).toBe(true);
    expect(toggle().disabled).toBe(true);
    component.open();
    expect(component.isOpen()).toBe(false);
  });

  it('should work with Angular forms and a press outside', () => {
    const host = TestBed.createComponent(FormHostComponent);
    host.detectChanges();
    const element = host.nativeElement as HTMLElement;
    const control = host.componentInstance.control;
    const field = element.querySelector('input') as HTMLInputElement;
    expect(field.value).toBe('01/15/2027');
    field.value = '02/01/2027';
    field.dispatchEvent(new Event('input'));
    element
      .querySelector('#outside')
      ?.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true }));
    host.detectChanges();
    expect(control.value).toBe('2027-02-01');
    control.setValue('2027-03-01');
    host.detectChanges();
    expect(field.value).toBe('03/01/2027');
    field.dispatchEvent(
      new FocusEvent('focusout', {
        bubbles: true,
        relatedTarget: element.querySelector('#outside'),
      }),
    );
    expect(control.touched).toBe(true);
    control.disable();
    host.detectChanges();
    expect(field.disabled).toBe(true);
  });

  it('should close when Tab leaves the page, not when the window loses the focus', () => {
    open();
    const focusedDay = document.activeElement as HTMLElement;
    const leave = (): void => {
      focusedDay.dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
      fixture.detectChanges();
    };
    leave();
    expect(component.isOpen()).toBe(true);
    key(focusedDay, 'Tab');
    leave();
    expect(component.isOpen()).toBe(false);
  });

  it('should use the language of the texts', () => {
    TestBed.inject(OhmyuiI18n).setLocale('it');
    set({ value: '2026-12-03' });
    expect(input().value).toBe('03/12/2026');
    expect(input().placeholder).toBe('gg/mm/aaaa');
    expect(toggle().getAttribute('aria-label')).toBe(
      'Cambia la data, giovedì 3 dicembre 2026',
    );
    type('24/12/2026');
    key(input(), 'Enter');
    expect(component.value).toBe('2026-12-24');
    open();
    expect(dialog().getAttribute('aria-label')).toBe('Scegli la data');
    expect(title()).toBe('Dicembre 2026');
  });
});
