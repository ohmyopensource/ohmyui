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
 * @file card-nav.ts
 * @description CardNavComponent (`ohmyui-card-nav`): a navigation card with an
 * icon tile, a title, a subtitle and an arrow that moves on hover. It is
 * always interactive: a button, a router link or an external link.
 */

import {
  Component,
  Input,
  Output,
  EventEmitter,
  ChangeDetectionStrategy,
} from '@angular/core';
import {
  LucideArrowRight,
  LucideDynamicIcon,
  LucideIconData,
} from '@lucide/angular';
import { CardComponent } from './card';
import type { CardMode, CardPadding, CardShadow, CardVariant } from './card';
import { CardIconComponent } from './card-icon';

/** Navigation card with an icon tile, a title, a subtitle and an arrow. */
@Component({
  selector: 'ohmyui-card-nav',
  standalone: true,
  imports: [CardComponent, CardIconComponent, LucideDynamicIcon],
  templateUrl: './card-nav.html',
  styleUrl: './card-nav.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  // Remove the native title attribute that a static `title` leaves on the
  // host, so the browser shows no tooltip over the whole card.
  host: { '[attr.title]': 'null' },
})
export class CardNavComponent {
  /** Icon of the arrow on the trailing edge. */
  readonly arrowIcon: LucideIconData = LucideArrowRight.icon;

  /** Title of the card. */
  @Input() title = '';
  /** Text below the title. */
  @Input() subtitle = '';
  /** Lucide icon shown in the tile before the text. */
  @Input() icon: LucideIconData | null = null;
  /** Color variant of the card and of the icon tile. */
  @Input() variant: CardVariant = 'default';
  /** Inner padding. */
  @Input() padding: CardPadding = 'md';
  /** Elevation. */
  @Input() shadow: CardShadow = 'md';
  /** Whether the card has a border. */
  @Input() bordered = true;
  /** Whether the card fills the height of its container. */
  @Input() stretchHeight = false;
  /**
   * Element rendered: a button that emits `clicked`, a router link or an
   * external link.
   */
  @Input() mode: CardMode = 'default';
  /** Router path or URL of the link, when `mode` is a link. */
  @Input() href = '';
  /** Browsing context of an external link. */
  @Input() target: '_self' | '_blank' = '_self';
  /**
   * Accessible label, in place of the title and the subtitle: it must contain
   * them. When empty, the title and the subtitle are used.
   */
  @Input() ariaLabel = '';

  /** Emitted on click and on Enter or Space when `mode` is `default`. */
  @Output() clicked = new EventEmitter<MouseEvent>();
}
