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
 * @file rating.spec.ts
 * @description Unit tests of RatingComponent: the radio buttons and their
 * names, the click on a value and on the chosen value, half values, the
 * preview under the pointer, the texts of the values, the keyboard focus,
 * the read-only image, another icon, the messages and the disabled state,
 * Angular forms and the texts in Italian.
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { LucideHeart } from '@lucide/angular';
import { RatingComponent } from './rating';
import { OhmyuiI18n } from '../i18n/i18n';

@Component({
  standalone: true,
  imports: [RatingComponent, ReactiveFormsModule],
  template: `<ohmyui-rating label="Quality" [formControl]="control" />`,
})
class FormHostComponent {
  readonly control = new FormControl<number | null>(2);
}

describe('RatingComponent', () => {
  let fixture: ComponentFixture<RatingComponent>;
  let component: RatingComponent;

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

  function radios(): HTMLInputElement[] {
    return queryAll<HTMLInputElement>('.ohmyui-rating__input');
  }

  function hits(): HTMLLabelElement[] {
    return queryAll<HTMLLabelElement>('.ohmyui-rating__hit');
  }

  function names(): string[] {
    return hits().map((hit) => hit.textContent?.trim() ?? '');
  }

  function fills(): string[] {
    return queryAll('.ohmyui-rating__item').map((item) =>
      item.style.getPropertyValue('--ohmyui-rating-fill'),
    );
  }

  function click(index: number): void {
    hits()[index].click();
    fixture.detectChanges();
  }

  function hover(index: number): void {
    hits()[index].dispatchEvent(new Event('pointerenter'));
    fixture.detectChanges();
  }

  function text(): string {
    return queryAll('.ohmyui-rating__text > span')
      .filter((part) => !part.hidden)
      .map((part) => part.textContent?.trim())
      .join(' ');
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RatingComponent, FormHostComponent],
    }).compileComponents();
    fixture = TestBed.createComponent(RatingComponent);
    component = fixture.componentInstance;
    set({ label: 'Quality' });
  });

  it('should render a radio group with one value for each star', () => {
    const group = query('fieldset');
    expect(group.getAttribute('role')).toBe('radiogroup');
    expect(group.getAttribute('aria-labelledby')).toBe(component.labelId);
    expect(query('legend').textContent?.trim()).toBe('Quality');
    expect(radios()).toHaveLength(5);
    expect(new Set(radios().map((radio) => radio.name)).size).toBe(1);
    expect(hits().map((hit) => hit.htmlFor)).toEqual(
      radios().map((radio) => radio.id),
    );
    expect(names()).toEqual([
      '1 star',
      '2 stars',
      '3 stars',
      '4 stars',
      '5 stars',
    ]);
    expect(radios().some((radio) => radio.checked)).toBe(false);
    expect(fills()).toEqual(['0%', '0%', '0%', '0%', '0%']);
  });

  it('should choose a value with a click', () => {
    const changed = vi.fn();
    component.valueChange.subscribe(changed);
    click(3);
    expect(component.value).toBe(4);
    expect(changed).toHaveBeenCalledWith(4);
    expect(radios()[3].checked).toBe(true);
    expect(fills()).toEqual(['100%', '100%', '100%', '100%', '0%']);
    click(1);
    expect(component.value).toBe(2);
    expect(changed).toHaveBeenCalledTimes(2);
  });

  it('should clear the rating with a click or Space on the chosen value', () => {
    const changed = vi.fn();
    component.valueChange.subscribe(changed);
    set({ value: 3 });
    expect(radios()[2].checked).toBe(true);
    click(2);
    expect(component.value).toBeNull();
    expect(changed).toHaveBeenCalledWith(null);
    expect(radios()[2].checked).toBe(false);
    expect(fills()).toEqual(['0%', '0%', '0%', '0%', '0%']);
    set({ value: 4 });
    const space = new KeyboardEvent('keydown', { key: ' ', cancelable: true });
    radios()[3].dispatchEvent(space);
    fixture.detectChanges();
    expect(space.defaultPrevented).toBe(true);
    expect(component.value).toBeNull();
    expect(radios()[3].checked).toBe(false);
    set({ value: 3, clearable: false });
    click(2);
    expect(component.value).toBe(3);
    expect(radios()[2].checked).toBe(true);
  });

  it('should accept half values', () => {
    set({ allowHalf: true, max: 3, value: 2.5 });
    expect(radios()).toHaveLength(6);
    expect(names()).toEqual([
      '0.5 stars',
      '1 star',
      '1.5 stars',
      '2 stars',
      '2.5 stars',
      '3 stars',
    ]);
    expect(hits()[4].classList).toContain('ohmyui-rating__hit--start');
    expect(hits()[5].classList).toContain('ohmyui-rating__hit--end');
    expect(radios()[4].checked).toBe(true);
    expect(fills()).toEqual(['100%', '100%', '50%']);
    click(0);
    expect(component.value).toBe(0.5);
    expect(fills()).toEqual(['50%', '0%', '0%']);
  });

  it('should show the value under the pointer', () => {
    set({ value: 2, showValue: true });
    expect(text()).toBe('2');
    hover(4);
    expect(fills()).toEqual(['100%', '100%', '100%', '100%', '100%']);
    expect(text()).toBe('5');
    expect(queryAll('.ohmyui-rating__item')[4].classList).toContain(
      'ohmyui-rating__item--hovered',
    );
    query('.ohmyui-rating__items').dispatchEvent(new Event('pointerleave'));
    fixture.detectChanges();
    expect(fills()).toEqual(['100%', '100%', '0%', '0%', '0%']);
    expect(text()).toBe('2');
    expect(component.value).toBe(2);
  });

  it('should show and read the text of each value', () => {
    set({
      labels: ['Poor', 'Fair', 'Good', 'Very good', 'Excellent'],
      allowHalf: true,
    });
    expect(query('.ohmyui-rating__text').hidden).toBe(true);
    expect(names()[7]).toBe('4 stars, Very good');
    expect(names()[6]).toBe('3.5 stars, Very good');
    hover(9);
    expect(text()).toBe('Excellent');
    set({ showValue: true, value: 3 });
    query('.ohmyui-rating__items').dispatchEvent(new Event('pointerleave'));
    fixture.detectChanges();
    expect(text()).toBe('3 Good');
  });

  it('should mark the star whose value has the keyboard focus', () => {
    set({ value: 3 });
    const radio = radios()[2];
    vi.spyOn(radio, 'matches').mockReturnValue(true);
    radio.dispatchEvent(new FocusEvent('focus'));
    fixture.detectChanges();
    const items = queryAll('.ohmyui-rating__item');
    expect(items[2].classList).toContain('ohmyui-rating__item--focused');
    radio.dispatchEvent(new FocusEvent('blur'));
    fixture.detectChanges();
    expect(items[2].classList).not.toContain('ohmyui-rating__item--focused');
  });

  it('should show a read-only rating as an image', () => {
    set({ readonly: true, value: 4.3, showValue: true });
    expect(query('fieldset')).toBeNull();
    expect(radios()).toHaveLength(0);
    const image = query('[role="img"]');
    expect(image.getAttribute('aria-label')).toBe('Rated 4.3 out of 5');
    expect(fills()).toEqual(['100%', '100%', '100%', '100%', '30%']);
    expect(text()).toBe('4.3');
    set({ value: null, label: '', ariaLabel: 'Average rating' });
    expect(image.getAttribute('aria-label')).toBe('Average rating, Not rated');
  });

  it('should name the values by number with another icon', () => {
    set({ icon: LucideHeart.icon, max: 4 });
    expect(names()).toEqual([
      '1 out of 4',
      '2 out of 4',
      '3 out of 4',
      '4 out of 4',
    ]);
  });

  it('should show the messages and the disabled state', () => {
    set({ hint: 'Rate the course.', required: true });
    const group = query('fieldset');
    expect(group.getAttribute('aria-describedby')).toBe(component.hintId);
    expect(group.getAttribute('aria-required')).toBe('true');
    set({ hint: '', errorMessage: 'Choose a rating.' });
    expect(group.getAttribute('aria-invalid')).toBe('true');
    expect(query('[role="alert"]').textContent?.trim()).toBe(
      'Choose a rating.',
    );
    set({ errorMessage: '', disabled: true });
    expect(radios().every((radio) => radio.matches(':disabled'))).toBe(true);
    hover(2);
    expect(fills()).toEqual(['0%', '0%', '0%', '0%', '0%']);
  });

  it('should work with Angular forms', () => {
    const host = TestBed.createComponent(FormHostComponent);
    host.detectChanges();
    const element = host.nativeElement as HTMLElement;
    const control = host.componentInstance.control;
    const inputs = Array.from(
      element.querySelectorAll<HTMLInputElement>('.ohmyui-rating__input'),
    );
    expect(inputs[1].checked).toBe(true);
    element
      .querySelectorAll<HTMLLabelElement>('.ohmyui-rating__hit')[4]
      .click();
    expect(control.value).toBe(5);
    inputs[4].dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
    expect(control.touched).toBe(true);
    control.setValue(1);
    host.detectChanges();
    expect(inputs[0].checked).toBe(true);
    control.disable();
    host.detectChanges();
    expect(inputs[0].matches(':disabled')).toBe(true);
  });

  it('should use the language of the texts', () => {
    TestBed.inject(OhmyuiI18n).setLocale('it');
    set({ label: '', allowHalf: true, max: 2 });
    expect(query('fieldset').getAttribute('aria-label')).toBe('Valutazione');
    expect(names()).toEqual([
      '0,5 stelle',
      '1 stella',
      '1,5 stelle',
      '2 stelle',
    ]);
    set({ readonly: true, value: 1.5 });
    expect(query('[role="img"]').getAttribute('aria-label')).toBe(
      'Valutazione: 1,5 su 2',
    );
  });
});
