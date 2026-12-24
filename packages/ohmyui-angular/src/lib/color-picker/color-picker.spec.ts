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
 * @file color-picker.spec.ts
 * @description Unit tests of ColorPickerComponent: the field, its swatch and
 * its button, the color area with the keys and the pointer, the hue and
 * opacity sliders, the typed colors and their forms, the suggested colors,
 * Escape, the eye dropper, Angular forms and the texts in Italian. The size
 * of the area is simulated.
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { ColorPickerComponent } from './color-picker';
import type { ColorPickerValue } from './color-picker';
import { OhmyuiI18n } from '../i18n/i18n';

@Component({
  standalone: true,
  imports: [ColorPickerComponent, ReactiveFormsModule],
  template: `<ohmyui-color-picker label="Brand" [formControl]="control" />`,
})
class FormHostComponent {
  readonly control = new FormControl<ColorPickerValue>('#ff0000');
}

describe('ColorPickerComponent', () => {
  let fixture: ComponentFixture<ColorPickerComponent>;
  let component: ColorPickerComponent;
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
    return query('.ohmyui-color-picker__input');
  }

  function toggle(): HTMLButtonElement {
    return query('.ohmyui-color-picker__toggle');
  }

  function dialog(): HTMLElement {
    return query('[role="dialog"]');
  }

  function thumb(): HTMLElement {
    return query('[role="slider"]');
  }

  function type(text: string): void {
    input().value = text;
    input().dispatchEvent(new Event('input'));
    fixture.detectChanges();
  }

  function key(target: Element | null, name: string, init = {}): void {
    target?.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: name,
        bubbles: true,
        cancelable: true,
        ...init,
      }),
    );
    fixture.detectChanges();
  }

  function pointer(name: string, x: number, y: number): void {
    const event = new Event(name, { bubbles: true, cancelable: true });
    Object.defineProperties(event, {
      clientX: { value: x },
      clientY: { value: y },
      button: { value: 0 },
      pointerId: { value: 1 },
    });
    query('.ohmyui-color-picker__area').dispatchEvent(event);
    fixture.detectChanges();
  }

  function slide(selector: string, value: number): void {
    const range = query<HTMLInputElement>(selector);
    range.value = String(value);
    range.dispatchEvent(new Event('input'));
    fixture.detectChanges();
  }

  function open(): void {
    toggle().click();
    fixture.detectChanges();
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ColorPickerComponent, FormHostComponent],
    }).compileComponents();
    fixture = TestBed.createComponent(ColorPickerComponent);
    component = fixture.componentInstance;
    set({ label: 'Accent', value: '#3b82f6' });
    // jsdom hides a popover and cannot show it, so its controls could not
    // take the focus: the tests show the dialog as a plain element.
    popoverMode = dialog().getAttribute('popover');
    dialog().removeAttribute('popover');
  });

  afterEach(() => {
    TestBed.inject(OhmyuiI18n).setLocale('en');
    delete (window as { EyeDropper?: unknown }).EyeDropper;
  });

  it('should render a field with a swatch, named by its label', () => {
    const field = input();
    expect(query<HTMLLabelElement>('label').htmlFor).toBe(field.id);
    expect(field.value).toBe('#3b82f6');
    expect(
      document.getElementById(component.formatId)?.textContent?.trim(),
    ).toBe('#rrggbb, rgb() or hsl()');
    const swatch = query('.ohmyui-color-picker__swatch');
    expect(swatch.getAttribute('aria-hidden')).toBe('true');
    expect(
      query('.ohmyui-color-picker__swatch-fill').style.backgroundColor,
    ).toBe('rgb(59, 130, 246)');
    expect(toggle().getAttribute('aria-label')).toBe('Change color, #3b82f6');
    expect(toggle().getAttribute('aria-haspopup')).toBe('dialog');
    expect(popoverMode).toBe('manual');
    expect(dialog().getAttribute('aria-label')).toBe('Choose color');
    set({ value: null });
    expect(field.placeholder).toBe('#rrggbb');
    expect(toggle().getAttribute('aria-label')).toBe('Choose color');
  });

  it('should change the saturation and brightness with the keys', () => {
    const changed = vi.fn();
    component.valueChange.subscribe(changed);
    open();
    expect(document.activeElement).toBe(thumb());
    expect(thumb().getAttribute('aria-roledescription')).toBe('2D slider');
    expect(thumb().getAttribute('aria-label')).toBe(
      'Saturation and brightness',
    );
    expect(thumb().getAttribute('aria-valuetext')).toBe(
      'Saturation 76%, brightness 96%',
    );
    key(thumb(), 'Home');
    expect(changed).toHaveBeenLastCalledWith('#f6f6f6');
    key(thumb(), 'End');
    key(thumb(), 'ArrowDown', { shiftKey: true });
    key(thumb(), 'PageDown');
    expect(thumb().getAttribute('aria-valuetext')).toBe(
      'Saturation 100%, brightness 76%',
    );
    expect(component.value).toBe('#004ac3');
    key(thumb(), 'Enter');
    expect(toggle().getAttribute('aria-expanded')).toBe('false');
  });

  it('should follow the pointer in the area', () => {
    open();
    const area = query('.ohmyui-color-picker__area');
    area.getBoundingClientRect = () =>
      ({ left: 10, top: 20, width: 200, height: 100 }) as DOMRect;
    pointer('pointerdown', 210, 20);
    expect(component.value).toBe('#0061ff');
    expect(document.activeElement).toBe(thumb());
    pointer('pointermove', 10, 70);
    expect(component.value).toBe('#808080');
    pointer('pointerup', 10, 70);
    pointer('pointermove', 210, 120);
    expect(component.value).toBe('#808080');
    expect(thumb().style.left).toBe('0%');
    expect(thumb().style.top).toBe('50%');
  });

  it('should change the hue and the opacity with the sliders', () => {
    set({ alpha: true, format: 'rgb' });
    open();
    const hue = query<HTMLInputElement>('.ohmyui-color-picker__slider--hue');
    expect(hue.getAttribute('aria-label')).toBe('Hue');
    expect(hue.getAttribute('aria-valuetext')).toBe('217 degrees');
    slide('.ohmyui-color-picker__slider--hue', 0);
    expect(component.value).toBe('rgb(246, 59, 59)');
    const alpha = query('.ohmyui-color-picker__slider--alpha');
    expect(alpha.getAttribute('aria-label')).toBe('Opacity');
    slide('.ohmyui-color-picker__slider--alpha', 50);
    expect(component.value).toBe('rgba(246, 59, 59, 0.5)');
    expect(alpha.getAttribute('aria-valuetext')).toBe('50%');
    set({ alpha: false });
    expect(query('.ohmyui-color-picker__slider--alpha')).toBeNull();
    expect(input().value).toBe('rgb(246, 59, 59)');
  });

  it('should read typed colors and write them in the chosen form', () => {
    type('hsl(120 50% 40%)');
    key(input(), 'Enter');
    expect(component.value).toBe('#339933');
    set({ format: 'hsl' });
    expect(input().value).toBe('hsl(120, 50%, 40%)');
    type('#f00');
    key(input(), 'Enter');
    expect(component.value).toBe('hsl(0, 100%, 50%)');
    type('blue-ish');
    key(input(), 'Enter');
    expect(component.value).toBe('hsl(0, 100%, 50%)');
    type('#000');
    key(input(), 'Escape');
    expect(input().value).toBe('hsl(0, 100%, 50%)');
    type('');
    key(input(), 'Enter');
    expect(component.value).toBeNull();
  });

  it('should choose the suggested colors', () => {
    set({
      swatches: [
        { color: '#ef4444', label: 'Red' },
        '#3b82f6',
        { color: 'nope', label: 'Broken' },
        { color: '#111827', label: 'Ink' },
      ],
    });
    open();
    const list = query('[role="listbox"]');
    expect(list.getAttribute('aria-label')).toBe('Suggested colors');
    const options = all('[role="option"]');
    expect(options.map((o) => o.getAttribute('aria-label'))).toEqual([
      'Red',
      '#3b82f6',
      'Ink',
    ]);
    expect(options.map((o) => o.getAttribute('aria-selected'))).toEqual([
      'false',
      'true',
      'false',
    ]);
    expect(options.map((o) => o.tabIndex)).toEqual([-1, 0, -1]);
    options[0].click();
    fixture.detectChanges();
    expect(component.value).toBe('#ef4444');
    options[0].focus();
    key(options[0], 'End');
    expect(component.value).toBe('#111827');
    expect(document.activeElement).toBe(all('[role="option"]')[2]);
    expect(all('[role="option"]')[2].classList).toContain(
      'ohmyui-color-picker__option--dark',
    );
    key(document.activeElement, 'Enter');
    expect(toggle().getAttribute('aria-expanded')).toBe('false');
  });

  it('should give back the color with Escape', () => {
    toggle().focus();
    open();
    key(thumb(), 'Home');
    expect(component.value).toBe('#f6f6f6');
    key(thumb(), 'Escape');
    expect(component.value).toBe('#3b82f6');
    expect(toggle().getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(toggle());
    open();
    input().focus();
    type('#000');
    key(input(), 'Escape');
    expect(component.value).toBe('#3b82f6');
    expect(input().value).toBe('#3b82f6');
  });

  it('should pick a color from the screen where the browser can', async () => {
    open();
    expect(query('.ohmyui-color-picker__eye-dropper')).toBeNull();
    (window as { EyeDropper?: unknown }).EyeDropper = class {
      open() {
        return Promise.resolve({ sRGBHex: '#22c55e' });
      }
    };
    fixture.componentRef.setInput('label', 'Accent color');
    fixture.detectChanges();
    const button = query<HTMLButtonElement>(
      '.ohmyui-color-picker__eye-dropper',
    );
    expect(button.getAttribute('aria-label')).toBe(
      'Pick a color from the screen',
    );
    button.click();
    await fixture.whenStable();
    expect(component.value).toBe('#22c55e');
    set({ eyeDropper: false });
    expect(query('.ohmyui-color-picker__eye-dropper')).toBeNull();
  });

  it('should work with Angular forms', () => {
    const host = TestBed.createComponent(FormHostComponent);
    host.detectChanges();
    const element: HTMLElement = host.nativeElement;
    const field = element.querySelector('input') as HTMLInputElement;
    expect(field.value).toBe('#ff0000');
    field.value = 'rgb(0, 0, 255)';
    field.dispatchEvent(new Event('input'));
    field.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    expect(host.componentInstance.control.value).toBe('#0000ff');
    host.componentInstance.control.disable();
    host.detectChanges();
    expect(field.disabled).toBe(true);
  });

  it('should write its texts in Italian', () => {
    TestBed.inject(OhmyuiI18n).setLocale('it');
    fixture.componentRef.setInput('label', 'Colore');
    fixture.detectChanges();
    expect(toggle().getAttribute('aria-label')).toBe(
      'Cambia il colore, #3b82f6',
    );
    open();
    expect(thumb().getAttribute('aria-valuetext')).toBe(
      'Saturazione 76%, luminosità 96%',
    );
    expect(thumb().getAttribute('aria-roledescription')).toBe('cursore 2D');
    expect(
      query('.ohmyui-color-picker__slider--hue').getAttribute('aria-valuetext'),
    ).toBe('217 gradi');
  });
});
