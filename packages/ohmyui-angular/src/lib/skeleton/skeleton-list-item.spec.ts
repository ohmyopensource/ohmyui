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
 * @file skeleton-list-item.spec.ts
 * @description Unit tests of SkeletonListItemComponent: the status with its
 * message, the hidden placeholders and the size of the avatar circle.
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SkeletonListItemComponent } from './skeleton-list-item';

describe('SkeletonListItemComponent', () => {
  let fixture: ComponentFixture<SkeletonListItemComponent>;

  function query(selector: string): HTMLElement | null {
    return fixture.nativeElement.querySelector(selector);
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SkeletonListItemComponent],
    }).compileComponents();
    fixture = TestBed.createComponent(SkeletonListItemComponent);
  });

  it('should be one status with hidden placeholders', () => {
    fixture.detectChanges();
    expect(query('.ohmyui-skeleton-list-item')?.getAttribute('role')).toBe(
      'status',
    );
    expect(query('.ohmyui-skeleton-list-item__label')?.textContent).toBe(
      'Loading content',
    );
    const skeletons = fixture.nativeElement.querySelectorAll('ohmyui-skeleton');
    expect(skeletons.length).toBe(3);
    for (const skeleton of skeletons) {
      expect(skeleton.getAttribute('aria-hidden')).toBe('true');
    }
  });

  it('should size the avatar circle', () => {
    fixture.componentRef.setInput('avatarSize', 'lg');
    fixture.detectChanges();
    const circle = query('.ohmyui-skeleton--circle');
    expect(circle?.classList).toContain('ohmyui-skeleton--lg');
  });
});
