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
 * @file copy-button.ts
 * @description CopyButtonComponent (`ohmyui-copy-button`): a button that
 * copies a text to the clipboard, shows for a moment that it did and says
 * so to screen readers, in three looks, eight colors and four sizes.
 */

import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  DestroyRef,
  ElementRef,
  EventEmitter,
  Input,
  Output,
  inject,
} from '@angular/core';
import { NgClass } from '@angular/common';
import {
  LucideCheck,
  LucideCopy,
  LucideDynamicIcon,
  LucideIconData,
  LucideX,
} from '@lucide/angular';
import { OhmyuiI18n } from '../i18n/i18n';
import type { OhmyuiMessages } from '@ohmyopensource/ohmyui-core-js';

/** Color of the button. */
export type CopyButtonVariant =
  | 'primary'
  | 'secondary'
  | 'tertiary'
  | 'success'
  | 'warning'
  | 'error'
  | 'info'
  | 'neutral';

/** Look of the button: no background, a border, or a tinted background. */
export type CopyButtonAppearance = 'ghost' | 'outline' | 'filled';

/** Size of the button. */
export type CopyButtonSize = 'xs' | 'sm' | 'md' | 'lg';

/** What the button shows: ready to copy, copied, or failed to copy. */
export type CopyButtonState = 'idle' | 'copied' | 'failed';

/**
 * A button that copies `value` to the clipboard. After a click it shows a
 * check, and "Copied" when its text is visible, for `timeout` milliseconds;
 * a live region says "Copied to the clipboard", or that the copy failed,
 * as the name of the button does not change. Without `showLabel` only the
 * icon shows and the text is the name of the button. `copy()` copies from
 * code; `copied` and `failed` say how it went.
 */
@Component({
  selector: 'ohmyui-copy-button',
  standalone: true,
  imports: [NgClass, LucideDynamicIcon],
  templateUrl: './copy-button.html',
  styleUrl: './copy-button.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CopyButtonComponent {
  private readonly i18n = inject(OhmyuiI18n);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly host: ElementRef<HTMLElement> = inject(ElementRef);
  private timer: ReturnType<typeof setTimeout> | null = null;

  /** Text to copy. */
  @Input() value = '';
  /** Text of the button; the text of the current language without it. */
  @Input() label = '';
  /** Text of the button after a copy; the current language without it. */
  @Input() copiedLabel = '';
  /** Whether the text of the button is visible next to the icon. */
  @Input() showLabel = false;
  /** Look of the button. */
  @Input() appearance: CopyButtonAppearance = 'ghost';
  /** Color of the button. */
  @Input() variant: CopyButtonVariant = 'neutral';
  /** Size of the button. */
  @Input() size: CopyButtonSize = 'sm';
  /** Time during which the button shows the result, in milliseconds. */
  @Input() timeout = 2000;
  /** Whether the button cannot be used. */
  @Input() disabled = false;

  /** Emitted with the text copied. */
  @Output() copied = new EventEmitter<string>();
  /** Emitted with the error when the copy fails. */
  @Output() failed = new EventEmitter<unknown>();

  /** What the button shows. */
  state: CopyButtonState = 'idle';
  /** Text of the live region. */
  announcement = '';

  constructor() {
    inject(DestroyRef).onDestroy(() => this.clearTimer());
  }

  /** Texts of the component in the current language. */
  get messages(): OhmyuiMessages['copyButton'] {
    return this.i18n.messages().copyButton;
  }

  /** Name of the button, which stays the same after a copy. */
  get name(): string {
    return this.label || this.messages.copy;
  }

  /** Visible text of the button. */
  get text(): string {
    if (this.state === 'copied') {
      return this.copiedLabel || this.messages.copied;
    }
    if (this.state === 'failed') return this.messages.failedShort;
    return this.name;
  }

  /** Icon of the button for its state. */
  get icon(): LucideIconData {
    if (this.state === 'copied') return LucideCheck.icon;
    if (this.state === 'failed') return LucideX.icon;
    return LucideCopy.icon;
  }

  /** CSS classes of the button. */
  get classes(): Record<string, boolean> {
    return {
      [`ohmyui-copy-button--${this.appearance}`]: true,
      [`ohmyui-copy-button--${this.variant}`]: true,
      [`ohmyui-copy-button--${this.size}`]: true,
      [`ohmyui-copy-button--${this.state}`]: this.state !== 'idle',
      'ohmyui-copy-button--icon-only': !this.showLabel,
    };
  }

  /**
   * Copies `value` to the clipboard and shows the result.
   *
   * @returns Whether the text was copied.
   */
  async copy(): Promise<boolean> {
    const clipboard =
      this.host.nativeElement.ownerDocument.defaultView?.navigator.clipboard;
    try {
      if (!clipboard) throw new Error('Clipboard not available');
      await clipboard.writeText(this.value);
      this.show('copied', this.messages.copiedMessage);
      this.copied.emit(this.value);
      return true;
    } catch (error) {
      this.show('failed', this.messages.failed);
      this.failed.emit(error);
      return false;
    }
  }

  /** Copies on a click. */
  onClick(): void {
    if (!this.disabled) void this.copy();
  }

  /** Shows a result for `timeout` milliseconds and announces it. */
  private show(state: CopyButtonState, message: string): void {
    this.clearTimer();
    this.state = state;
    // Clear first, so the same message is announced again.
    this.announcement = '';
    this.cdr.markForCheck();
    this.timer = setTimeout(() => {
      this.announcement = message;
      this.cdr.markForCheck();
      this.timer = setTimeout(
        () => {
          this.state = 'idle';
          this.announcement = '';
          this.timer = null;
          this.cdr.markForCheck();
        },
        Math.max(this.timeout, 0),
      );
    });
  }

  /** Stops the timer of the result. */
  private clearTimer(): void {
    if (this.timer !== null) clearTimeout(this.timer);
    this.timer = null;
  }
}
