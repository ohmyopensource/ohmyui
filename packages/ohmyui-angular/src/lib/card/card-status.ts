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
 * @file card-status.ts
 * @description CardStatusComponent (`ohmyui-card-status`): a card for a state
 * or an outcome (success, warning, error, information or neutral), with an
 * accent bar, an icon tile, a title, a description and projected content.
 */

import {
  Component,
  Input,
  Output,
  EventEmitter,
  ChangeDetectionStrategy,
} from '@angular/core';
import {
  LucideCircleCheck,
  LucideCircleX,
  LucideIconData,
  LucideInfo,
  LucideTriangleExclamationPoint,
} from '@lucide/angular';
import { CardComponent } from './card';
import type { CardPadding, CardShadow } from './card';
import { CardIconComponent } from './card-icon';
import type { LucideIconClass } from '../icon/lucide-icon-class';

/** State shown by a status card. */
export type CardStatusVariant =
  'success' | 'warning' | 'error' | 'info' | 'neutral';

/**
 * Icons shown when no icon is set, one for each state, as classes (see
 * `LucideIconClass`).
 */
const DEFAULT_ICONS: Record<CardStatusVariant, LucideIconClass> = {
  success: LucideCircleCheck,
  warning: LucideTriangleExclamationPoint,
  error: LucideCircleX,
  info: LucideInfo,
  neutral: LucideInfo,
};

/** Card for a state or an outcome, with an accent bar and an icon tile. */
@Component({
  selector: 'ohmyui-card-status',
  standalone: true,
  imports: [CardComponent, CardIconComponent],
  templateUrl: './card-status.html',
  styleUrl: './card-status.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  // Remove the native title attribute that a static `title` leaves on the
  // host, so the browser shows no tooltip over the whole card.
  host: { '[attr.title]': 'null' },
})
export class CardStatusComponent {
  /** State: the colors of the card, of the accent bar and of the icon. */
  @Input() variant: CardStatusVariant = 'success';
  /** Lucide icon of the tile. When null, the icon of the state is used. */
  @Input() icon: LucideIconData | null = null;
  /** Title of the card. */
  @Input() title = '';
  /** Text below the title. */
  @Input() description = '';
  /** Inner padding. */
  @Input() padding: CardPadding = 'md';
  /** Elevation. */
  @Input() shadow: CardShadow = 'md';
  /** Whether the card has a border. */
  @Input() bordered = true;
  /** Whether the card fills the height of its container. */
  @Input() stretchHeight = false;
  /** Whether the card rises on hover even when it is not interactive. */
  @Input() hoverable = false;
  /** Whether the card acts as a button and emits `clicked`. */
  @Input() clickable = false;
  /**
   * Accessible label of a clickable card, in place of its text for screen
   * readers: it must contain the visible text.
   */
  @Input() ariaLabel = '';

  /** Emitted on click and on Enter or Space when the card is clickable. */
  @Output() clicked = new EventEmitter<MouseEvent>();

  /** Icon of the tile: the one set, or the icon of the state. */
  get tileIcon(): LucideIconData {
    return this.icon ?? DEFAULT_ICONS[this.variant].icon;
  }
}
