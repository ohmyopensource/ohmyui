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
 * @file card-review.tsx
 * @description CardReview (`ohmyui-card-review`): a card for a review or a
 * testimonial, with a star rating, the quoted text and the reviewer with
 * avatar, name, detail and an optional verified mark. It renders the same
 * HTML as CardReviewComponent of the Angular library.
 */

'use client';

import { createElement } from 'react';
import { BadgeCheck, Star } from 'lucide-react';
import {
  clampReviewRating,
  interpolate,
  reviewStars,
} from '@ohmyopensource/ohmyui-core-js';
import { OhmyuiAvatar } from '../avatar/avatar.js';
import { useOhmyuiI18n } from '../i18n/i18n.js';
import { OhmyuiCard, type OhmyuiCardProps } from './card.js';

/** Author of a review. */
export interface OhmyuiCardReviewer {
  /** Name of the reviewer, also the source of the avatar initials. */
  name: string;
  /** Line below the name, such as a role, a company or a place. */
  detail?: string;
  /** URL of the avatar image. */
  avatarSrc?: string;
}

/** Props of CardReview: the ones of Card for its look, and the review. */
export interface OhmyuiCardReviewProps extends Pick<
  OhmyuiCardProps,
  'padding' | 'shadow' | 'bordered' | 'hoverable' | 'stretchHeight' | 'ref'
> {
  /** Rating from 0 to 5; a fraction shows a half star. */
  rating?: number;
  /** Text of the review, shown as a quotation. */
  body?: string;
  /** Author of the review. */
  reviewer: OhmyuiCardReviewer;
  /** Whether the reviewer has a verified mark. */
  verified?: boolean;
  /** Whether the rating number is shown next to the stars. */
  showRatingNumber?: boolean;
}

/** Card for a review, with a star rating, the text and the reviewer. */
export function OhmyuiCardReview({
  rating = 5,
  body = '',
  reviewer,
  verified = false,
  showRatingNumber = true,
  ...card
}: OhmyuiCardReviewProps) {
  const texts = useOhmyuiI18n().messages.cardReview;
  const shownRating = clampReviewRating(rating);

  return createElement(
    'ohmyui-card-review',
    null,
    <OhmyuiCard {...card}>
      <div className="ohmyui-card-review">
        <div
          className="ohmyui-card-review__rating"
          role="img"
          aria-label={interpolate(texts.rating, {
            rating: String(shownRating),
          })}
        >
          {reviewStars(rating).map((star, index) => (
            <span
              key={index}
              className={`ohmyui-card-review__star ohmyui-card-review__star--${star}`}
            >
              <Star />
            </span>
          ))}
          {showRatingNumber && (
            <span className="ohmyui-card-review__rating-number">
              {shownRating}
            </span>
          )}
        </div>
        <p className="ohmyui-card-review__body">
          <q>{body}</q>
        </p>
        <div className="ohmyui-card-review__reviewer">
          <OhmyuiAvatar
            name={reviewer.name}
            src={reviewer.avatarSrc}
            size="sm"
            ariaHidden
          />
          <div className="ohmyui-card-review__reviewer-info">
            <span className="ohmyui-card-review__name">
              {reviewer.name}{' '}
              {verified && (
                <>
                  <BadgeCheck
                    className="ohmyui-card-review__verified"
                    aria-hidden="true"
                  />
                  <span className="ohmyui-card-review__sr-only">
                    {texts.verified}
                  </span>
                </>
              )}
            </span>
            {reviewer.detail ? (
              <span className="ohmyui-card-review__detail">
                {reviewer.detail}
              </span>
            ) : null}
          </div>
        </div>
      </div>
    </OhmyuiCard>,
  );
}
