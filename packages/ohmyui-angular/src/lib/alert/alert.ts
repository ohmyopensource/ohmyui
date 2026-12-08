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
 * @file alert.ts
 * @description AlertComponent (`ohmyui-alert`): a message inside the page, in
 * eight colors and three appearances, with an accent bar, an icon tile, an
 * optional title, projected content and actions, and an optional dismiss
 * button.
 */

import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  Output,
  inject,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  LucideCircleCheck,
  LucideCircleX,
  LucideDynamicIcon,
  LucideIconData,
  LucideInfo,
  LucideTriangleExclamationPoint,
  LucideX,
} from '@lucide/angular';
import { OhmyuiI18n } from '../i18n/i18n';
import { CardIconComponent } from '../card/card-icon';
import type { LucideIconClass } from '../icon/lucide-icon-class';

/** Color of the alert, which tells the kind of message. */
export type AlertVariant =
  | 'primary'
  | 'secondary'
  | 'tertiary'
  | 'success'
  | 'warning'
  | 'error'
  | 'info'
  | 'neutral';

/**
 * Style of the alert: a tinted surface, a bordered surface or a solid
 * color.
 */
export type AlertAppearance = 'soft' | 'outline' | 'filled';

/**
 * How screen readers announce the alert when it appears: `assertive` at once,
 * `polite` when they are idle, `off` not at all. `auto` is assertive for
 * errors and warnings and polite for the other variants.
 */
export type AlertLive = 'auto' | 'assertive' | 'polite' | 'off';

/**
 * Icons shown when no icon is set, one for each variant, as classes (see
 * `LucideIconClass`).
 */
const DEFAULT_ICONS: Record<AlertVariant, LucideIconClass> = {
  primary: LucideInfo,
  secondary: LucideInfo,
  tertiary: LucideInfo,
  success: LucideCircleCheck,
  warning: LucideTriangleExclamationPoint,
  error: LucideCircleX,
  info: LucideInfo,
  neutral: LucideInfo,
};

/**
 * Message inside the page. Put the text in the content, and buttons or links
 * in an element with the `ohmyuiAlertActions` attribute.
 */
@Component({
  selector: 'ohmyui-alert',
  standalone: true,
  imports: [CommonModule, LucideDynamicIcon, CardIconComponent],
  templateUrl: './alert.html',
  styleUrl: './alert.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[attr.title]': 'null' },
})
export class AlertComponent {
  private readonly i18n = inject(OhmyuiI18n);

  /** Icon of the dismiss button. */
  readonly closeIcon: LucideIconData = LucideX.icon;

  /** Color of the alert, which tells the kind of message. */
  @Input() variant: AlertVariant = 'info';
  /** Style of the alert. */
  @Input() appearance: AlertAppearance = 'soft';
  /** Title above the content. Empty for an alert without a title. */
  @Input() title = '';
  /** Lucide icon of the tile. When null, the icon of the variant is used. */
  @Input() icon: LucideIconData | null = null;
  /** Whether the icon tile is hidden. */
  @Input() hideIcon = false;
  /** Whether the alert has a dismiss button. */
  @Input() dismissible = false;
  /** Whether the alert is shown. Supports `[(visible)]`. */
  @Input() visible = true;
  /** How screen readers announce the alert when it appears. */
  @Input() live: AlertLive = 'auto';
  /** Label of the dismiss button, in place of the default one. */
  @Input() closeLabel = '';

  /** Emitted with the new visibility when the alert is dismissed. */
  @Output() visibleChange = new EventEmitter<boolean>();
  /** Emitted when the dismiss button is clicked. */
  @Output() dismissed = new EventEmitter<void>();

  /** Icon of the tile: the one set, or the icon of the variant. */
  get tileIcon(): LucideIconData {
    return this.icon ?? DEFAULT_ICONS[this.variant].icon;
  }

  /**
   * Live region role: `alert` for assertive alerts, `status` for polite
   * ones.
   */
  get role(): 'alert' | 'status' | null {
    const live =
      this.live === 'auto'
        ? this.variant === 'error' || this.variant === 'warning'
          ? 'assertive'
          : 'polite'
        : this.live;
    if (live === 'off') {
      return null;
    }
    return live === 'assertive' ? 'alert' : 'status';
  }

  /** Kind of message read by screen readers before the title and the text. */
  get kindLabel(): string {
    const messages = this.i18n.messages().alert;
    switch (this.variant) {
      case 'success':
      case 'warning':
      case 'error':
      case 'info':
        return messages[this.variant];
      default:
        return messages.note;
    }
  }

  /** Label of the dismiss button. */
  get closeText(): string {
    return this.closeLabel || this.i18n.messages().alert.close;
  }

  /** CSS classes of the alert. */
  get classes(): Record<string, boolean> {
    return {
      [`ohmyui-alert--${this.variant}`]: true,
      [`ohmyui-alert--${this.appearance}`]: true,
      'ohmyui-alert--dismissible': this.dismissible,
    };
  }

  /** Hides the alert and emits `visibleChange` and `dismissed`. */
  dismiss(): void {
    this.visible = false;
    this.visibleChange.emit(false);
    this.dismissed.emit();
  }
}
