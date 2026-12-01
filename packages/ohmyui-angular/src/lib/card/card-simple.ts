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
 * @file card-simple.ts
 * @description CardSimpleComponent (`ohmyui-card-simple`): a card with an
 * icon tile, a title, a body text and projected content, stacked vertically.
 */

import {
  Component,
  Input,
  Output,
  EventEmitter,
  ChangeDetectionStrategy,
} from '@angular/core';
import { LucideIconData } from '@lucide/angular';
import { CardComponent } from './card';
import type { CardMode, CardPadding, CardShadow, CardVariant } from './card';
import { CardIconComponent } from './card-icon';

/** Card with an icon tile, a title, a body text and projected content. */
@Component({
  selector: 'ohmyui-card-simple',
  standalone: true,
  imports: [CardComponent, CardIconComponent],
  templateUrl: './card-simple.html',
  styleUrl: './card-simple.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  // Remove the native title attribute that a static `title` leaves on the
  // host, so the browser shows no tooltip over the whole card.
  host: { '[attr.title]': 'null' },
})
export class CardSimpleComponent {
  /** Lucide icon shown in the tile above the title. */
  @Input() icon: LucideIconData | null = null;
  /** Title of the card. */
  @Input() title = '';
  /** Text below the title. */
  @Input() body = '';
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
  /** Whether the card rises on hover even when it is not interactive. */
  @Input() hoverable = false;
  /**
   * Whether the card acts as a button and emits `clicked`, when `mode` is
   * `default`.
   */
  @Input() clickable = false;
  /** Element rendered: a container, a router link or an external link. */
  @Input() mode: CardMode = 'default';
  /** Router path or URL of the link, when `mode` is a link. */
  @Input() href = '';
  /** Browsing context of an external link. */
  @Input() target: '_self' | '_blank' = '_self';
  /**
   * Accessible label of a clickable card or a link, in place of its text for
   * screen readers: it must contain the visible text.
   */
  @Input() ariaLabel = '';

  /** Emitted on click and on Enter or Space when the card is clickable. */
  @Output() clicked = new EventEmitter<MouseEvent>();
}
