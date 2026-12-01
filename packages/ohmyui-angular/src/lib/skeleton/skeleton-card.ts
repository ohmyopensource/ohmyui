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
 * @file skeleton-card.ts
 * @description SkeletonCardComponent (`ohmyui-skeleton-card`): a loading
 * placeholder in the shape of a simple card, with an icon tile, a title line
 * and two lines of text.
 */

import {
  Component,
  Input,
  ChangeDetectionStrategy,
  inject,
} from '@angular/core';
import { CardComponent } from '../card/card';
import type { CardPadding, CardShadow } from '../card/card';
import { SkeletonComponent } from './skeleton';
import { OhmyuiI18n } from '../i18n/i18n';

/** Loading placeholder in the shape of a simple card. */
@Component({
  selector: 'ohmyui-skeleton-card',
  standalone: true,
  imports: [CardComponent, SkeletonComponent],
  templateUrl: './skeleton-card.html',
  styleUrl: './skeleton-card.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SkeletonCardComponent {
  private readonly i18n = inject(OhmyuiI18n);

  /** Whether the placeholder has an icon tile above the lines. */
  @Input() withIcon = true;
  /** Inner padding. */
  @Input() padding: CardPadding = 'md';
  /** Elevation. */
  @Input() shadow: CardShadow = 'md';
  /** Whether the card has a border. */
  @Input() bordered = true;
  /** Loading message for screen readers, in place of the default one. */
  @Input() ariaLabel = '';

  /** Loading message for screen readers. */
  get label(): string {
    return this.ariaLabel || this.i18n.messages().skeleton.label;
  }
}
