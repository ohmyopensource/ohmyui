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
 * @file skeleton-card.spec.ts
 * @description Unit tests of SkeletonCardComponent: the status with its
 * message, the hidden placeholders, the optional icon tile and the inputs
 * passed to the card.
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SkeletonCardComponent } from './skeleton-card';

describe('SkeletonCardComponent', () => {
  let fixture: ComponentFixture<SkeletonCardComponent>;

  function query(selector: string): HTMLElement | null {
    return fixture.nativeElement.querySelector(selector);
  }

  function skeletons(): HTMLElement[] {
    return Array.from(
      fixture.nativeElement.querySelectorAll('ohmyui-skeleton'),
    );
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SkeletonCardComponent],
    }).compileComponents();
    fixture = TestBed.createComponent(SkeletonCardComponent);
  });

  it('should be one status with the loading message', () => {
    fixture.detectChanges();
    const status = query('.ohmyui-skeleton-card');
    expect(status?.getAttribute('role')).toBe('status');
    expect(query('.ohmyui-skeleton-card__label')?.textContent).toBe(
      'Loading content',
    );
    fixture.componentRef.setInput('ariaLabel', 'Loading the courses');
    fixture.detectChanges();
    expect(query('.ohmyui-skeleton-card__label')?.textContent).toBe(
      'Loading the courses',
    );
  });

  it('should hide the placeholders from screen readers', () => {
    fixture.detectChanges();
    expect(skeletons().length).toBe(3);
    for (const skeleton of skeletons()) {
      expect(skeleton.getAttribute('aria-hidden')).toBe('true');
    }
  });

  it('should leave out the icon tile when withIcon is false', () => {
    fixture.componentRef.setInput('withIcon', false);
    fixture.detectChanges();
    expect(skeletons().length).toBe(2);
    expect(query('.ohmyui-skeleton--rect')).toBeNull();
  });

  it('should pass its inputs to the card', () => {
    fixture.componentRef.setInput('padding', 'lg');
    fixture.componentRef.setInput('shadow', 'sm');
    fixture.detectChanges();
    const card = query('.ohmyui-card');
    expect(card?.classList).toContain('ohmyui-card--pad-lg');
    expect(card?.classList).toContain('ohmyui-card--shadow-sm');
  });
});
