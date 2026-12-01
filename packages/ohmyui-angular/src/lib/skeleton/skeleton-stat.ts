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
 * @file skeleton-stat.ts
 * @description SkeletonStatComponent (`ohmyui-skeleton-stat`): a loading
 * placeholder in the shape of a statistic card, with an icon tile, a large
 * value line and a label line.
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

/** Loading placeholder in the shape of a statistic card. */
@Component({
  selector: 'ohmyui-skeleton-stat',
  standalone: true,
  imports: [CardComponent, SkeletonComponent],
  templateUrl: './skeleton-stat.html',
  styleUrl: './skeleton-stat.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SkeletonStatComponent {
  private readonly i18n = inject(OhmyuiI18n);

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
