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
 * @file card-nav.spec.ts
 * @description Unit tests of CardNavComponent: the title, the optional
 * subtitle and icon, the decorative arrow, the button and link modes, the
 * click event and the host without a native tooltip.
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { LucideSettings } from '@lucide/angular';
import { CardNavComponent } from './card-nav';

describe('CardNavComponent', () => {
  let component: CardNavComponent;
  let fixture: ComponentFixture<CardNavComponent>;

  function query(selector: string): HTMLElement | null {
    return fixture.nativeElement.querySelector(selector);
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CardNavComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(CardNavComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('title', 'Settings');
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render the title and a decorative arrow', () => {
    fixture.detectChanges();
    expect(query('.ohmyui-card-nav__title')?.textContent?.trim()).toBe(
      'Settings',
    );
    expect(query('.ohmyui-card-nav__arrow')?.getAttribute('aria-hidden')).toBe(
      'true',
    );
    expect(query('.ohmyui-card-nav__subtitle')).toBeNull();
    expect(query('.ohmyui-card-icon')).toBeNull();
  });

  it('should render the subtitle and the icon tile when set', () => {
    fixture.componentRef.setInput('subtitle', 'Account and privacy');
    fixture.componentRef.setInput('icon', LucideSettings.icon);
    fixture.componentRef.setInput('variant', 'info');
    fixture.detectChanges();
    expect(query('.ohmyui-card-nav__subtitle')?.textContent?.trim()).toBe(
      'Account and privacy',
    );
    expect(query('.ohmyui-card-icon')?.classList).toContain(
      'ohmyui-card-icon--info',
    );
  });

  it('should be a button that emits clicked in default mode', () => {
    fixture.detectChanges();
    const card = query('.ohmyui-card');
    expect(card?.getAttribute('role')).toBe('button');
    expect(card?.classList).toContain('ohmyui-card--hoverable');
    const spy = vi.spyOn(component.clicked, 'emit');
    card?.click();
    expect(spy).toHaveBeenCalledTimes(1);
  });

  it('should be a link in the link modes', () => {
    fixture.componentRef.setInput('mode', 'link-external');
    fixture.componentRef.setInput('href', 'https://example.com');
    fixture.componentRef.setInput('target', '_blank');
    fixture.detectChanges();
    const card = query('.ohmyui-card');
    expect(card?.tagName).toBe('A');
    expect(card?.getAttribute('role')).toBeNull();
    expect(card?.getAttribute('rel')).toBe('noopener noreferrer');
  });

  it('should not keep a native title attribute on the host', () => {
    fixture.nativeElement.setAttribute('title', 'Settings');
    fixture.detectChanges();
    expect(fixture.nativeElement.hasAttribute('title')).toBe(false);
  });
});
