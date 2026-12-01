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
 * @file card-stat.ts
 * @description CardStatComponent (`ohmyui-card-stat`): a card for a single
 * figure, with an optional icon tile, a prefix and a suffix, a label and a
 * trend.
 */

import {
  Component,
  Input,
  ChangeDetectionStrategy,
  inject,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  LucideArrowDown,
  LucideArrowRight,
  LucideArrowUp,
  LucideDynamicIcon,
  LucideIconData,
} from '@lucide/angular';
import { CardComponent } from './card';
import type { CardPadding, CardShadow, CardVariant } from './card';
import { CardIconComponent } from './card-icon';
import { OhmyuiI18n } from '../i18n/i18n';

/** Change of a figure: its direction and the text that describes it. */
export interface CardStatTrend {
  /** Direction of the change. */
  direction: 'up' | 'down' | 'neutral';
  /** Text of the change, for example `+12%`. */
  value: string;
}

/** Card for a single figure with a label and an optional trend. */
@Component({
  selector: 'ohmyui-card-stat',
  standalone: true,
  imports: [CommonModule, CardComponent, CardIconComponent, LucideDynamicIcon],
  templateUrl: './card-stat.html',
  styleUrl: './card-stat.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CardStatComponent {
  private readonly i18n = inject(OhmyuiI18n);
  /** Icons of the trend directions. */
  readonly trendIcons: Record<CardStatTrend['direction'], LucideIconData> = {
    up: LucideArrowUp.icon,
    down: LucideArrowDown.icon,
    neutral: LucideArrowRight.icon,
  };

  /** Figure shown in large type. */
  @Input() value = '0';
  /** Text that describes the figure. */
  @Input() label = '';
  /** Text before the figure, such as a currency symbol. */
  @Input() prefix = '';
  /** Text after the figure, such as a unit or a percent sign. */
  @Input() suffix = '';
  /** Lucide icon shown in the tile above the figure. */
  @Input() icon: LucideIconData | null = null;
  /** Change of the figure, shown below the label. */
  @Input() trend: CardStatTrend | null = null;
  /** Color variant of the card and of the icon tile. */
  @Input() variant: CardVariant = 'default';
  /** Inner padding. */
  @Input() padding: CardPadding = 'md';
  /** Elevation. */
  @Input() shadow: CardShadow = 'md';
  /** Whether the card has a border. */
  @Input() bordered = true;
  /** Whether the card has a bar in the accent color on its leading edge. */
  @Input() accentBar = false;
  /** Whether the card fills the height of its container. */
  @Input() stretchHeight = false;

  /** Direction of the trend for screen readers, in the current language. */
  get trendLabel(): string {
    const messages = this.i18n.messages().cardStat;
    switch (this.trend?.direction) {
      case 'up':
        return messages.trendUp;
      case 'down':
        return messages.trendDown;
      default:
        return messages.trendNeutral;
    }
  }
}
