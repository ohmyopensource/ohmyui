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
 * @file card-team.tsx
 * @description CardTeam (`ohmyui-card-team`): a card for a member of a team,
 * with avatar, name and role, an optional description and more content. It
 * renders the same HTML as CardTeamComponent of the Angular library.
 */

import { createElement } from 'react';
import { OhmyuiAvatar } from '../avatar/avatar.js';
import { OhmyuiCard, type OhmyuiCardProps } from './card.js';

/** Member of a team shown by a team card. */
export interface OhmyuiCardTeamMember {
  /** Name of the member, also the source of the avatar initials. */
  name: string;
  /** Role of the member in the team. */
  role: string;
  /** URL of the avatar image. */
  avatarSrc?: string;
}

/** Props of CardTeam: the ones of Card for its look, and the member. */
export interface OhmyuiCardTeamProps extends Pick<
  OhmyuiCardProps,
  | 'padding'
  | 'shadow'
  | 'bordered'
  | 'hoverable'
  | 'stretchHeight'
  | 'children'
  | 'ref'
> {
  /** Member shown by the card. */
  member: OhmyuiCardTeamMember;
  /** Text below the name and the role. */
  description?: string;
}

/** Card for a member of a team, with avatar, name, role and description. */
export function OhmyuiCardTeam({
  member,
  description = '',
  children,
  ...card
}: OhmyuiCardTeamProps) {
  return createElement(
    'ohmyui-card-team',
    null,
    <OhmyuiCard {...card}>
      <div className="ohmyui-card-team">
        <div className="ohmyui-card-team__header">
          <OhmyuiAvatar
            name={member.name}
            src={member.avatarSrc}
            size="md"
            ariaHidden
          />
          <div className="ohmyui-card-team__header-info">
            <span className="ohmyui-card-team__name">{member.name}</span>
            <span className="ohmyui-card-team__role">{member.role}</span>
          </div>
        </div>
        {description ? (
          <p className="ohmyui-card-team__description">{description}</p>
        ) : null}
        {children}
      </div>
    </OhmyuiCard>,
  );
}
