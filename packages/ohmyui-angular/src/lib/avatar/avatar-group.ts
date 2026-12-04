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
 * @file avatar-group.ts
 * @description AvatarGroupComponent (`ohmyui-avatar-group`): a row of
 * overlapping avatars with a ring of the surface color, which shows up to
 * `max` avatars and a "+N" counter for the others.
 */

import {
  ChangeDetectionStrategy,
  Component,
  Input,
  inject,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  AvatarComponent,
  type AvatarShape,
  type AvatarSize,
  type AvatarVariant,
} from './avatar';
import { OhmyuiI18n, interpolate } from '../i18n/i18n';

/** An avatar of the group. */
export interface AvatarGroupItem {
  /** Full name, which gives the initials and the accessible name. */
  name?: string;
  /** Address of the picture. */
  src?: string;
  /** Text alternative of the picture, in place of the name. */
  alt?: string;
  /** Color of the initials and of the icon. */
  variant?: AvatarVariant;
}

/** An entry of the list: an avatar, or the counter of the hidden avatars. */
interface AvatarGroupEntry {
  avatar: AvatarGroupItem | null;
}

/**
 * Group of avatars, such as the members of a team or the people working on
 * a document. Screen readers read it as a list of avatars, with the number of
 * the hidden ones as its last item.
 */
@Component({
  selector: 'ohmyui-avatar-group',
  standalone: true,
  imports: [CommonModule, AvatarComponent],
  templateUrl: './avatar-group.html',
  styleUrl: './avatar-group.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AvatarGroupComponent {
  private readonly i18n = inject(OhmyuiI18n);

  /** Avatars of the group, in order. */
  @Input() avatars: AvatarGroupItem[] = [];
  /** Number of avatars shown; the others are counted in "+N". */
  @Input() max = 4;
  /** Size of the avatars and of the counter. */
  @Input() size: AvatarSize = 'md';
  /** Shape of the avatars and of the counter. */
  @Input() shape: AvatarShape = 'circle';
  /** Name of the list for screen readers, such as "Team members". */
  @Input() ariaLabel = '';

  /** Number of avatars that are not shown. */
  get hiddenCount(): number {
    return Math.max(0, this.avatars.length - Math.max(0, this.max));
  }

  /** Entries of the list: the avatars shown, then the counter if needed. */
  get entries(): AvatarGroupEntry[] {
    const shown = this.avatars
      .slice(0, Math.max(0, this.max))
      .map((avatar) => ({ avatar }));
    return this.hiddenCount > 0 ? [...shown, { avatar: null }] : shown;
  }

  /** Text that screen readers read for the counter. */
  get moreLabel(): string {
    return interpolate(this.i18n.messages().avatarGroup.more, {
      count: this.hiddenCount,
    });
  }

  /** CSS classes of the group. */
  get classes(): Record<string, boolean> {
    return {
      [`ohmyui-avatar-group--${this.size}`]: true,
      [`ohmyui-avatar-group--${this.shape}`]: true,
    };
  }
}
