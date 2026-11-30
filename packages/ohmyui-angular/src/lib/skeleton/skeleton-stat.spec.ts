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
 * @file skeleton-stat.spec.ts
 * @description Unit tests of SkeletonStatComponent: the status with its
 * message, the hidden placeholders and the inputs passed to the card.
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SkeletonStatComponent } from './skeleton-stat';

describe('SkeletonStatComponent', () => {
  let fixture: ComponentFixture<SkeletonStatComponent>;

  function query(selector: string): HTMLElement | null {
    return fixture.nativeElement.querySelector(selector);
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SkeletonStatComponent],
    }).compileComponents();
    fixture = TestBed.createComponent(SkeletonStatComponent);
  });

  it('should be one status with hidden placeholders', () => {
    fixture.detectChanges();
    expect(query('.ohmyui-skeleton-stat')?.getAttribute('role')).toBe('status');
    expect(query('.ohmyui-skeleton-stat__label')?.textContent).toBe(
      'Loading content',
    );
    const skeletons = fixture.nativeElement.querySelectorAll('ohmyui-skeleton');
    expect(skeletons.length).toBe(3);
    for (const skeleton of skeletons) {
      expect(skeleton.getAttribute('aria-hidden')).toBe('true');
    }
  });

  it('should pass its inputs to the card', () => {
    fixture.componentRef.setInput('shadow', 'none');
    fixture.componentRef.setInput('bordered', false);
    fixture.detectChanges();
    const card = query('.ohmyui-card');
    expect(card?.classList).toContain('ohmyui-card--shadow-none');
    expect(card?.classList).not.toContain('ohmyui-card--bordered');
  });
});
