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
 * @file card-icon.ts
 * @description CardIconComponent (`ohmyui-card-icon`): the tile with a
 * decorative icon in the colors of a variant, shared by the card variants.
 * Not part of the public API.
 */

import { Component, Input, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LucideDynamicIcon, LucideIconData } from '@lucide/angular';
import type { CardVariant } from './card';

/** Tile with a decorative icon in the colors of a card variant. */
@Component({
  selector: 'ohmyui-card-icon',
  standalone: true,
  imports: [CommonModule, LucideDynamicIcon],
  template: `
    <span [ngClass]="classes" aria-hidden="true">
      @if (icon) {
        <svg [lucideIcon]="icon"></svg>
      }
    </span>
  `,
  styleUrl: './card-icon.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CardIconComponent {
  /** Lucide icon shown in the tile. */
  @Input() icon: LucideIconData | null = null;
  /** Variant of the card: `default` uses the primary colors. */
  @Input() variant: CardVariant = 'default';

  /** CSS classes of the tile. */
  get classes(): string {
    const tone = this.variant === 'default' ? 'primary' : this.variant;
    return `ohmyui-card-icon ohmyui-card-icon--${tone}`;
  }
}
