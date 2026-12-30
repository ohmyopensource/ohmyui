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
 * @file empty-state.ts
 * @description EmptyStateComponent (`ohmyui-empty-state`): the message shown
 * in place of a list, a table or search results with nothing to show, with
 * an icon tile, a title, a description and actions, in eight colors, three
 * sizes and two appearances.
 */

import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { NgClass } from '@angular/common';
import {
  LucideDynamicIcon,
  LucideIconData,
  LucideInbox,
} from '@lucide/angular';
import { clampHeadingLevel } from '@ohmyopensource/ohmyui-core-js';

/** Color of the icon tile. */
export type EmptyStateVariant =
  | 'primary'
  | 'secondary'
  | 'tertiary'
  | 'success'
  | 'warning'
  | 'error'
  | 'info'
  | 'neutral';

/** Size of the tile and of the text. */
export type EmptyStateSize = 'sm' | 'md' | 'lg';

/** Look of the area: on the page (`plain`) or inside a dashed border. */
export type EmptyStateAppearance = 'plain' | 'dashed';

/**
 * Message shown in place of content that is not there: an empty list, a
 * table without rows, a search without results. It has an icon in a colored
 * tile, a title, a description, any projected content and the actions
 * projected with the `ohmyuiEmptyStateActions` attribute, centered in the
 * width of its container. The title is a heading of `headingLevel`.
 */
@Component({
  selector: 'ohmyui-empty-state',
  standalone: true,
  imports: [NgClass, LucideDynamicIcon],
  templateUrl: './empty-state.html',
  styleUrl: './empty-state.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[attr.title]': 'null' },
})
export class EmptyStateComponent {
  /** Icon in the tile, or `null` for no tile. */
  @Input() icon: LucideIconData | null = LucideInbox.icon;
  /** Title of the message. */
  @Input() title = '';
  /** Text under the title. */
  @Input() description = '';
  /** Color of the icon tile. */
  @Input() variant: EmptyStateVariant = 'primary';
  /** Size of the tile and of the text. */
  @Input() size: EmptyStateSize = 'md';
  /** Look of the area. */
  @Input() appearance: EmptyStateAppearance = 'plain';
  /** Level of the heading of the title, from 1 to 6. */
  @Input() headingLevel = 3;

  /** CSS classes of the area. */
  get classes(): Record<string, boolean> {
    return {
      [`ohmyui-empty-state--${this.variant}`]: true,
      [`ohmyui-empty-state--${this.size}`]: true,
      [`ohmyui-empty-state--${this.appearance}`]: true,
    };
  }

  /** Level of the heading, within 1 and 6. */
  get level(): number {
    return clampHeadingLevel(this.headingLevel);
  }
}
