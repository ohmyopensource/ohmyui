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
 * @file progress.spec.ts
 * @description Unit tests of ProgressComponent: the classes of the inputs, the
 * width of the bar and the arc of the circle, the percentage, the values and
 * the name of the progress bar for screen readers, and the indeterminate
 * state.
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProgressComponent } from './progress';
import { OhmyuiI18n } from '../i18n/i18n';

describe('ProgressComponent', () => {
  let component: ProgressComponent;
  let fixture: ComponentFixture<ProgressComponent>;

  function query<T extends Element>(selector: string): T | null {
    return fixture.nativeElement.querySelector(selector);
  }

  function bar(): HTMLElement {
    return query<HTMLElement>('[role="progressbar"]') as HTMLElement;
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProgressComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ProgressComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should apply the classes of the inputs', () => {
    fixture.componentRef.setInput('shape', 'circle');
    fixture.componentRef.setInput('variant', 'success');
    fixture.componentRef.setInput('size', 'lg');
    fixture.detectChanges();
    const classes = query('.ohmyui-progress')?.classList;
    expect(classes).toContain('ohmyui-progress--circle');
    expect(classes).toContain('ohmyui-progress--success');
    expect(classes).toContain('ohmyui-progress--lg');
    expect(classes).not.toContain('ohmyui-progress--indeterminate');
  });

  it('should fill the bar with the share of the work done', () => {
    fixture.componentRef.setInput('value', 3);
    fixture.componentRef.setInput('max', 12);
    fixture.detectChanges();
    expect(query<HTMLElement>('.ohmyui-progress__fill')?.style.width).toBe(
      '25%',
    );
  });

  it('should keep the share between 0 and 100', () => {
    fixture.componentRef.setInput('value', 140);
    expect(component.percent).toBe(100);
    fixture.componentRef.setInput('value', -5);
    expect(component.percent).toBe(0);
    fixture.componentRef.setInput('value', 5);
    fixture.componentRef.setInput('max', 0);
    expect(component.percent).toBe(0);
  });

  it('should draw the arc of the circle', () => {
    fixture.componentRef.setInput('shape', 'circle');
    fixture.componentRef.setInput('value', 60);
    fixture.detectChanges();
    const fill = query<SVGCircleElement>('.ohmyui-progress__ring-fill');
    expect(fill?.style.strokeDashoffset).toBe('40');
    expect(query('.ohmyui-progress__fill')).toBeNull();
  });

  it('should show the percentage next to the label of a bar', () => {
    fixture.componentRef.setInput('value', 42.4);
    fixture.componentRef.setInput('label', 'Uploading');
    fixture.componentRef.setInput('showValue', true);
    fixture.detectChanges();
    expect(query('.ohmyui-progress__label')?.textContent).toBe('Uploading');
    expect(query('.ohmyui-progress__value')?.textContent?.trim()).toBe('42%');
  });

  it('should show the percentage inside a circle', () => {
    fixture.componentRef.setInput('shape', 'circle');
    fixture.componentRef.setInput('value', 75);
    fixture.componentRef.setInput('showValue', true);
    fixture.detectChanges();
    expect(query('.ohmyui-progress__ring-value')?.textContent?.trim()).toBe(
      '75%',
    );
    expect(query('.ohmyui-progress__header')).toBeNull();
  });

  it('should give screen readers the values of the progress bar', () => {
    fixture.componentRef.setInput('value', 120);
    fixture.componentRef.setInput('max', 80);
    fixture.componentRef.setInput('valueText', '80 of 80 files');
    fixture.detectChanges();
    expect(bar().getAttribute('aria-valuemin')).toBe('0');
    expect(bar().getAttribute('aria-valuemax')).toBe('80');
    expect(bar().getAttribute('aria-valuenow')).toBe('80');
    expect(bar().getAttribute('aria-valuetext')).toBe('80 of 80 files');
  });

  it('should be named by the label', () => {
    fixture.componentRef.setInput('label', 'Profile completed');
    fixture.detectChanges();
    const labelId = query('.ohmyui-progress__label')?.id;
    expect(bar().getAttribute('aria-labelledby')).toBe(labelId);
    expect(bar().hasAttribute('aria-label')).toBe(false);
  });

  it('should have a default name in the current language, or ariaLabel', () => {
    TestBed.inject(OhmyuiI18n).setLocale('it');
    fixture.detectChanges();
    expect(bar().getAttribute('aria-label')).toBe('Avanzamento');
    fixture.componentRef.setInput('ariaLabel', 'Import of the contacts');
    fixture.detectChanges();
    expect(bar().getAttribute('aria-label')).toBe('Import of the contacts');
  });

  it('should have no value when the amount of work is unknown', () => {
    fixture.componentRef.setInput('value', null);
    fixture.componentRef.setInput('showValue', true);
    fixture.componentRef.setInput('valueText', '3 of 10 files');
    fixture.detectChanges();
    expect(query('.ohmyui-progress')?.classList).toContain(
      'ohmyui-progress--indeterminate',
    );
    expect(bar().hasAttribute('aria-valuenow')).toBe(false);
    expect(bar().hasAttribute('aria-valuetext')).toBe(false);
    expect(query('.ohmyui-progress__value')).toBeNull();
    expect(query<HTMLElement>('.ohmyui-progress__fill')?.style.width).toBe('');
  });
});
