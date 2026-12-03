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
 * @file slider.spec.ts
 * @description Unit tests of SliderComponent: the native inputs and their
 * names, the steps and limits, the events, the range with two thumbs, the
 * pointer on the track, the marks, the text of the value, the messages and
 * Angular forms.
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { Component, ViewChild, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { SliderComponent, SliderMark, SliderValue } from './slider';
import { OhmyuiI18n } from '../i18n/i18n';

@Component({
  standalone: true,
  imports: [SliderComponent],
  template: `
    <ohmyui-slider
      label="Volume"
      [range]="range()"
      [value]="value()"
      [min]="0"
      [max]="100"
      [step]="step()"
      [marks]="marks()"
      [showValue]="true"
      [formatValue]="format()"
      [errorMessage]="error()"
      (valueChange)="changed($event)"
      (committed)="committed($event)"
    />
  `,
})
class HostComponent {
  @ViewChild(SliderComponent, { static: true }) slider!: SliderComponent;
  readonly range = signal(false);
  readonly value = signal<SliderValue>(40);
  readonly step = signal(10);
  readonly marks = signal<SliderMark[]>([]);
  readonly format = signal<((value: number) => string) | null>(null);
  readonly error = signal('');
  changed = vi.fn();
  committed = vi.fn();
}

@Component({
  standalone: true,
  imports: [SliderComponent, ReactiveFormsModule],
  template: `<ohmyui-slider ariaLabel="Brightness" [formControl]="control" />`,
})
class FormHostComponent {
  readonly control = new FormControl<SliderValue>(30);
}

describe('SliderComponent', () => {
  let fixture: ComponentFixture<HostComponent>;
  let host: HostComponent;

  function inputs(): HTMLInputElement[] {
    return Array.from(
      fixture.nativeElement.querySelectorAll('input[type="range"]'),
    );
  }

  function query<T extends HTMLElement>(selector: string): T {
    return fixture.nativeElement.querySelector(selector) as T;
  }

  function move(input: HTMLInputElement, value: number): void {
    input.value = String(value);
    input.dispatchEvent(new Event('input'));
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

  it('should render a native range input named by its label', () => {
    const [input] = inputs();
    expect(inputs().length).toBe(1);
    expect(input.min).toBe('0');
    expect(input.max).toBe('100');
    expect(input.step).toBe('10');
    expect(input.value).toBe('40');
    const label = query<HTMLLabelElement>('.ohmyui-slider__label');
    expect(label.htmlFor).toBe(input.id);
    expect(input.hasAttribute('aria-label')).toBe(false);
    expect(query('.ohmyui-slider__value').textContent?.trim()).toBe('40');
  });

  it('should emit the value while moving and when released', () => {
    const [input] = inputs();
    move(input, 70);
    expect(host.changed).toHaveBeenCalledWith(70);
    expect(host.slider.value).toBe(70);
    input.dispatchEvent(new Event('change'));
    expect(host.committed).toHaveBeenCalledWith(70);
    expect(query('.ohmyui-slider__value').textContent?.trim()).toBe('70');
  });

  it('should keep the value on a step and inside the limits', () => {
    host.value.set(47);
    fixture.detectChanges();
    expect(host.slider.thumbs).toEqual([50]);
    host.value.set(140);
    fixture.detectChanges();
    expect(host.slider.thumbs).toEqual([100]);
    host.step.set(0.25);
    host.value.set(3.1);
    fixture.detectChanges();
    expect(host.slider.thumbs).toEqual([3]);
  });

  it('should fill the track up to the thumb', () => {
    const control = query('.ohmyui-slider__control');
    expect(control.style.getPropertyValue('--ohmyui-slider-start')).toBe('0%');
    expect(control.style.getPropertyValue('--ohmyui-slider-end')).toBe('40%');
  });

  it('should have two named thumbs that keep their order with range', () => {
    host.range.set(true);
    host.value.set([20, 60]);
    fixture.detectChanges();
    const [start, end] = inputs();
    expect(start.getAttribute('aria-label')).toBe('Volume, Minimum');
    expect(end.getAttribute('aria-label')).toBe('Volume, Maximum');
    move(start, 80);
    expect(start.value).toBe('60');
    expect(host.changed).toHaveBeenLastCalledWith([60, 60]);
    move(end, 90);
    expect(host.changed).toHaveBeenLastCalledWith([60, 90]);
    const control = query('.ohmyui-slider__control');
    expect(control.style.getPropertyValue('--ohmyui-slider-start')).toBe('60%');
    expect(query('.ohmyui-slider__value').textContent?.trim()).toBe('60 – 90');
  });

  it('should name the thumbs of a range in the current language', () => {
    host.range.set(true);
    host.value.set([20, 60]);
    TestBed.inject(OhmyuiI18n).setLocale('it');
    fixture.detectChanges();
    expect(inputs()[0].getAttribute('aria-label')).toBe('Volume, Minimo');
    expect(inputs()[1].getAttribute('aria-label')).toBe('Volume, Massimo');
  });

  it('should move the nearest thumb of a range to the pointer on the track', () => {
    host.range.set(true);
    host.value.set([20, 60]);
    fixture.detectChanges();
    vi.spyOn(
      query('.ohmyui-slider__rail'),
      'getBoundingClientRect',
    ).mockReturnValue({ left: 0, width: 200 } as DOMRect);
    const control = query('.ohmyui-slider__control');
    const press = new Event('pointerdown', { bubbles: true });
    Object.assign(press, { button: 0, clientX: 180, pointerId: 1 });
    control.dispatchEvent(press);
    fixture.detectChanges();
    expect(host.changed).toHaveBeenLastCalledWith([20, 90]);
    const drag = new Event('pointermove', { bubbles: true });
    Object.assign(drag, { clientX: 140 });
    control.dispatchEvent(drag);
    control.dispatchEvent(new Event('pointerup', { bubbles: true }));
    expect(host.changed).toHaveBeenLastCalledWith([20, 70]);
    expect(host.committed).toHaveBeenCalledWith([20, 70]);
  });

  it('should draw the marks with their texts', () => {
    host.marks.set([
      { value: 0, label: 'Off' },
      { value: 50 },
      { value: 100, label: 'Max' },
      { value: 120, label: 'Out' },
    ]);
    fixture.detectChanges();
    const ticks = fixture.nativeElement.querySelectorAll(
      '.ohmyui-slider__tick',
    );
    expect(ticks.length).toBe(3);
    expect(ticks[0].classList).toContain('ohmyui-slider__tick--active');
    expect(ticks[1].classList).not.toContain('ohmyui-slider__tick--active');
    const marks = fixture.nativeElement.querySelectorAll(
      '.ohmyui-slider__mark',
    );
    expect(marks[2].textContent).toBe('Max');
    expect(marks[2].style.left).toBe('100%');
  });

  it('should read the formatted value to screen readers', () => {
    host.format.set((value) => `${value} %`);
    fixture.detectChanges();
    expect(inputs()[0].getAttribute('aria-valuetext')).toBe('40 %');
    expect(query('.ohmyui-slider__value').textContent?.trim()).toBe('40 %');
  });

  it('should link the error message to the thumbs', () => {
    host.error.set('Too loud.');
    fixture.detectChanges();
    const [input] = inputs();
    const message = query('.ohmyui-slider__hint');
    expect(message.getAttribute('role')).toBe('alert');
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(input.getAttribute('aria-describedby')).toBe(message.id);
  });

  it('should work with reactive forms', () => {
    const formFixture = TestBed.createComponent(FormHostComponent);
    formFixture.detectChanges();
    const input = formFixture.nativeElement.querySelector(
      'input',
    ) as HTMLInputElement;
    expect(input.value).toBe('30');
    expect(input.getAttribute('aria-label')).toBe('Brightness');
    input.value = '55';
    input.dispatchEvent(new Event('input'));
    expect(formFixture.componentInstance.control.value).toBe(55);
    formFixture.componentInstance.control.disable();
    formFixture.detectChanges();
    expect(input.disabled).toBe(true);
  });
});
