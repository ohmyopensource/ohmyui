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
 * @file card-team.ts
 * @description CardTeamComponent (`ohmyui-card-team`): a card for a member of
 * a team, with avatar, name and role, an optional description and projected
 * content.
 */

import { Component, Input, ChangeDetectionStrategy } from '@angular/core';
import { CardComponent } from './card';
import type { CardPadding, CardShadow } from './card';
import { AvatarComponent } from '../avatar/avatar';

/** Member of a team shown by a team card. */
export interface CardTeamMember {
  /** Name of the member, also the source of the avatar initials. */
  name: string;
  /** Role of the member in the team. */
  role: string;
  /** URL of the avatar image. */
  avatarSrc?: string;
}

/** Card for a member of a team, with avatar, name, role and description. */
@Component({
  selector: 'ohmyui-card-team',
  standalone: true,
  imports: [CardComponent, AvatarComponent],
  templateUrl: './card-team.html',
  styleUrl: './card-team.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CardTeamComponent {
  /** Member shown by the card. */
  @Input({ required: true }) member!: CardTeamMember;
  /** Text below the name and the role. */
  @Input() description = '';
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
}
