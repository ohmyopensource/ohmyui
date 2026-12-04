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
 * @file divider.spec.ts
 * @description Unit tests of DividerComponent: the classes of the inputs, the
 * lines with and without a label, the separator role, its orientation and
 * name, and the decorative divider hidden from screen readers.
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DividerComponent } from './divider';

describe('DividerComponent', () => {
  let component: DividerComponent;
  let fixture: ComponentFixture<DividerComponent>;

  function divider(): HTMLElement {
    return fixture.nativeElement.querySelector('.ohmyui-divider');
  }

  function lines(): HTMLElement[] {
    return Array.from(
      fixture.nativeElement.querySelectorAll('.ohmyui-divider__line'),
    );
  }

  function label(): HTMLElement | null {
    return fixture.nativeElement.querySelector('.ohmyui-divider__label');
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DividerComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(DividerComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should apply the default classes', () => {
    fixture.detectChanges();
    const classes = divider().classList;
    expect(classes).toContain('ohmyui-divider--horizontal');
    expect(classes).toContain('ohmyui-divider--neutral');
    expect(classes).toContain('ohmyui-divider--solid');
    expect(classes).toContain('ohmyui-divider--xs');
    expect(classes).toContain('ohmyui-divider--spacing-md');
  });

  it('should apply the classes of the inputs', () => {
    fixture.componentRef.setInput('orientation', 'vertical');
    fixture.componentRef.setInput('variant', 'tertiary');
    fixture.componentRef.setInput('appearance', 'dashed');
    fixture.componentRef.setInput('size', 'md');
    fixture.componentRef.setInput('spacing', 'none');
    fixture.detectChanges();
    const classes = divider().classList;
    expect(classes).toContain('ohmyui-divider--vertical');
    expect(classes).toContain('ohmyui-divider--tertiary');
    expect(classes).toContain('ohmyui-divider--dashed');
    expect(classes).toContain('ohmyui-divider--md');
    expect(classes).toContain('ohmyui-divider--spacing-none');
  });

  it('should render one line without a label', () => {
    fixture.detectChanges();
    expect(lines().length).toBe(1);
    expect(label()).toBeNull();
  });

  it('should render the label between two lines', () => {
    fixture.componentRef.setInput('label', 'or');
    fixture.componentRef.setInput('labelPosition', 'start');
    fixture.detectChanges();
    expect(lines().length).toBe(2);
    expect(label()?.textContent).toBe('or');
    expect(divider().classList).toContain('ohmyui-divider--label-start');
  });

  it('should set the label position only when there is a label', () => {
    fixture.componentRef.setInput('labelPosition', 'end');
    fixture.detectChanges();
    expect(divider().classList).not.toContain('ohmyui-divider--label-end');
  });

  it('should be a horizontal separator without an orientation attribute', () => {
    fixture.detectChanges();
    expect(divider().getAttribute('role')).toBe('separator');
    expect(divider().hasAttribute('aria-orientation')).toBe(false);
    expect(divider().hasAttribute('aria-hidden')).toBe(false);
  });

  it('should set the orientation of a vertical separator', () => {
    fixture.componentRef.setInput('orientation', 'vertical');
    fixture.detectChanges();
    expect(divider().getAttribute('aria-orientation')).toBe('vertical');
  });

  it('should name the separator with its label', () => {
    fixture.componentRef.setInput('label', 'Billing details');
    fixture.detectChanges();
    expect(divider().getAttribute('aria-label')).toBe('Billing details');
    expect(label()?.getAttribute('aria-hidden')).toBe('true');
  });

  it('should hide a decorative divider from screen readers', () => {
    fixture.componentRef.setInput('decorative', true);
    fixture.componentRef.setInput('orientation', 'vertical');
    fixture.componentRef.setInput('label', 'or');
    fixture.detectChanges();
    expect(divider().getAttribute('aria-hidden')).toBe('true');
    expect(divider().hasAttribute('role')).toBe(false);
    expect(divider().hasAttribute('aria-orientation')).toBe(false);
    expect(divider().hasAttribute('aria-label')).toBe(false);
  });
});
