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
 * @file skeleton-list-item.ts
 * @description SkeletonListItemComponent (`ohmyui-skeleton-list-item`): a
 * loading placeholder in the shape of a row of a list, with an avatar circle,
 * a title line and a shorter subtitle line.
 */

import {
  Component,
  Input,
  ChangeDetectionStrategy,
  inject,
} from '@angular/core';
import { SkeletonComponent } from './skeleton';
import { OhmyuiI18n } from '../i18n/i18n';

/** Size of the avatar circle of a list item placeholder. */
export type SkeletonListItemAvatarSize = 'sm' | 'md' | 'lg';

/** Loading placeholder in the shape of a row of a list with an avatar. */
@Component({
  selector: 'ohmyui-skeleton-list-item',
  standalone: true,
  imports: [SkeletonComponent],
  templateUrl: './skeleton-list-item.html',
  styleUrl: './skeleton-list-item.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SkeletonListItemComponent {
  private readonly i18n = inject(OhmyuiI18n);

  /** Size of the avatar circle. */
  @Input() avatarSize: SkeletonListItemAvatarSize = 'md';
  /** Loading message for screen readers, in place of the default one. */
  @Input() ariaLabel = '';

  /** Loading message for screen readers. */
  get label(): string {
    return this.ariaLabel || this.i18n.messages().skeleton.label;
  }
}
