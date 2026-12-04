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
 * @file number-input.spec.ts
 * @description Unit tests of NumberInputComponent: the spin button
 * attributes, the keys, the typed text, the limits, the decimals in the
 * current language, the buttons and their repeat, read-only fields and
 * Angular forms.
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { Component, ViewChild, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { NumberInputComponent } from './number-input';
import { OhmyuiI18n } from '../i18n/i18n';

@Component({
  standalone: true,
  imports: [NumberInputComponent],
  template: `
    <ohmyui-number-input
      label="Guests"
      [value]="value()"
      [min]="1"
      [max]="10"
      [step]="step()"
      [precision]="precision()"
      [prefix]="prefix()"
      [readonly]="readonly()"
      (valueChange)="changed($event)"
    />
  `,
})
class HostComponent {
  @ViewChild(NumberInputComponent, { static: true })
  field!: NumberInputComponent;
  readonly value = signal<number | null>(2);
  readonly step = signal(1);
  readonly precision = signal<number | null>(null);
  readonly prefix = signal('');
  readonly readonly = signal(false);
  changed = vi.fn();
}

@Component({
  standalone: true,
  imports: [NumberInputComponent, ReactiveFormsModule],
  template: `
    <ohmyui-number-input ariaLabel="Amount" [formControl]="control" />
  `,
})
class FormHostComponent {
  readonly control = new FormControl<number | null>(5);
}

describe('NumberInputComponent', () => {
  let fixture: ComponentFixture<HostComponent>;
  let host: HostComponent;

  function input(): HTMLInputElement {
    return fixture.nativeElement.querySelector('input');
  }

  function button(kind: 'decrease' | 'increase'): HTMLButtonElement {
    return fixture.nativeElement.querySelector(
      `.ohmyui-number-input__step--${kind}`,
    );
  }

  function key(name: string): void {
    input().dispatchEvent(
      new KeyboardEvent('keydown', { key: name, cancelable: true }),
    );
    fixture.detectChanges();
  }

  function type(text: string): void {
    input().value = text;
    input().dispatchEvent(new Event('input'));
    input().dispatchEvent(new Event('blur'));
    fixture.detectChanges();
  }

  function press(target: HTMLElement): void {
    const event = new Event('pointerdown', { cancelable: true });
    Object.assign(event, { button: 0 });
    target.dispatchEvent(event);
    fixture.detectChanges();
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HostComponent, FormHostComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(HostComponent);
    host = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('should be a spin button named by its label', () => {
    const field = input();
    expect(field.getAttribute('role')).toBe('spinbutton');
    expect(field.getAttribute('aria-valuenow')).toBe('2');
    expect(field.getAttribute('aria-valuemin')).toBe('1');
    expect(field.getAttribute('aria-valuemax')).toBe('10');
    expect(field.getAttribute('inputmode')).toBe('numeric');
    const label = fixture.nativeElement.querySelector('label');
    expect(label.htmlFor).toBe(field.id);
    expect(button('increase').getAttribute('aria-label')).toBe('Increase');
    expect(button('increase').tabIndex).toBe(-1);
  });

  it('should change the value with the keys of a spin button', () => {
    key('ArrowUp');
    expect(host.changed).toHaveBeenLastCalledWith(3);
    expect(input().value).toBe('3');
    key('ArrowDown');
    key('ArrowDown');
    expect(host.changed).toHaveBeenLastCalledWith(1);
    key('PageUp');
    expect(host.changed).toHaveBeenLastCalledWith(10);
    key('Home');
    expect(host.changed).toHaveBeenLastCalledWith(1);
    key('End');
    expect(host.changed).toHaveBeenLastCalledWith(10);
  });

  it('should read the typed text on blur and keep it inside the limits', () => {
    type('7');
    expect(host.changed).toHaveBeenLastCalledWith(7);
    type('25');
    expect(host.changed).toHaveBeenLastCalledWith(10);
    expect(input().value).toBe('10');
    type('abc');
    expect(input().value).toBe('10');
    type('');
    expect(host.changed).toHaveBeenLastCalledWith(null);
  });

  it('should read the typed text on Enter', () => {
    input().value = '4';
    input().dispatchEvent(new Event('input'));
    key('Enter');
    expect(host.changed).toHaveBeenLastCalledWith(4);
  });

  it('should round to the precision and use the decimal separator of the language', () => {
    host.step.set(0.5);
    host.precision.set(1);
    fixture.detectChanges();
    type('2.46');
    expect(host.changed).toHaveBeenLastCalledWith(2.5);
    expect(input().value).toBe('2.5');
    TestBed.inject(OhmyuiI18n).setLocale('it');
    fixture.detectChanges();
    expect(input().value).toBe('2,5');
    type('3,25');
    expect(host.changed).toHaveBeenLastCalledWith(3.3);
    expect(input().value).toBe('3,3');
  });

  it('should step with the buttons and disable them at the limits', () => {
    press(button('decrease'));
    expect(host.changed).toHaveBeenLastCalledWith(1);
    expect(button('decrease').disabled).toBe(true);
    expect(button('increase').disabled).toBe(false);
    button('increase').dispatchEvent(new MouseEvent('click', { detail: 0 }));
    fixture.detectChanges();
    expect(host.changed).toHaveBeenLastCalledWith(2);
  });

  it('should repeat while a button stays pressed', () => {
    vi.useFakeTimers();
    press(button('increase'));
    expect(host.changed).toHaveBeenLastCalledWith(3);
    vi.advanceTimersByTime(400);
    expect(host.changed).toHaveBeenLastCalledWith(4);
    vi.advanceTimersByTime(120);
    expect(host.changed).toHaveBeenLastCalledWith(6);
    button('increase').dispatchEvent(new Event('pointerup'));
    vi.advanceTimersByTime(1000);
    expect(host.changed).toHaveBeenLastCalledWith(6);
  });

  it('should start from the lowest limit when it is empty', () => {
    host.value.set(null);
    fixture.detectChanges();
    expect(input().hasAttribute('aria-valuenow')).toBe(false);
    key('ArrowUp');
    expect(host.changed).toHaveBeenLastCalledWith(1);
  });

  it('should read the prefix with the value', () => {
    host.prefix.set('€');
    fixture.detectChanges();
    expect(input().getAttribute('aria-valuetext')).toBe('€ 2');
    const affix = fixture.nativeElement.querySelector(
      '.ohmyui-number-input__affix',
    );
    expect(affix.getAttribute('aria-hidden')).toBe('true');
  });

  it('should not change a read-only value', () => {
    host.readonly.set(true);
    fixture.detectChanges();
    key('ArrowUp');
    expect(host.changed).not.toHaveBeenCalled();
    expect(button('increase').disabled).toBe(true);
  });

  it('should work with reactive forms', () => {
    const formFixture = TestBed.createComponent(FormHostComponent);
    formFixture.detectChanges();
    const field = formFixture.nativeElement.querySelector(
      'input',
    ) as HTMLInputElement;
    expect(field.value).toBe('5');
    expect(field.getAttribute('aria-label')).toBe('Amount');
    field.value = '12.75';
    field.dispatchEvent(new Event('input'));
    field.dispatchEvent(new Event('blur'));
    expect(formFixture.componentInstance.control.value).toBe(12.75);
    expect(formFixture.componentInstance.control.touched).toBe(true);
    formFixture.componentInstance.control.disable();
    formFixture.detectChanges();
    expect(field.disabled).toBe(true);
  });
});
