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
 * @file time-picker.spec.ts
 * @description Unit tests of TimePickerComponent: the field and its button,
 * the dialog with the columns and the focus, the keys of the columns, the
 * typed time, the limits and the steps, the 24-hour clock with seconds,
 * the Now, Done and clear buttons, the press outside, Angular forms and the
 * texts in Italian.
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { TimePickerComponent } from './time-picker';
import type { TimePickerValue } from './time-picker';
import { OhmyuiI18n } from '../i18n/i18n';

@Component({
  standalone: true,
  imports: [TimePickerComponent, ReactiveFormsModule],
  template: `<ohmyui-time-picker label="Start" [formControl]="control" />`,
})
class FormHostComponent {
  readonly control = new FormControl<TimePickerValue>('09:30');
}

describe('TimePickerComponent', () => {
  let fixture: ComponentFixture<TimePickerComponent>;
  let component: TimePickerComponent;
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
    return query('.ohmyui-time-picker__input');
  }

  function toggle(): HTMLButtonElement {
    return query('.ohmyui-time-picker__toggle');
  }

  function dialog(): HTMLElement {
    return query('[role="dialog"]');
  }

  function column(name: string): HTMLElement {
    return query(`[role="listbox"][aria-label="${name}"]`);
  }

  function option(name: string, text: string): HTMLElement {
    const options = Array.from(
      column(name).querySelectorAll<HTMLElement>('[role="option"]'),
    );
    return options.find((o) => o.textContent?.trim() === text) as HTMLElement;
  }

  function texts(name: string): string[] {
    return Array.from(column(name).querySelectorAll('[role="option"]')).map(
      (o) => o.textContent?.trim() ?? '',
    );
  }

  function focusedText(): string | undefined {
    return document.activeElement?.textContent?.trim();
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
      imports: [TimePickerComponent, FormHostComponent],
    }).compileComponents();
    fixture = TestBed.createComponent(TimePickerComponent);
    component = fixture.componentInstance;
    set({ label: 'Start' });
    // jsdom hides a popover and cannot show it, so its options could not
    // take the focus: the tests show the dialog as a plain element.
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
    expect(field.placeholder).toBe('hh:mm AM/PM');
    const format = document.getElementById(component.formatId);
    expect(field.getAttribute('aria-describedby')).toBe(component.formatId);
    expect(format?.textContent?.trim()).toBe('hh:mm AM/PM');
    expect(toggle().getAttribute('aria-label')).toBe('Choose time');
    expect(toggle().getAttribute('aria-haspopup')).toBe('dialog');
    expect(toggle().getAttribute('aria-expanded')).toBe('false');
    expect(popoverMode).toBe('manual');
    expect(dialog().getAttribute('aria-label')).toBe('Choose time');
    expect(
      all('[role="listbox"]').map((c) => c.getAttribute('aria-label')),
    ).toEqual(['Hours', 'Minutes', 'AM or PM']);
  });

  it('should open the columns at the current time and choose a time', () => {
    const changed = vi.fn();
    component.valueChange.subscribe(changed);
    open();
    expect(toggle().getAttribute('aria-expanded')).toBe('true');
    expect(toggle().getAttribute('aria-controls')).toBe(dialog().id);
    expect(texts('Hours')).toEqual([
      '12',
      '1',
      '2',
      '3',
      '4',
      '5',
      '6',
      '7',
      '8',
      '9',
      '10',
      '11',
    ]);
    expect(focusedText()).toBe('12');
    expect(document.activeElement?.getAttribute('aria-selected')).toBe('false');
    expect(option('Minutes', '07').tabIndex).toBe(0);
    option('Minutes', '30').click();
    fixture.detectChanges();
    expect(changed).toHaveBeenCalledWith('12:30');
    expect(input().value).toBe('12:30 PM');
    expect(option('Minutes', '30').getAttribute('aria-selected')).toBe('true');
    expect(option('AM or PM', 'PM').getAttribute('aria-selected')).toBe('true');
    expect(focusedText()).toBe('30');
    option('AM or PM', 'AM').click();
    fixture.detectChanges();
    expect(component.value).toBe('00:30');
    expect(input().value).toBe('12:30 AM');
    expect(toggle().getAttribute('aria-label')).toBe('Change time, 12:30 AM');
  });

  it('should move with the keys and give the time back with Escape', () => {
    set({ value: '09:15' });
    toggle().focus();
    open();
    expect(focusedText()).toBe('9');
    key(document.activeElement, 'ArrowDown');
    expect(component.value).toBe('10:15');
    expect(focusedText()).toBe('10');
    key(document.activeElement, 'ArrowRight');
    expect(focusedText()).toBe('15');
    key(document.activeElement, 'End');
    expect(component.value).toBe('10:59');
    key(document.activeElement, 'PageUp');
    expect(component.value).toBe('10:54');
    key(document.activeElement, '0');
    key(document.activeElement, '5');
    expect(component.value).toBe('10:05');
    key(document.activeElement, 'Escape');
    expect(component.value).toBe('09:15');
    expect(toggle().getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(toggle());
    open();
    key(document.activeElement, 'ArrowUp');
    key(document.activeElement, 'Enter');
    expect(component.value).toBe('08:15');
    expect(toggle().getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(toggle());
  });

  it('should drop a typed time with Escape while the dialog is open', () => {
    set({ value: '09:15' });
    toggle().focus();
    open();
    input().focus();
    type('7:00 am');
    key(input(), 'Escape');
    expect(toggle().getAttribute('aria-expanded')).toBe('false');
    expect(component.value).toBe('09:15');
    expect(input().value).toBe('9:15 AM');
    expect(document.activeElement).toBe(input());
  });

  it('should read a typed time', () => {
    const changed = vi.fn();
    component.valueChange.subscribe(changed);
    type('2:30 pm');
    key(input(), 'Enter');
    expect(changed).toHaveBeenLastCalledWith('14:30');
    expect(input().value).toBe('2:30 PM');
    type('nope');
    input().dispatchEvent(new FocusEvent('blur', { relatedTarget: toggle() }));
    fixture.detectChanges();
    expect(component.value).toBe('14:30');
    expect(input().value).toBe('2:30 PM');
    type('9');
    key(input(), 'Escape');
    expect(input().value).toBe('2:30 PM');
    type('');
    key(input(), 'Enter');
    expect(component.value).toBeNull();
  });

  it('should keep the times within the limits and on the steps', () => {
    set({ min: '09:00', max: '17:30', minuteStep: 15, hourCycle: 24 });
    open();
    expect(texts('Minutes')).toEqual(['00', '15', '30', '45']);
    expect(option('Hours', '08').getAttribute('aria-disabled')).toBe('true');
    expect(option('Hours', '17').getAttribute('aria-disabled')).toBeNull();
    option('Minutes', '45').click();
    fixture.detectChanges();
    expect(component.value).toBe('12:45');
    option('Hours', '17').click();
    fixture.detectChanges();
    expect(component.value).toBe('17:30');
    expect(option('Minutes', '45').getAttribute('aria-disabled')).toBe('true');
    option('Hours', '08').click();
    expect(component.value).toBe('17:30');
    component.close();
    type('18:00');
    key(input(), 'Enter');
    expect(component.value).toBe('17:30');
    type('10.07');
    key(input(), 'Enter');
    expect(component.value).toBe('10:00');
    type('10:08');
    key(input(), 'Enter');
    expect(component.value).toBe('10:15');
  });

  it('should show the 24-hour clock with seconds', () => {
    set({
      hourCycle: 24,
      showSeconds: true,
      secondStep: 15,
      value: '08:05:30',
    });
    expect(input().value).toBe('08:05:30');
    expect(input().placeholder).toBe('hh:mm:ss');
    open();
    expect(
      all('[role="listbox"]').map((c) => c.getAttribute('aria-label')),
    ).toEqual(['Hours', 'Minutes', 'Seconds']);
    expect(texts('Seconds')).toEqual(['00', '15', '30', '45']);
    expect(option('Seconds', '30').getAttribute('aria-selected')).toBe('true');
    option('Seconds', '45').click();
    expect(component.value).toBe('08:05:45');
  });

  it('should choose now, close with Done and clear', () => {
    set({ clearable: true, minuteStep: 5 });
    open();
    query<HTMLButtonElement>('.ohmyui-time-picker__action').click();
    fixture.detectChanges();
    expect(component.value).toBe('12:05');
    expect(toggle().getAttribute('aria-expanded')).toBe('false');
    open();
    query<HTMLButtonElement>('.ohmyui-time-picker__action--done').click();
    fixture.detectChanges();
    expect(toggle().getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(toggle());
    const cleared = vi.fn();
    component.cleared.subscribe(cleared);
    const clear = query<HTMLButtonElement>('.ohmyui-time-picker__button');
    expect(clear.getAttribute('aria-label')).toBe('Clear');
    clear.click();
    fixture.detectChanges();
    expect(component.value).toBeNull();
    expect(cleared).toHaveBeenCalled();
    expect(document.activeElement).toBe(input());
    set({ min: '13:00', max: '12:00' });
    expect(
      query<HTMLButtonElement>('.ohmyui-time-picker__action').disabled,
    ).toBe(true);
  });

  it('should close on a press outside and keep the time', () => {
    open();
    option('Minutes', '45').click();
    fixture.detectChanges();
    document.body.dispatchEvent(new Event('pointerdown', { bubbles: true }));
    fixture.detectChanges();
    expect(toggle().getAttribute('aria-expanded')).toBe('false');
    expect(component.value).toBe('12:45');
  });

  it('should work with Angular forms', () => {
    const host = TestBed.createComponent(FormHostComponent);
    host.detectChanges();
    const element: HTMLElement = host.nativeElement;
    const field = element.querySelector('input') as HTMLInputElement;
    expect(field.value).toBe('9:30 AM');
    field.value = '17:45';
    field.dispatchEvent(new Event('input'));
    field.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    expect(host.componentInstance.control.value).toBe('17:45');
    host.componentInstance.control.disable();
    host.detectChanges();
    expect(field.disabled).toBe(true);
  });

  it('should write its texts in Italian', () => {
    TestBed.inject(OhmyuiI18n).setLocale('it');
    set({ value: '14:05' });
    expect(input().value).toBe('14:05');
    expect(input().placeholder).toBe('hh:mm');
    expect(toggle().getAttribute('aria-label')).toBe("Cambia l'ora, 14:05");
    open();
    expect(
      all('[role="listbox"]').map((c) => c.getAttribute('aria-label')),
    ).toEqual(['Ore', 'Minuti']);
    expect(texts('Ore')).toHaveLength(24);
    expect(
      all('.ohmyui-time-picker__action').map((b) => b.textContent?.trim()),
    ).toEqual(['Adesso', 'Fatto']);
  });
});
