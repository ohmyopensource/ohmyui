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
 * @file card-simple.spec.ts
 * @description Unit tests of CardSimpleComponent: the optional icon, title and
 * body, the inputs passed to the card, the click event and the host without
 * a native tooltip.
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { LucideBell } from '@lucide/angular';
import { CardSimpleComponent } from './card-simple';

describe('CardSimpleComponent', () => {
  let component: CardSimpleComponent;
  let fixture: ComponentFixture<CardSimpleComponent>;

  function query(selector: string): HTMLElement | null {
    return fixture.nativeElement.querySelector(selector);
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CardSimpleComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(CardSimpleComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render the title, the body and the icon tile when set', () => {
    fixture.componentRef.setInput('icon', LucideBell.icon);
    fixture.componentRef.setInput('title', 'Notifications');
    fixture.componentRef.setInput('body', 'Choose the updates.');
    fixture.componentRef.setInput('variant', 'success');
    fixture.detectChanges();
    expect(query('.ohmyui-card-simple__title')?.textContent?.trim()).toBe(
      'Notifications',
    );
    expect(query('.ohmyui-card-simple__body')?.textContent?.trim()).toBe(
      'Choose the updates.',
    );
    expect(query('.ohmyui-card-icon')?.classList).toContain(
      'ohmyui-card-icon--success',
    );
    expect(query('.ohmyui-card-icon')?.getAttribute('aria-hidden')).toBe(
      'true',
    );
  });

  it('should leave out the icon, the title and the body when empty', () => {
    fixture.detectChanges();
    expect(query('.ohmyui-card-icon')).toBeNull();
    expect(query('.ohmyui-card-simple__title')).toBeNull();
    expect(query('.ohmyui-card-simple__body')).toBeNull();
  });

  it('should use the primary tile for the default variant', () => {
    fixture.componentRef.setInput('icon', LucideBell.icon);
    fixture.detectChanges();
    expect(query('.ohmyui-card-icon')?.classList).toContain(
      'ohmyui-card-icon--primary',
    );
  });

  it('should pass its inputs to the card', () => {
    fixture.componentRef.setInput('variant', 'info');
    fixture.componentRef.setInput('padding', 'lg');
    fixture.componentRef.setInput('accentBar', true);
    fixture.componentRef.setInput('mode', 'link-external');
    fixture.componentRef.setInput('href', 'https://example.com');
    fixture.componentRef.setInput('target', '_blank');
    fixture.detectChanges();
    const card = query('.ohmyui-card');
    expect(card?.tagName).toBe('A');
    expect(card?.classList).toContain('ohmyui-card--info');
    expect(card?.classList).toContain('ohmyui-card--pad-lg');
    expect(card?.classList).toContain('ohmyui-card--accent-bar');
    expect(card?.getAttribute('rel')).toBe('noopener noreferrer');
  });

  it('should emit clicked when the clickable card is clicked', () => {
    fixture.componentRef.setInput('clickable', true);
    fixture.detectChanges();
    const spy = vi.spyOn(component.clicked, 'emit');
    query('.ohmyui-card')?.click();
    expect(spy).toHaveBeenCalledTimes(1);
  });

  it('should not keep a native title attribute on the host', () => {
    fixture.nativeElement.setAttribute('title', 'Notifications');
    fixture.componentRef.setInput('title', 'Notifications');
    fixture.detectChanges();
    expect(fixture.nativeElement.hasAttribute('title')).toBe(false);
  });
});
