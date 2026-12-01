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
 * @file switch.spec.ts
 * @description Unit tests of SwitchComponent: the native switch and its
 * label, turning it on and off, the text of each state, the name without a
 * label, the messages, Angular forms and the classes.
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { SwitchComponent } from './switch';

@Component({
  standalone: true,
  imports: [SwitchComponent, ReactiveFormsModule],
  template: `<ohmyui-switch label="Public" [formControl]="control" />`,
})
class FormHostComponent {
  readonly control = new FormControl(true);
}

describe('SwitchComponent', () => {
  let fixture: ComponentFixture<SwitchComponent>;
  let component: SwitchComponent;

  function query<T extends HTMLElement = HTMLElement>(selector: string): T {
    return fixture.nativeElement.querySelector(selector) as T;
  }

  function input(): HTMLInputElement {
    return query('input');
  }

  function set(inputs: Record<string, unknown>): void {
    for (const [name, value] of Object.entries(inputs)) {
      fixture.componentRef.setInput(name, value);
    }
    fixture.detectChanges();
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SwitchComponent],
    }).compileComponents();
    fixture = TestBed.createComponent(SwitchComponent);
    component = fixture.componentInstance;
    set({ label: 'Notifications' });
  });

  it('should render a native switch named by its label', () => {
    expect(input().type).toBe('checkbox');
    expect(input().getAttribute('role')).toBe('switch');
    expect(input().checked).toBe(false);
    expect(input().hasAttribute('aria-checked')).toBe(false);
    expect(input().getAttribute('aria-label')).toBeNull();
    const label = query<HTMLLabelElement>('label');
    expect(label.htmlFor).toBe(input().id);
    expect(label.textContent?.trim()).toBe('Notifications');
  });

  it('should turn on and off and emit the state', () => {
    const states: boolean[] = [];
    component.checkedChange.subscribe((state) => states.push(state));
    input().click();
    fixture.detectChanges();
    expect(component.checked).toBe(true);
    expect(query('.ohmyui-switch').classList).toContain(
      'ohmyui-switch--checked',
    );
    input().click();
    fixture.detectChanges();
    expect(states).toEqual([true, false]);
  });

  it('should show the text of the state and hide it from screen readers', () => {
    set({ labelOn: 'On', labelOff: 'Off' });
    const state = (): HTMLElement => query('.ohmyui-switch__state');
    expect(state().textContent?.trim()).toBe('Off');
    expect(state().getAttribute('aria-hidden')).toBe('true');
    set({ checked: true });
    expect(state().textContent?.trim()).toBe('On');
    set({ label: '' });
    expect(state().getAttribute('aria-hidden')).toBeNull();
  });

  it('should take an accessible name without a label', () => {
    set({ label: '', ariaLabel: 'Dark mode' });
    expect(query('.ohmyui-switch__label')).toBeNull();
    expect(input().getAttribute('aria-label')).toBe('Dark mode');
  });

  it('should link the messages and set the validation state', () => {
    set({ hint: 'Weekly summary' });
    const hint = query('.ohmyui-switch__hint');
    expect(input().getAttribute('aria-describedby')).toBe(hint.id);
    expect(input().getAttribute('aria-invalid')).toBeNull();
    set({ errorMessage: 'Turn it on' });
    const error = query('.ohmyui-switch__hint');
    expect(error.getAttribute('role')).toBe('alert');
    expect(error.textContent?.trim()).toBe('Turn it on');
    expect(input().getAttribute('aria-invalid')).toBe('true');
    expect(query('.ohmyui-switch').classList).toContain(
      'ohmyui-switch--invalid',
    );
    set({ errorMessage: '', successMessage: 'Saved' });
    expect(query('.ohmyui-switch').classList).toContain('ohmyui-switch--valid');
  });

  it('should disable the switch and set its name', () => {
    set({ disabled: true, name: 'notifications' });
    expect(input().disabled).toBe(true);
    expect(input().name).toBe('notifications');
    expect(query('.ohmyui-switch').classList).toContain(
      'ohmyui-switch--disabled',
    );
  });

  it('should work with Angular forms', () => {
    const host = TestBed.createComponent(FormHostComponent);
    host.detectChanges();
    const element = host.nativeElement as HTMLElement;
    const native = element.querySelector('input') as HTMLInputElement;
    const control = host.componentInstance.control;
    expect(native.checked).toBe(true);
    control.setValue(false);
    host.detectChanges();
    expect(native.checked).toBe(false);
    native.click();
    host.detectChanges();
    expect(control.value).toBe(true);
    native.dispatchEvent(new FocusEvent('blur'));
    expect(control.touched).toBe(true);
    control.disable();
    host.detectChanges();
    expect(native.disabled).toBe(true);
  });

  it('should set the color, the size and the side of the label', () => {
    set({ variant: 'neutral', size: 'xs', labelPosition: 'left' });
    const classes = query('.ohmyui-switch').classList;
    expect(classes).toContain('ohmyui-switch--neutral');
    expect(classes).toContain('ohmyui-switch--xs');
    expect(classes).toContain('ohmyui-switch--label-left');
  });
});
