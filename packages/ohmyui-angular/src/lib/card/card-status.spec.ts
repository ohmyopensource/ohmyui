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
 * @file card-status.spec.ts
 * @description Unit tests of CardStatusComponent: the accent bar and colors of
 * the state, the default and custom icons, the optional title and
 * description, the click event and the host without a native tooltip.
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import {
  LucideBell,
  LucideCircleCheck,
  LucideCircleX,
  LucideInfo,
  LucideTriangleExclamationPoint,
} from '@lucide/angular';
import { CardStatusComponent } from './card-status';

describe('CardStatusComponent', () => {
  let component: CardStatusComponent;
  let fixture: ComponentFixture<CardStatusComponent>;

  function query(selector: string): HTMLElement | null {
    return fixture.nativeElement.querySelector(selector);
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CardStatusComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(CardStatusComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should show the accent bar and the colors of the state', () => {
    fixture.componentRef.setInput('variant', 'error');
    fixture.detectChanges();
    const card = query('.ohmyui-card');
    expect(card?.classList).toContain('ohmyui-card--error');
    expect(card?.classList).toContain('ohmyui-card--accent-bar');
    expect(query('.ohmyui-card-icon')?.classList).toContain(
      'ohmyui-card-icon--error',
    );
  });

  it('should use the icon of the state when no icon is set', () => {
    const icons = {
      success: LucideCircleCheck.icon,
      warning: LucideTriangleExclamationPoint.icon,
      error: LucideCircleX.icon,
      info: LucideInfo.icon,
      neutral: LucideInfo.icon,
    } as const;
    for (const [variant, icon] of Object.entries(icons)) {
      fixture.componentRef.setInput('variant', variant);
      expect(component.tileIcon).toBe(icon);
    }
  });

  it('should use the icon that is set', () => {
    fixture.componentRef.setInput('icon', LucideBell.icon);
    expect(component.tileIcon).toBe(LucideBell.icon);
  });

  it('should render the title and the description only when set', () => {
    fixture.detectChanges();
    expect(query('.ohmyui-card-status__title')).toBeNull();
    expect(query('.ohmyui-card-status__description')).toBeNull();
    fixture.componentRef.setInput('title', 'Payment received');
    fixture.componentRef.setInput('description', 'The invoice is paid.');
    fixture.detectChanges();
    expect(query('.ohmyui-card-status__title')?.textContent?.trim()).toBe(
      'Payment received',
    );
    expect(query('.ohmyui-card-status__description')?.textContent?.trim()).toBe(
      'The invoice is paid.',
    );
  });

  it('should emit clicked when the clickable card is clicked', () => {
    fixture.componentRef.setInput('clickable', true);
    fixture.detectChanges();
    const spy = vi.spyOn(component.clicked, 'emit');
    query('.ohmyui-card')?.click();
    expect(spy).toHaveBeenCalledTimes(1);
  });

  it('should not keep a native title attribute on the host', () => {
    fixture.nativeElement.setAttribute('title', 'Payment received');
    fixture.detectChanges();
    expect(fixture.nativeElement.hasAttribute('title')).toBe(false);
  });
});
