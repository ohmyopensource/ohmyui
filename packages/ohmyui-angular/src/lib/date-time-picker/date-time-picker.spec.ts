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
 * @file date-time-picker.spec.ts
 * @description Unit tests of DateTimePickerComponent: the field and its
 * button, the dialog with the calendar and the columns, a day chosen before
 * and after a time, Escape, Enter and Done, the typed day and time, the
 * limits of the days and of the times, the 24-hour clock with seconds in
 * Italian, the Now and clear buttons and Angular forms.
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { DateTimePickerComponent } from './date-time-picker';
import type { DateTimePickerValue } from './date-time-picker';
import { OhmyuiI18n } from '../i18n/i18n';

@Component({
  standalone: true,
  imports: [DateTimePickerComponent, ReactiveFormsModule],
  template: `<ohmyui-date-time-picker label="Start" [formControl]="control" />`,
})
class FormHostComponent {
  readonly control = new FormControl<DateTimePickerValue>('2027-01-15T09:30');
}

describe('DateTimePickerComponent', () => {
  let fixture: ComponentFixture<DateTimePickerComponent>;
  let component: DateTimePickerComponent;
  let popoverMode: string | null;

  function query<T extends HTMLElement = HTMLElement>(selector: string): T {
    return fixture.nativeElement.querySelector(selector) as T;
  }

  function all(selector: string): HTMLElement[] {
    return Array.from(fixture.nativeElement.querySelectorAll(selector));
  }

  function set(inputs: Record<string, unknown>): void {
    for (const [name, value] of Object.entries(inputs)) {
      fixture.componentRef.setInput(name, value);
    }
    fixture.detectChanges();
  }

  function input(): HTMLInputElement {
    return query('.ohmyui-date-time-picker__input');
  }

  function toggle(): HTMLButtonElement {
    return query('.ohmyui-date-time-picker__toggle');
  }

  function dialog(): HTMLElement {
    return query('[role="dialog"]');
  }

  function day(date: string): HTMLButtonElement {
    return query(`[data-date="${date}"]`);
  }

  function option(name: string, text: string): HTMLElement {
    const options = Array.from(
      query(
        `[role="listbox"][aria-label="${name}"]`,
      ).querySelectorAll<HTMLElement>('[role="option"]'),
    );
    return options.find((o) => o.textContent?.trim() === text) as HTMLElement;
  }

  function type(text: string): void {
    input().value = text;
    input().dispatchEvent(new Event('input'));
    fixture.detectChanges();
  }

  function key(target: Element | null, name: string): void {
    target?.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: name,
        bubbles: true,
        cancelable: true,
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
    vi.setSystemTime(new Date(2026, 11, 3, 12, 7));
    await TestBed.configureTestingModule({
      imports: [DateTimePickerComponent, FormHostComponent],
    }).compileComponents();
    fixture = TestBed.createComponent(DateTimePickerComponent);
    component = fixture.componentInstance;
    set({ label: 'Meeting' });
    // jsdom hides a popover and cannot show it, so its days and options
    // could not take the focus: the tests show the dialog as a plain element.
    popoverMode = dialog().getAttribute('popover');
    dialog().removeAttribute('popover');
  });

  afterEach(() => {
    vi.useRealTimers();
    TestBed.inject(OhmyuiI18n).setLocale('en');
  });

  it('should render a field named by its label with a button', () => {
    const field = input();
    expect(query<HTMLLabelElement>('label').htmlFor).toBe(field.id);
    expect(field.placeholder).toBe('mm/dd/yyyy, hh:mm AM/PM');
    expect(
      document.getElementById(component.formatId)?.textContent?.trim(),
    ).toBe('mm/dd/yyyy, hh:mm AM/PM');
    expect(toggle().getAttribute('aria-label')).toBe('Choose date and time');
    expect(toggle().getAttribute('aria-haspopup')).toBe('dialog');
    expect(popoverMode).toBe('manual');
    expect(dialog().getAttribute('aria-label')).toBe('Choose date and time');
    expect(dialog().querySelector('ohmyui-calendar')).not.toBeNull();
    expect(
      all('[role="listbox"]').map((c) => c.getAttribute('aria-label')),
    ).toEqual(['Hours', 'Minutes', 'AM or PM']);
  });

  it('should choose a day, then a time, and stay open', () => {
    const changed = vi.fn();
    component.valueChange.subscribe(changed);
    toggle().focus();
    open();
    expect(toggle().getAttribute('aria-expanded')).toBe('true');
    expect((document.activeElement as HTMLElement).dataset['date']).toBe(
      '2026-12-03',
    );
    day('2026-12-10').click();
    fixture.detectChanges();
    expect(changed).toHaveBeenLastCalledWith('2026-12-10T12:07');
    expect(toggle().getAttribute('aria-expanded')).toBe('true');
    expect(input().value).toBe('12/10/2026, 12:07 PM');
    option('Minutes', '45').click();
    fixture.detectChanges();
    expect(component.value).toBe('2026-12-10T12:45');
    option('AM or PM', 'AM').click();
    fixture.detectChanges();
    expect(component.value).toBe('2026-12-10T00:45');
    expect(toggle().getAttribute('aria-label')).toBe(
      'Change date and time, Thursday, December 10, 2026, 12:45 AM',
    );
    key(document.activeElement, 'Enter');
    expect(toggle().getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(toggle());
  });

  it('should give a time chosen first the day of today', () => {
    open();
    option('Hours', '3').click();
    fixture.detectChanges();
    expect(component.value).toBe('2026-12-03T15:07');
    query<HTMLButtonElement>('.ohmyui-date-time-picker__action--done').click();
    fixture.detectChanges();
    expect(toggle().getAttribute('aria-expanded')).toBe('false');
  });

  it('should give back the value with Escape', () => {
    set({ value: '2027-03-15T10:30' });
    toggle().focus();
    open();
    day('2027-03-16').click();
    option('Minutes', '00').click();
    fixture.detectChanges();
    expect(component.value).toBe('2027-03-16T10:00');
    key(document.activeElement, 'Escape');
    expect(component.value).toBe('2027-03-15T10:30');
    expect(toggle().getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(toggle());
    open();
    input().focus();
    type('04/20/2027, 9:00');
    key(input(), 'Escape');
    expect(component.value).toBe('2027-03-15T10:30');
    expect(input().value).toBe('03/15/2027, 10:30 AM');
  });

  it('should read a typed day and time', () => {
    type('12/24/2026, 7:15 pm');
    key(input(), 'Enter');
    expect(component.value).toBe('2026-12-24T19:15');
    expect(input().value).toBe('12/24/2026, 7:15 PM');
    type('12/25/2026');
    key(input(), 'Enter');
    expect(component.value).toBe('2026-12-25T19:15');
    type('12/26/2026 0830');
    key(input(), 'Enter');
    expect(component.value).toBe('2026-12-26T08:30');
    type('12/26/2026, later');
    key(input(), 'Enter');
    expect(component.value).toBe('2026-12-26T08:30');
    type('');
    key(input(), 'Enter');
    expect(component.value).toBeNull();
  });

  it('should keep the days and the times within the limits', () => {
    set({
      min: '2026-12-05T09:30',
      max: '2026-12-20T17:00',
      minuteStep: 15,
      hourCycle: 24,
      isDateDisabled: (date: string) => date === '2026-12-08',
    });
    open();
    expect(day('2026-12-04').getAttribute('aria-disabled')).toBe('true');
    expect(day('2026-12-05').getAttribute('aria-disabled')).toBeNull();
    expect(option('Hours', '08').getAttribute('aria-disabled')).toBe('true');
    expect(option('Hours', '09').getAttribute('aria-disabled')).toBeNull();
    day('2026-12-20').click();
    fixture.detectChanges();
    expect(component.value).toBe('2026-12-20T12:00');
    expect(option('Hours', '18').getAttribute('aria-disabled')).toBe('true');
    option('Hours', '17').click();
    expect(component.value).toBe('2026-12-20T17:00');
    component.close();
    for (const text of [
      '12/05/2026, 9:00',
      '12/21/2026, 10:00',
      '12/08/2026',
    ]) {
      type(text);
      key(input(), 'Enter');
      expect(component.value).toBe('2026-12-20T17:00');
    }
    type('12/05/2026 9:40');
    key(input(), 'Enter');
    expect(component.value).toBe('2026-12-05T09:45');
  });

  it('should show the 24-hour clock with seconds in Italian', () => {
    TestBed.inject(OhmyuiI18n).setLocale('it');
    set({ showSeconds: true, value: '2026-12-04T08:05:30' });
    expect(input().value).toBe('04/12/2026, 08:05:30');
    expect(input().placeholder).toBe('gg/mm/aaaa, hh:mm:ss');
    expect(toggle().getAttribute('aria-label')).toBe(
      'Cambia data e ora, venerdì 4 dicembre 2026, 08:05:30',
    );
    expect(
      all('[role="listbox"]').map((c) => c.getAttribute('aria-label')),
    ).toEqual(['Ore', 'Minuti', 'Secondi']);
    type('05/12/2026 9.10.15');
    key(input(), 'Enter');
    expect(component.value).toBe('2026-12-05T09:10:15');
  });

  it('should choose now and clear', () => {
    set({ clearable: true, minuteStep: 5 });
    open();
    query<HTMLButtonElement>('.ohmyui-date-time-picker__action').click();
    fixture.detectChanges();
    expect(component.value).toBe('2026-12-03T12:05');
    expect(toggle().getAttribute('aria-expanded')).toBe('false');
    query<HTMLButtonElement>('.ohmyui-date-time-picker__button').click();
    fixture.detectChanges();
    expect(component.value).toBeNull();
    expect(document.activeElement).toBe(input());
    set({ min: '2026-12-04T00:00' });
    expect(
      query<HTMLButtonElement>('.ohmyui-date-time-picker__action').disabled,
    ).toBe(true);
  });

  it('should work with Angular forms', () => {
    const host = TestBed.createComponent(FormHostComponent);
    host.detectChanges();
    const element: HTMLElement = host.nativeElement;
    const field = element.querySelector('input') as HTMLInputElement;
    expect(field.value).toBe('01/15/2027, 9:30 AM');
    field.value = '01/16/2027, 17:45';
    field.dispatchEvent(new Event('input'));
    field.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    expect(host.componentInstance.control.value).toBe('2027-01-16T17:45');
    host.componentInstance.control.disable();
    host.detectChanges();
    expect(field.disabled).toBe(true);
  });
});
