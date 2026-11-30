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
 * @file card-review.spec.ts
 * @description Unit tests of CardReviewComponent: the stars for full, half and
 * out-of-range ratings, the rating label in each language, the quoted text
 * and the reviewer with the verified mark.
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CardReviewComponent } from './card-review';
import { OhmyuiI18n } from '../i18n/i18n';

describe('CardReviewComponent', () => {
  let component: CardReviewComponent;
  let fixture: ComponentFixture<CardReviewComponent>;

  function query(selector: string): HTMLElement | null {
    return fixture.nativeElement.querySelector(selector);
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CardReviewComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(CardReviewComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('reviewer', {
      name: 'Ada Lovelace',
      detail: 'Lead engineer',
    });
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should fill the stars for the rating', () => {
    fixture.componentRef.setInput('rating', 3.5);
    expect(component.stars).toEqual(['full', 'full', 'full', 'half', 'empty']);
    fixture.componentRef.setInput('rating', 0);
    expect(component.stars).toEqual([
      'empty',
      'empty',
      'empty',
      'empty',
      'empty',
    ]);
  });

  it('should keep the rating between 0 and 5', () => {
    fixture.componentRef.setInput('rating', 7);
    expect(component.clampedRating).toBe(5);
    expect(component.stars.every((star) => star === 'full')).toBe(true);
    fixture.componentRef.setInput('rating', -1);
    expect(component.clampedRating).toBe(0);
  });

  it('should label the rating as an image in the current language', () => {
    fixture.componentRef.setInput('rating', 4.5);
    fixture.detectChanges();
    const rating = query('.ohmyui-card-review__rating');
    expect(rating?.getAttribute('role')).toBe('img');
    expect(rating?.getAttribute('aria-label')).toBe('Rated 4.5 out of 5');
    TestBed.inject(OhmyuiI18n).setLocale('it');
    fixture.detectChanges();
    expect(rating?.getAttribute('aria-label')).toBe('Valutazione: 4.5 su 5');
  });

  it('should hide the rating number when showRatingNumber is false', () => {
    fixture.detectChanges();
    expect(query('.ohmyui-card-review__rating-number')).not.toBeNull();
    fixture.componentRef.setInput('showRatingNumber', false);
    fixture.detectChanges();
    expect(query('.ohmyui-card-review__rating-number')).toBeNull();
  });

  it('should quote the text and show the reviewer', () => {
    fixture.componentRef.setInput('body', 'Great components.');
    fixture.detectChanges();
    expect(query('.ohmyui-card-review__body q')?.textContent).toBe(
      'Great components.',
    );
    expect(query('.ohmyui-card-review__name')?.textContent?.trim()).toBe(
      'Ada Lovelace',
    );
    expect(query('.ohmyui-card-review__detail')?.textContent?.trim()).toBe(
      'Lead engineer',
    );
    expect(query('ohmyui-avatar')?.getAttribute('aria-hidden')).toBe('true');
  });

  it('should add a verified mark with a hidden text', () => {
    fixture.componentRef.setInput('verified', true);
    fixture.detectChanges();
    expect(query('.ohmyui-card-review__verified')).not.toBeNull();
    expect(query('.ohmyui-card-review__sr-only')?.textContent?.trim()).toBe(
      'Verified',
    );
  });
});
