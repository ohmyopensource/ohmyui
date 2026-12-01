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
 * @file skeleton.spec.ts
 * @description Unit tests of SkeletonComponent: the number of placeholders,
 * the classes of the inputs, the sizes from the inputs and the last line of a
 * text, the spinner, the layout and the loading message in each language.
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SkeletonComponent } from './skeleton';
import { OhmyuiI18n } from '../i18n/i18n';

describe('SkeletonComponent', () => {
  let component: SkeletonComponent;
  let fixture: ComponentFixture<SkeletonComponent>;

  function group(): HTMLElement {
    return fixture.nativeElement.querySelector('.ohmyui-skeleton');
  }

  function items(): HTMLElement[] {
    return Array.from(
      fixture.nativeElement.querySelectorAll('.ohmyui-skeleton__item'),
    );
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SkeletonComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(SkeletonComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render one placeholder per count, at least one', () => {
    fixture.componentRef.setInput('count', 3);
    fixture.detectChanges();
    expect(items().length).toBe(3);
    fixture.componentRef.setInput('count', 0);
    fixture.detectChanges();
    expect(items().length).toBe(1);
  });

  it('should apply the classes of the inputs', () => {
    fixture.componentRef.setInput('variant', 'rect');
    fixture.componentRef.setInput('size', 'lg');
    fixture.componentRef.setInput('rounded', 'full');
    fixture.componentRef.setInput('animation', 'wave');
    fixture.componentRef.setInput('inline', true);
    fixture.detectChanges();
    const classes = group().classList;
    expect(classes).toContain('ohmyui-skeleton--rect');
    expect(classes).toContain('ohmyui-skeleton--lg');
    expect(classes).toContain('ohmyui-skeleton--rounded-full');
    expect(classes).toContain('ohmyui-skeleton--wave');
    expect(classes).toContain('ohmyui-skeleton--inline');
  });

  it('should keep circles round whatever rounded says', () => {
    fixture.componentRef.setInput('variant', 'circle');
    fixture.componentRef.setInput('rounded', 'none');
    fixture.detectChanges();
    expect(group().classList).toContain('ohmyui-skeleton--circle');
    expect(group().classList).not.toContain('ohmyui-skeleton--rounded-none');
  });

  it('should set width and height from numbers and CSS lengths', () => {
    fixture.componentRef.setInput('width', 120);
    fixture.componentRef.setInput('height', '2rem');
    fixture.detectChanges();
    expect(items()[0].style.width).toBe('120px');
    expect(items()[0].style.height).toBe('2rem');
  });

  it('should shorten the last line of a text with more lines', () => {
    fixture.componentRef.setInput('count', 3);
    fixture.componentRef.setInput('lastLineWidth', '40%');
    fixture.detectChanges();
    expect(items()[0].style.width).toBe('');
    expect(items()[2].style.width).toBe('40%');
  });

  it('should keep the last line full for shapes other than text', () => {
    fixture.componentRef.setInput('variant', 'rect');
    fixture.componentRef.setInput('count', 2);
    fixture.detectChanges();
    expect(items()[1].style.width).toBe('');
  });

  it('should render a spinner in place of the placeholders', () => {
    fixture.componentRef.setInput('animation', 'spinner');
    fixture.componentRef.setInput('count', 3);
    fixture.componentRef.setInput('size', 'sm');
    fixture.detectChanges();
    expect(items().length).toBe(0);
    expect(
      fixture.nativeElement.querySelectorAll('.ohmyui-skeleton__spinner')
        .length,
    ).toBe(1);
    expect(group().classList).toContain('ohmyui-skeleton--spinner');
    expect(group().classList).toContain('ohmyui-skeleton--sm');
  });

  it('should set the gap only when given', () => {
    fixture.detectChanges();
    expect(group().style.gap).toBe('');
    fixture.componentRef.setInput('gap', '4px');
    fixture.detectChanges();
    expect(group().style.gap).toBe('4px');
  });

  it('should be a status with a hidden message and hidden shapes', () => {
    fixture.detectChanges();
    expect(group().getAttribute('role')).toBe('status');
    expect(
      fixture.nativeElement.querySelector('.ohmyui-skeleton__label')
        ?.textContent,
    ).toBe('Loading content');
    expect(items()[0].getAttribute('aria-hidden')).toBe('true');
  });

  it('should read the message in the current language or ariaLabel', () => {
    TestBed.inject(OhmyuiI18n).setLocale('it');
    fixture.detectChanges();
    const label = fixture.nativeElement.querySelector(
      '.ohmyui-skeleton__label',
    );
    expect(label?.textContent).toBe('Caricamento contenuto in corso');
    fixture.componentRef.setInput('ariaLabel', 'Loading the profile');
    fixture.detectChanges();
    expect(label?.textContent).toBe('Loading the profile');
  });
});
