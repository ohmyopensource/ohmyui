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
 * @file typing-indicator.ts
 * @description TypingIndicatorComponent (`ohmyui-typing-indicator`): three
 * dots that move while someone is writing a message, in a bubble or alone,
 * with a text that says who is writing, read by screen readers, in eight
 * colors and three sizes.
 */

import {
  ChangeDetectionStrategy,
  Component,
  Input,
  inject,
} from '@angular/core';
import { NgClass } from '@angular/common';
import { OhmyuiI18n, interpolate } from '../i18n/i18n';
import type { OhmyuiMessages } from '@ohmyopensource/ohmyui-core-js';

/** Color of the dots. */
export type TypingIndicatorVariant =
  | 'primary'
  | 'secondary'
  | 'tertiary'
  | 'success'
  | 'warning'
  | 'error'
  | 'info'
  | 'neutral';

/** Look of the indicator: dots in a bubble like a message, or alone. */
export type TypingIndicatorAppearance = 'bubble' | 'plain';

/** Size of the dots and of the text. */
export type TypingIndicatorSize = 'sm' | 'md' | 'lg';

/**
 * Three dots that move while `active`, with a text that says who is writing:
 * "Luca is typing", "Luca and Anna are typing", "3 people are typing", or
 * "Someone is typing" without `names`. The indicator is a live region that
 * stays in the page when it is not active, so screen readers say the text
 * each time someone starts writing: keep it in the page and change
 * `active` and `names`. With less motion the dots fade instead of moving.
 */
@Component({
  selector: 'ohmyui-typing-indicator',
  standalone: true,
  imports: [NgClass],
  templateUrl: './typing-indicator.html',
  styleUrl: './typing-indicator.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TypingIndicatorComponent {
  private readonly i18n = inject(OhmyuiI18n);

  /** Whether someone is writing. */
  @Input() active = true;
  /** Names of the people who are writing. */
  @Input() names: readonly string[] = [];
  /** Whether the text is visible next to the dots; screen readers read it. */
  @Input() showText = true;
  /** Look of the indicator. */
  @Input() appearance: TypingIndicatorAppearance = 'bubble';
  /** Color of the dots. */
  @Input() variant: TypingIndicatorVariant = 'primary';
  /** Size of the dots and of the text. */
  @Input() size: TypingIndicatorSize = 'md';

  /** Texts of the component in the current language. */
  get messages(): OhmyuiMessages['typingIndicator'] {
    return this.i18n.messages().typingIndicator;
  }

  /** Text that says who is writing. */
  get text(): string {
    const names = this.names.map((name) => name.trim()).filter(Boolean);
    const [first, second] = names;
    if (names.length === 0) return this.messages.someone;
    if (names.length === 1) {
      return interpolate(this.messages.one, { name: first });
    }
    if (names.length === 2) {
      return interpolate(this.messages.two, { first, second });
    }
    return interpolate(this.messages.many, { count: names.length });
  }

  /** CSS classes of the indicator. */
  get classes(): Record<string, boolean> {
    return {
      [`ohmyui-typing-indicator--${this.appearance}`]: true,
      [`ohmyui-typing-indicator--${this.variant}`]: true,
      [`ohmyui-typing-indicator--${this.size}`]: true,
      'ohmyui-typing-indicator--active': this.active,
    };
  }
}
