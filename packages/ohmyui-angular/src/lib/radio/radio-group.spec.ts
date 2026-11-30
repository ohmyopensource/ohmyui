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
 * @file radio-group.spec.ts
 * @description Unit tests of RadioGroupComponent: the fieldset and its
 * legend, the native radio buttons, choosing an option, typed values,
 * disabled options and groups, the messages, the descriptions, Angular forms
 * and the classes.
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { RadioGroupComponent } from './radio-group';
import type { RadioOption } from './radio-group';

const options: RadioOption[] = [
  { label: 'One', value: 1 },
  { label: 'Two', value: 2, description: 'The second option' },
  { label: 'Three', value: 'three', disabled: true },
];

@Component({
  standalone: true,
  imports: [RadioGroupComponent, ReactiveFormsModule],
  template: `
    <ohmyui-radio-group
      label="Count"
      [options]="options"
      [formControl]="control"
    />
    <button id="outside" type="button">Outside</button>
  `,
})
class FormHostComponent {
  readonly options = options;
  readonly control = new FormControl<number | string | null>(2);
}

describe('RadioGroupComponent', () => {
  let fixture: ComponentFixture<RadioGroupComponent>;
  let component: RadioGroupComponent;

  function query<T extends HTMLElement = HTMLElement>(selector: string): T {
    return fixture.nativeElement.querySelector(selector) as T;
  }

  function radios(): HTMLInputElement[] {
    return Array.from(
      fixture.nativeElement.querySelectorAll('input[type="radio"]'),
    );
  }

  function set(inputs: Record<string, unknown>): void {
    for (const [name, value] of Object.entries(inputs)) {
      fixture.componentRef.setInput(name, value);
    }
    fixture.detectChanges();
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RadioGroupComponent],
    }).compileComponents();
    fixture = TestBed.createComponent(RadioGroupComponent);
    component = fixture.componentInstance;
    set({ options, label: 'Count' });
  });

  it('should render a radio group named by its legend', () => {
    const group = query('fieldset');
    const legend = query('legend');
    expect(group.getAttribute('role')).toBe('radiogroup');
    expect(group.getAttribute('aria-labelledby')).toBe(legend.id);
    expect(legend.textContent?.trim()).toBe('Count');
    expect(radios().length).toBe(3);
    const names = new Set(radios().map((radio) => radio.name));
    expect(names.size).toBe(1);
    const labels = Array.from(
      fixture.nativeElement.querySelectorAll('label'),
    ) as HTMLLabelElement[];
    expect(labels.map((label) => label.htmlFor)).toEqual(
      radios().map((radio) => radio.id),
    );
  });

  it('should check the option of the value', () => {
    expect(radios().some((radio) => radio.checked)).toBe(false);
    set({ value: 2 });
    expect(radios().map((radio) => radio.checked)).toEqual([
      false,
      true,
      false,
    ]);
    expect(
      query('.ohmyui-radio-group__option--checked').textContent?.trim(),
    ).toContain('Two');
    set({ value: null });
    expect(radios().some((radio) => radio.checked)).toBe(false);
  });

  it('should emit the typed value when the user chooses an option', () => {
    const values: unknown[] = [];
    component.valueChange.subscribe((value) => values.push(value));
    radios()[0].click();
    fixture.detectChanges();
    expect(values).toEqual([1]);
    expect(component.value).toBe(1);
    expect(radios()[0].checked).toBe(true);
  });

  it('should disable options and the whole group', () => {
    expect(radios()[2].disabled).toBe(true);
    expect(radios()[2].closest('label')?.classList).toContain(
      'ohmyui-radio-group__option--disabled',
    );
    set({ disabled: true });
    expect(query<HTMLFieldSetElement>('fieldset').disabled).toBe(true);
    expect(query('fieldset').classList).toContain(
      'ohmyui-radio-group--disabled',
    );
  });

  it('should mark a required group', () => {
    set({ required: true });
    expect(query('fieldset').getAttribute('aria-required')).toBe('true');
    expect(query('.ohmyui-radio-group__required').textContent?.trim()).toBe(
      '*',
    );
    expect(radios().every((radio) => radio.required)).toBe(true);
  });

  it('should link the messages and set the validation state', () => {
    set({ hint: 'Pick one' });
    const group = query('fieldset');
    const hint = query('.ohmyui-radio-group__hint');
    expect(group.getAttribute('aria-describedby')).toBe(hint.id);
    expect(group.getAttribute('aria-invalid')).toBeNull();
    set({ errorMessage: 'Choose a count' });
    const error = query('.ohmyui-radio-group__hint');
    expect(error.getAttribute('role')).toBe('alert');
    expect(error.textContent?.trim()).toBe('Choose a count');
    expect(group.getAttribute('aria-invalid')).toBe('true');
    expect(group.classList).toContain('ohmyui-radio-group--invalid');
    set({ errorMessage: '', successMessage: 'Saved' });
    expect(group.classList).toContain('ohmyui-radio-group--valid');
    expect(query('.ohmyui-radio-group__hint').textContent?.trim()).toBe(
      'Saved',
    );
  });

  it('should link each description to its radio button', () => {
    const description = query('.ohmyui-radio-group__description');
    expect(description.textContent?.trim()).toBe('The second option');
    expect(radios()[1].getAttribute('aria-describedby')).toBe(description.id);
    expect(radios()[0].getAttribute('aria-describedby')).toBeNull();
  });

  it('should name the group without a label and use a custom name', () => {
    set({ label: '', ariaLabel: 'Count', name: 'count' });
    expect(query('legend')).toBeNull();
    expect(query('fieldset').getAttribute('aria-label')).toBe('Count');
    expect(radios().every((radio) => radio.name === 'count')).toBe(true);
  });

  it('should work with Angular forms', () => {
    const host = TestBed.createComponent(FormHostComponent);
    host.detectChanges();
    const element = host.nativeElement as HTMLElement;
    const inputs = Array.from(
      element.querySelectorAll('input[type="radio"]'),
    ) as HTMLInputElement[];
    const control = host.componentInstance.control;
    expect(inputs[1].checked).toBe(true);
    control.setValue(1);
    host.detectChanges();
    expect(inputs[0].checked).toBe(true);
    inputs[1].click();
    host.detectChanges();
    expect(control.value).toBe(2);
    expect(control.touched).toBe(false);
    inputs[1].dispatchEvent(
      new FocusEvent('focusout', {
        bubbles: true,
        relatedTarget: inputs[0],
      }),
    );
    expect(control.touched).toBe(false);
    inputs[1].dispatchEvent(
      new FocusEvent('focusout', {
        bubbles: true,
        relatedTarget: element.querySelector('#outside'),
      }),
    );
    expect(control.touched).toBe(true);
    control.disable();
    host.detectChanges();
    expect(
      (element.querySelector('fieldset') as HTMLFieldSetElement).disabled,
    ).toBe(true);
  });

  it('should set the color, the size, the orientation and the look', () => {
    set({
      variant: 'neutral',
      size: 'lg',
      orientation: 'horizontal',
      appearance: 'card',
      labelPosition: 'left',
    });
    const classes = query('fieldset').classList;
    expect(classes).toContain('ohmyui-radio-group--neutral');
    expect(classes).toContain('ohmyui-radio-group--lg');
    expect(classes).toContain('ohmyui-radio-group--horizontal');
    expect(classes).toContain('ohmyui-radio-group--card');
    expect(classes).toContain('ohmyui-radio-group--label-left');
  });
});
