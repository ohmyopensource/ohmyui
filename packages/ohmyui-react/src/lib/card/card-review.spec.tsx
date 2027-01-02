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
 * @file card-review.spec.tsx
 * @description Unit tests of CardReview: the stars and the number of the
 * rating, its label in each language, the quoted text and the reviewer with
 * the hidden avatar and the verified mark.
 */

import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { OhmyuiI18nProvider } from '../i18n/i18n.js';
import { OhmyuiCardReview, type OhmyuiCardReviewProps } from './card-review.js';

/** Renders a card and returns a query inside its host element. */
function renderCard(
  props: Partial<OhmyuiCardReviewProps> = {},
  locale: 'en' | 'it' = 'en',
) {
  const { container } = render(
    <OhmyuiI18nProvider locale={locale}>
      <OhmyuiCardReview
        reviewer={{ name: 'Ada Lovelace', detail: 'Lead engineer' }}
        {...props}
      />
    </OhmyuiI18nProvider>,
  );
  const host = container.querySelector('ohmyui-card-review') as HTMLElement;
  return {
    host,
    query: (selector: string) => host.querySelector<HTMLElement>(selector),
  };
}

describe('CardReview', () => {
  afterEach(() => cleanup());

  it('should fill the stars for the rating', () => {
    const { host } = renderCard({ rating: 3.5 });
    const stars = Array.from(
      host.querySelectorAll('.ohmyui-card-review__star'),
      (star) => star.className.split('--')[1],
    );
    expect(stars).toEqual(['full', 'full', 'full', 'half', 'empty']);
  });

  it('should keep the rating between 0 and 5', () => {
    const { query } = renderCard({ rating: 7 });
    expect(query('.ohmyui-card-review__rating-number')?.textContent).toBe('5');
    expect(
      query('.ohmyui-card-review__rating')?.getAttribute('aria-label'),
    ).toBe('Rated 5 out of 5');
  });

  it('should label the rating as an image in the current language', () => {
    const rating = (locale: 'en' | 'it') =>
      renderCard({ rating: 4.5 }, locale).query('.ohmyui-card-review__rating');
    expect(rating('en')?.getAttribute('role')).toBe('img');
    expect(rating('en')?.getAttribute('aria-label')).toBe('Rated 4.5 out of 5');
    expect(rating('it')?.getAttribute('aria-label')).toBe(
      'Valutazione: 4.5 su 5',
    );
  });

  it('should hide the rating number when showRatingNumber is false', () => {
    const { query } = renderCard({ showRatingNumber: false });
    expect(query('.ohmyui-card-review__rating-number')).toBeNull();
  });

  it('should quote the text and show the reviewer', () => {
    const { query } = renderCard({ body: 'Great components.' });
    expect(query('.ohmyui-card-review__body > q')?.textContent).toBe(
      'Great components.',
    );
    expect(query('.ohmyui-card-review__name')?.textContent?.trim()).toBe(
      'Ada Lovelace',
    );
    expect(query('.ohmyui-card-review__detail')?.textContent).toBe(
      'Lead engineer',
    );
    expect(query('ohmyui-avatar')?.getAttribute('aria-hidden')).toBe('true');
    expect(query('.ohmyui-card-review__verified')).toBeNull();
  });

  it('should add a verified mark with a hidden text', () => {
    const { query } = renderCard({ verified: true });
    expect(
      query('.ohmyui-card-review__verified')?.getAttribute('aria-hidden'),
    ).toBe('true');
    expect(query('.ohmyui-card-review__sr-only')?.textContent).toBe('Verified');
    expect(query('.ohmyui-card-review__name')?.textContent).toBe(
      'Ada Lovelace Verified',
    );
  });
});
