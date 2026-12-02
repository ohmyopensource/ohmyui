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
 * @file kbd.ts
 * @description KbdComponent (`ohmyui-kbd`): a keyboard key, or a combination
 * of keys joined by a separator, drawn as key caps in eight colors and four
 * sizes.
 */

import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

/** Color of the key caps. */
export type KbdVariant =
  | 'primary'
  | 'secondary'
  | 'tertiary'
  | 'success'
  | 'warning'
  | 'error'
  | 'info'
  | 'neutral';

/** Size of the key caps: 16, 20, 24 or 28 pixels high. */
export type KbdSize = 'xs' | 'sm' | 'md' | 'lg';

/**
 * Keyboard input, in `kbd` elements as HTML defines them: one key from the
 * content, or a combination of keys from `keys`.
 */
@Component({
  selector: 'ohmyui-kbd',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './kbd.html',
  styleUrl: './kbd.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class KbdComponent {
  /**
   * Keys of a combination, such as `['Ctrl', 'K']`. Empty for one key taken
   * from the content.
   */
  @Input() keys: string[] = [];
  /** Text between the keys of a combination. */
  @Input() separator = '+';
  /** Color of the key caps. */
  @Input() variant: KbdVariant = 'neutral';
  /** Size of the key caps. */
  @Input() size: KbdSize = 'md';

  /** CSS classes of the keys. */
  get classes(): Record<string, boolean> {
    return {
      [`ohmyui-kbd--${this.variant}`]: true,
      [`ohmyui-kbd--${this.size}`]: true,
    };
  }
}
