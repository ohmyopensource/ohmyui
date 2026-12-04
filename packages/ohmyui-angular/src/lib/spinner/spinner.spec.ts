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
 * @file spinner.spec.ts
 * @description Unit tests of SpinnerComponent: the classes of the inputs, the
 * status role, the loading message in each language or from `ariaLabel`, the
 * visible label, and the decorative spinner hidden from screen readers.
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SpinnerComponent } from './spinner';
import { OhmyuiI18n } from '../i18n/i18n';

describe('SpinnerComponent', () => {
  let component: SpinnerComponent;
  let fixture: ComponentFixture<SpinnerComponent>;

  function spinner(): HTMLElement {
    return fixture.nativeElement.querySelector('.ohmyui-spinner');
  }

  function message(): HTMLElement | null {
    return fixture.nativeElement.querySelector('.ohmyui-spinner__message');
  }

  function label(): HTMLElement | null {
    return fixture.nativeElement.querySelector('.ohmyui-spinner__label');
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SpinnerComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(SpinnerComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should apply the default classes', () => {
    fixture.detectChanges();
    expect(spinner().classList).toContain('ohmyui-spinner--primary');
    expect(spinner().classList).toContain('ohmyui-spinner--md');
  });

  it('should apply the classes of the inputs', () => {
    fixture.componentRef.setInput('variant', 'current');
    fixture.componentRef.setInput('size', 'xl');
    fixture.componentRef.setInput('label', 'Loading');
    fixture.componentRef.setInput('labelPosition', 'bottom');
    fixture.detectChanges();
    const classes = spinner().classList;
    expect(classes).toContain('ohmyui-spinner--current');
    expect(classes).toContain('ohmyui-spinner--xl');
    expect(classes).toContain('ohmyui-spinner--label-bottom');
  });

  it('should set the label position only when there is a label', () => {
    fixture.componentRef.setInput('labelPosition', 'bottom');
    fixture.detectChanges();
    expect(spinner().classList).not.toContain('ohmyui-spinner--label-bottom');
  });

  it('should be a status with a hidden loading message', () => {
    fixture.detectChanges();
    expect(spinner().getAttribute('role')).toBe('status');
    expect(message()?.textContent).toBe('Loading');
    expect(
      fixture.nativeElement
        .querySelector('.ohmyui-spinner__ring')
        ?.getAttribute('aria-hidden'),
    ).toBe('true');
  });

  it('should read the message in the current language or ariaLabel', () => {
    TestBed.inject(OhmyuiI18n).setLocale('it');
    fixture.detectChanges();
    expect(message()?.textContent).toBe('Caricamento in corso');
    fixture.componentRef.setInput('ariaLabel', 'Loading the invoices');
    fixture.detectChanges();
    expect(message()?.textContent).toBe('Loading the invoices');
  });

  it('should show the label in place of the hidden message', () => {
    fixture.componentRef.setInput('label', 'Saving the changes');
    fixture.detectChanges();
    expect(label()?.textContent).toBe('Saving the changes');
    expect(message()).toBeNull();
  });

  it('should hide a decorative spinner from screen readers', () => {
    fixture.componentRef.setInput('decorative', true);
    fixture.detectChanges();
    expect(spinner().getAttribute('aria-hidden')).toBe('true');
    expect(spinner().hasAttribute('role')).toBe(false);
    expect(message()).toBeNull();
  });
});
