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
 * @file card-review.ts
 * @description CardReviewComponent (`ohmyui-card-review`): a card for a review
 * or a testimonial, with a star rating, the quoted text and the reviewer with
 * avatar, name, detail and an optional verified mark.
 */

import {
  Component,
  Input,
  ChangeDetectionStrategy,
  inject,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  LucideBadgeCheck,
  LucideDynamicIcon,
  LucideIconData,
  LucideStar,
} from '@lucide/angular';
import { CardComponent } from './card';
import type { CardPadding, CardShadow } from './card';
import { AvatarComponent } from '../avatar/avatar';
import { OhmyuiI18n, interpolate } from '../i18n/i18n';

/** Author of a review. */
export interface CardReviewer {
  /** Name of the reviewer, also the source of the avatar initials. */
  name: string;
  /** Line below the name, such as a role, a company or a place. */
  detail?: string;
  /** URL of the avatar image. */
  avatarSrc?: string;
}

/** Fill of one star of the rating. */
export type CardReviewStar = 'full' | 'half' | 'empty';

/** Card for a review, with a star rating, the text and the reviewer. */
@Component({
  selector: 'ohmyui-card-review',
  standalone: true,
  imports: [CommonModule, CardComponent, AvatarComponent, LucideDynamicIcon],
  templateUrl: './card-review.html',
  styleUrl: './card-review.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CardReviewComponent {
  private readonly i18n = inject(OhmyuiI18n);
  /** Icon of a star of the rating. */
  readonly starIcon: LucideIconData = LucideStar.icon;
  /** Icon of the verified mark. */
  readonly verifiedIcon: LucideIconData = LucideBadgeCheck.icon;

  /** Rating from 0 to 5; a fraction shows a half star. */
  @Input() rating = 5;
  /** Text of the review, shown as a quotation. */
  @Input() body = '';
  /** Author of the review. */
  @Input({ required: true }) reviewer!: CardReviewer;
  /** Whether the reviewer has a verified mark. */
  @Input() verified = false;
  /** Whether the rating number is shown next to the stars. */
  @Input() showRatingNumber = true;
  /** Inner padding. */
  @Input() padding: CardPadding = 'md';
  /** Elevation. */
  @Input() shadow: CardShadow = 'md';
  /** Whether the card has a border. */
  @Input() bordered = true;
  /** Whether the card rises on hover. */
  @Input() hoverable = false;
  /** Whether the card fills the height of its container. */
  @Input() stretchHeight = false;

  /** Rating limited to the range from 0 to 5. */
  get clampedRating(): number {
    return Math.min(5, Math.max(0, this.rating));
  }

  /** Fill of the five stars for the rating. */
  get stars(): CardReviewStar[] {
    const rating = this.clampedRating;
    return Array.from({ length: 5 }, (_, index) => {
      if (index + 1 <= Math.floor(rating)) return 'full';
      if (index < rating) return 'half';
      return 'empty';
    });
  }

  /** Accessible label of the rating, in the current language. */
  get ratingLabel(): string {
    return interpolate(this.i18n.messages().cardReview.rating, {
      rating: String(this.clampedRating),
    });
  }

  /** Text of the verified mark for screen readers. */
  get verifiedLabel(): string {
    return this.i18n.messages().cardReview.verified;
  }
}
