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
 * @file skeleton-if.spec.ts
 * @description Unit tests of SkeletonIfDirective: the given skeleton or the
 * default one while loading, the content once loaded, and the switch back.
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SkeletonIfDirective } from './skeleton-if';
import { SkeletonComponent } from './skeleton';

@Component({
  standalone: true,
  imports: [SkeletonIfDirective, SkeletonComponent],
  template: `
    @if (withTemplate()) {
      <p id="content" *ohmyuiSkeleton="loading(); skeleton: custom">Ready</p>
    } @else {
      <p id="content" *ohmyuiSkeleton="loading()">Ready</p>
    }
    <ng-template #custom>
      <ohmyui-skeleton id="custom" variant="rect" />
    </ng-template>
  `,
})
class HostComponent {
  readonly loading = signal(true);
  readonly withTemplate = signal(true);
}

describe('SkeletonIfDirective', () => {
  let fixture: ComponentFixture<HostComponent>;

  function query(selector: string): HTMLElement | null {
    return fixture.nativeElement.querySelector(selector);
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HostComponent],
    }).compileComponents();
    fixture = TestBed.createComponent(HostComponent);
  });

  it('should show the given skeleton while loading', () => {
    fixture.detectChanges();
    expect(query('#custom')).not.toBeNull();
    expect(query('#content')).toBeNull();
  });

  it('should show the content once loaded and the skeleton again', () => {
    fixture.detectChanges();
    fixture.componentInstance.loading.set(false);
    fixture.detectChanges();
    expect(query('#content')?.textContent).toBe('Ready');
    expect(query('#custom')).toBeNull();
    fixture.componentInstance.loading.set(true);
    fixture.detectChanges();
    expect(query('#custom')).not.toBeNull();
    expect(query('#content')).toBeNull();
  });

  it('should show three lines of text without a skeleton template', () => {
    fixture.componentInstance.withTemplate.set(false);
    fixture.detectChanges();
    expect(query('ohmyui-skeleton')).not.toBeNull();
    expect(
      fixture.nativeElement.querySelectorAll('.ohmyui-skeleton__item').length,
    ).toBe(3);
    expect(query('#content')).toBeNull();
  });
});
