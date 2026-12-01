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
 * @file card-stat.spec.ts
 * @description Unit tests of CardStatComponent: the figure with prefix and
 * suffix, the optional label and icon, the trend with its direction for
 * screen readers in each language, and the inputs passed to the card.
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LucideUser } from '@lucide/angular';
import { CardStatComponent } from './card-stat';
import { OhmyuiI18n } from '../i18n/i18n';

describe('CardStatComponent', () => {
  let component: CardStatComponent;
  let fixture: ComponentFixture<CardStatComponent>;

  function query(selector: string): HTMLElement | null {
    return fixture.nativeElement.querySelector(selector);
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CardStatComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(CardStatComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render the figure with its prefix, suffix and label', () => {
    fixture.componentRef.setInput('value', '48.2');
    fixture.componentRef.setInput('prefix', '€');
    fixture.componentRef.setInput('suffix', 'k');
    fixture.componentRef.setInput('label', 'Revenue');
    fixture.detectChanges();
    expect(
      query('.ohmyui-card-stat__figure')?.textContent?.replace(/\s/g, ''),
    ).toBe('€48.2k');
    expect(query('.ohmyui-card-stat__label')?.textContent?.trim()).toBe(
      'Revenue',
    );
  });

  it('should show only the figure when the rest is empty', () => {
    fixture.detectChanges();
    expect(query('.ohmyui-card-stat__value')?.textContent?.trim()).toBe('0');
    expect(query('.ohmyui-card-icon')).toBeNull();
    expect(query('.ohmyui-card-stat__affix')).toBeNull();
    expect(query('.ohmyui-card-stat__label')).toBeNull();
    expect(query('.ohmyui-card-stat__trend')).toBeNull();
  });

  it('should render the icon tile in the colors of the variant', () => {
    fixture.componentRef.setInput('icon', LucideUser.icon);
    fixture.componentRef.setInput('variant', 'warning');
    fixture.detectChanges();
    expect(query('.ohmyui-card-icon')?.classList).toContain(
      'ohmyui-card-icon--warning',
    );
    expect(query('.ohmyui-card')?.classList).toContain('ohmyui-card--warning');
  });

  it('should announce the trend direction instead of the arrow', () => {
    fixture.componentRef.setInput('trend', { direction: 'down', value: '-4%' });
    fixture.detectChanges();
    const trend = query('.ohmyui-card-stat__trend');
    expect(trend?.classList).toContain('ohmyui-card-stat__trend--down');
    expect(trend?.querySelector('svg')?.getAttribute('aria-hidden')).toBe(
      'true',
    );
    expect(query('.ohmyui-card-stat__sr-only')?.textContent?.trim()).toBe(
      'Decrease',
    );
    expect(trend?.textContent?.replace(/\s+/g, ' ').trim()).toBe(
      'Decrease -4%',
    );
  });

  it('should announce each direction in the current language', () => {
    const i18n = TestBed.inject(OhmyuiI18n);
    fixture.componentRef.setInput('trend', { direction: 'up', value: '+1' });
    expect(component.trendLabel).toBe('Increase');
    fixture.componentRef.setInput('trend', {
      direction: 'neutral',
      value: '0',
    });
    expect(component.trendLabel).toBe('No change');
    i18n.setLocale('it');
    expect(component.trendLabel).toBe('Invariato');
    fixture.componentRef.setInput('trend', { direction: 'down', value: '-1' });
    expect(component.trendLabel).toBe('In calo');
  });
});
