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
 * @file card-minimal.spec.ts
 * @description Unit tests of CardMinimalComponent: the optional icon, title and
 * subtitle, the inputs passed to the card, the click event and the host
 * without a native tooltip.
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { LucideMail } from '@lucide/angular';
import { CardMinimalComponent } from './card-minimal';

describe('CardMinimalComponent', () => {
  let component: CardMinimalComponent;
  let fixture: ComponentFixture<CardMinimalComponent>;

  function query(selector: string): HTMLElement | null {
    return fixture.nativeElement.querySelector(selector);
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CardMinimalComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(CardMinimalComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render the title, the subtitle and the icon tile when set', () => {
    fixture.componentRef.setInput('icon', LucideMail.icon);
    fixture.componentRef.setInput('title', 'Messages');
    fixture.componentRef.setInput('subtitle', '3 unread');
    fixture.componentRef.setInput('variant', 'tertiary');
    fixture.detectChanges();
    expect(query('.ohmyui-card-minimal__title')?.textContent?.trim()).toBe(
      'Messages',
    );
    expect(query('.ohmyui-card-minimal__subtitle')?.textContent?.trim()).toBe(
      '3 unread',
    );
    expect(query('.ohmyui-card-icon')?.classList).toContain(
      'ohmyui-card-icon--tertiary',
    );
  });

  it('should leave out the icon, the title and the subtitle when empty', () => {
    fixture.detectChanges();
    expect(query('.ohmyui-card-icon')).toBeNull();
    expect(query('.ohmyui-card-minimal__title')).toBeNull();
    expect(query('.ohmyui-card-minimal__subtitle')).toBeNull();
  });

  it('should pass its inputs to the card', () => {
    fixture.componentRef.setInput('variant', 'warning');
    fixture.componentRef.setInput('padding', 'sm');
    fixture.componentRef.setInput('shadow', 'none');
    fixture.componentRef.setInput('bordered', false);
    fixture.detectChanges();
    const card = query('.ohmyui-card');
    expect(card?.classList).toContain('ohmyui-card--warning');
    expect(card?.classList).toContain('ohmyui-card--pad-sm');
    expect(card?.classList).toContain('ohmyui-card--shadow-none');
    expect(card?.classList).not.toContain('ohmyui-card--bordered');
  });

  it('should emit clicked when the clickable card is clicked', () => {
    fixture.componentRef.setInput('clickable', true);
    fixture.detectChanges();
    const spy = vi.spyOn(component.clicked, 'emit');
    query('.ohmyui-card')?.click();
    expect(spy).toHaveBeenCalledTimes(1);
  });

  it('should not keep a native title attribute on the host', () => {
    fixture.nativeElement.setAttribute('title', 'Messages');
    fixture.detectChanges();
    expect(fixture.nativeElement.hasAttribute('title')).toBe(false);
  });
});
