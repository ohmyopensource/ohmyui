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
 * @file toggle-group.spec.ts
 * @description Unit tests of ToggleGroupComponent: radio buttons with one
 * choice, checkboxes with several, the order of the chosen values, icons
 * with hidden text, disabled options and group, the classes, the messages
 * and Angular forms.
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { LucideTextAlignCenter, LucideTextAlignStart } from '@lucide/angular';
import { ToggleGroupComponent } from './toggle-group';
import type { ToggleGroupOption, ToggleGroupValue } from './toggle-group';

const periods: ToggleGroupOption[] = [
  { label: 'Day', value: 'day' },
  { label: 'Week', value: 'week' },
  { label: 'Month', value: 'month' },
];

const styles: ToggleGroupOption[] = [
  { label: 'Bold', value: 'bold' },
  { label: 'Italic', value: 'italic' },
  { label: 'Underline', value: 'underline' },
];

@Component({
  standalone: true,
  imports: [ToggleGroupComponent, ReactiveFormsModule],
  template: `
    <ohmyui-toggle-group
      label="Period"
      [options]="periods"
      [formControl]="period"
    />
    <ohmyui-toggle-group
      label="Style"
      [multiple]="true"
      [options]="styles"
      [formControl]="style"
    />
  `,
})
class FormHostComponent {
  readonly periods = periods;
  readonly styles = styles;
  readonly period = new FormControl<ToggleGroupValue | null>('week');
  readonly style = new FormControl<ToggleGroupValue[]>(['italic']);
}

describe('ToggleGroupComponent', () => {
  let fixture: ComponentFixture<ToggleGroupComponent>;
  let component: ToggleGroupComponent;

  function query<T extends HTMLElement = HTMLElement>(selector: string): T {
    return fixture.nativeElement.querySelector(selector) as T;
  }

  function queryAll<T extends HTMLElement = HTMLElement>(
    selector: string,
  ): T[] {
    return Array.from(fixture.nativeElement.querySelectorAll(selector));
  }

  function set(inputs: Record<string, unknown>): void {
    for (const [name, value] of Object.entries(inputs)) {
      fixture.componentRef.setInput(name, value);
    }
    fixture.detectChanges();
  }

  function inputs(): HTMLInputElement[] {
    return queryAll<HTMLInputElement>('.ohmyui-toggle-group__input');
  }

  function click(index: number): void {
    queryAll('.ohmyui-toggle-group__option')[index].click();
    fixture.detectChanges();
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ToggleGroupComponent, FormHostComponent],
    }).compileComponents();
    fixture = TestBed.createComponent(ToggleGroupComponent);
    component = fixture.componentInstance;
    set({ label: 'Period', options: periods });
  });

  it('should render a radio group with one radio button for each option', () => {
    const group = query('fieldset');
    expect(group.getAttribute('role')).toBe('radiogroup');
    expect(group.getAttribute('aria-labelledby')).toBe(component.labelId);
    expect(query('legend').textContent?.trim()).toBe('Period');
    expect(inputs().map((input) => input.type)).toEqual([
      'radio',
      'radio',
      'radio',
    ]);
    expect(new Set(inputs().map((input) => input.name)).size).toBe(1);
    const labels = queryAll<HTMLLabelElement>('.ohmyui-toggle-group__option');
    expect(labels.map((label) => label.htmlFor)).toEqual(
      inputs().map((input) => input.id),
    );
    expect(labels.map((label) => label.textContent?.trim())).toEqual([
      'Day',
      'Week',
      'Month',
    ]);
  });

  it('should choose one option', () => {
    const changed = vi.fn();
    component.valueChange.subscribe(changed);
    click(1);
    expect(component.value).toBe('week');
    expect(changed).toHaveBeenLastCalledWith('week');
    expect(inputs()[1].checked).toBe(true);
    click(2);
    expect(component.value).toBe('month');
    expect(inputs()[1].checked).toBe(false);
    expect(changed).toHaveBeenCalledTimes(2);
  });

  it('should turn several options on and off', () => {
    const changed = vi.fn();
    component.valueChange.subscribe(changed);
    set({ multiple: true, options: styles, value: [] });
    expect(query('fieldset').hasAttribute('role')).toBe(false);
    expect(inputs().every((input) => input.type === 'checkbox')).toBe(true);
    click(2);
    click(0);
    expect(component.value).toEqual(['bold', 'underline']);
    expect(changed).toHaveBeenLastCalledWith(['bold', 'underline']);
    click(2);
    expect(component.value).toEqual(['bold']);
    expect(inputs().map((input) => input.checked)).toEqual([
      true,
      false,
      false,
    ]);
  });

  it('should show only the icons and keep the text for screen readers', () => {
    set({
      iconOnly: true,
      options: [
        { label: 'Align left', value: 'left', icon: LucideTextAlignStart.icon },
        { label: 'Center', value: 'center', icon: LucideTextAlignCenter.icon },
        { label: 'Justify', value: 'justify' },
      ],
    });
    const labels = queryAll('.ohmyui-toggle-group__option');
    expect(labels[0].querySelector('svg')).not.toBeNull();
    expect(labels[0].classList).toContain(
      'ohmyui-toggle-group__option--square',
    );
    expect(labels[0].textContent?.trim()).toBe('Align left');
    expect(
      labels[0].querySelector('.ohmyui-toggle-group__text')?.classList,
    ).toContain('ohmyui-toggle-group__text--hidden');
    expect(labels[2].classList).not.toContain(
      'ohmyui-toggle-group__option--square',
    );
    expect(labels[2].querySelector('svg')).toBeNull();
  });

  it('should not choose a disabled option', () => {
    set({
      options: [periods[0], { ...periods[1], disabled: true }, periods[2]],
    });
    expect(inputs()[1].disabled).toBe(true);
    click(1);
    expect(component.value).toBeNull();
    set({ disabled: true });
    expect(inputs().every((input) => input.matches(':disabled'))).toBe(true);
  });

  it('should set the classes of the color, the look and the size', () => {
    const root = query('fieldset');
    expect(root.classList).toContain('ohmyui-toggle-group--primary');
    expect(root.classList).toContain('ohmyui-toggle-group--filled');
    expect(root.classList).toContain('ohmyui-toggle-group--md');
    set({
      variant: 'neutral',
      appearance: 'outline',
      size: 'xs',
      fullWidth: true,
    });
    expect(root.classList).toContain('ohmyui-toggle-group--neutral');
    expect(root.classList).toContain('ohmyui-toggle-group--outline');
    expect(root.classList).toContain('ohmyui-toggle-group--xs');
    expect(root.classList).toContain('ohmyui-toggle-group--full-width');
  });

  it('should show the messages', () => {
    set({ hint: 'Range of the chart.', required: true });
    const group = query('fieldset');
    expect(group.getAttribute('aria-describedby')).toBe(component.hintId);
    expect(group.getAttribute('aria-required')).toBe('true');
    expect(inputs().every((input) => input.required)).toBe(true);
    set({ hint: '', errorMessage: 'Choose a period.' });
    expect(group.getAttribute('aria-invalid')).toBe('true');
    expect(query('[role="alert"]').textContent?.trim()).toBe(
      'Choose a period.',
    );
    set({ errorMessage: '', label: '', ariaLabel: 'Period of the chart' });
    expect(group.getAttribute('aria-label')).toBe('Period of the chart');
  });

  it('should work with Angular forms', () => {
    const host = TestBed.createComponent(FormHostComponent);
    host.detectChanges();
    const element = host.nativeElement as HTMLElement;
    const [period, style] = Array.from(
      element.querySelectorAll('ohmyui-toggle-group'),
    );
    const periodInputs = Array.from(
      period.querySelectorAll<HTMLInputElement>('input'),
    );
    const styleInputs = Array.from(
      style.querySelectorAll<HTMLInputElement>('input'),
    );
    expect(periodInputs[1].checked).toBe(true);
    expect(styleInputs.map((input) => input.checked)).toEqual([
      false,
      true,
      false,
    ]);
    period.querySelectorAll<HTMLElement>('label')[2].click();
    style.querySelectorAll<HTMLElement>('label')[0].click();
    host.detectChanges();
    expect(host.componentInstance.period.value).toBe('month');
    expect(host.componentInstance.style.value).toEqual(['bold', 'italic']);
    periodInputs[2].dispatchEvent(
      new FocusEvent('focusout', { bubbles: true }),
    );
    expect(host.componentInstance.period.touched).toBe(true);
    host.componentInstance.style.setValue(['underline']);
    host.detectChanges();
    expect(styleInputs.map((input) => input.checked)).toEqual([
      false,
      false,
      true,
    ]);
    host.componentInstance.period.disable();
    host.detectChanges();
    expect(periodInputs.every((input) => input.matches(':disabled'))).toBe(
      true,
    );
  });
});
