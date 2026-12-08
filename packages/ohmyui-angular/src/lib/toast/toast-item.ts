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
 * @file toast-item.ts
 * @description ToastItemComponent (`ohmyui-toast-item`): one toast of
 * ToastService, with the icon of its variant, a title, a message, an optional
 * action, a close button and a bar with the time left. Its time stops under
 * the pointer, with the focus inside and while it is dragged; a horizontal
 * swipe or Escape closes it.
 */

import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  Input,
  inject,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  LucideCircleCheck,
  LucideCircleX,
  LucideDynamicIcon,
  LucideIconData,
  LucideInfo,
  LucideMessageSquare,
  LucideTriangleExclamationPoint,
  LucideX,
} from '@lucide/angular';
import { OhmyuiI18n } from '../i18n/i18n';
import type { LucideIconClass } from '../icon/lucide-icon-class';
import { ToastService } from './toast';
import type { Toast, ToastVariant } from './toast';

/** Distance in pixels that closes a dragged toast when it is released. */
const SWIPE_THRESHOLD = 80;
/** Distance in pixels at which a dragged toast is fully transparent. */
const SWIPE_FADE_DISTANCE = 150;

/** Icons of the variants, as classes (see `LucideIconClass`). */
const VARIANT_ICONS: Record<ToastVariant, LucideIconClass> = {
  success: LucideCircleCheck,
  error: LucideCircleX,
  warning: LucideTriangleExclamationPoint,
  info: LucideInfo,
  neutral: LucideMessageSquare,
};

/**
 * One toast. `ToastContainerComponent` renders it for each toast of
 * ToastService; it can also show a toast object on its own, for example in
 * documentation. It fills the width of its container.
 */
@Component({
  selector: 'ohmyui-toast-item',
  standalone: true,
  imports: [CommonModule, LucideDynamicIcon],
  templateUrl: './toast-item.html',
  styleUrl: './toast-item.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '(keydown)': 'onKeydown($event)' },
})
export class ToastItemComponent {
  private readonly toastService = inject(ToastService);
  private readonly i18n = inject(OhmyuiI18n);
  private readonly host: ElementRef<HTMLElement> = inject(ElementRef);

  /** Icon of the close button. */
  readonly closeIcon: LucideIconData = LucideX.icon;

  /** The toast to show. */
  @Input({ required: true }) toast!: Toast;

  /** Horizontal distance of the drag, in pixels. */
  readonly offset = signal(0);
  /** Whether the toast follows the pointer. */
  readonly dragging = signal(false);
  /** Direction in which a swipe threw the toast out. */
  readonly swipedOut = signal<-1 | 1 | 0>(0);

  private hovered = false;
  private focused = false;
  private pausedByUser = false;
  private pointerId: number | null = null;
  private startX = 0;

  /** Icon of the variant. */
  get icon(): LucideIconData {
    return VARIANT_ICONS[this.toast.variant].icon;
  }

  /** Name of the variant for screen readers. */
  get variantLabel(): string {
    return this.i18n.messages().toast[this.toast.variant];
  }

  /** Accessible name of the close button. */
  get closeLabel(): string {
    return this.i18n.messages().toast.close;
  }

  /** Classes of the toast. */
  get classes(): Record<string, boolean> {
    return {
      [`ohmyui-toast--${this.toast.variant}`]: true,
      'ohmyui-toast--dismissible': this.toast.dismissible,
      'ohmyui-toast--paused': this.toast.paused,
      'ohmyui-toast--dragging': this.dragging(),
      'ohmyui-toast--swiped': this.swipedOut() !== 0,
    };
  }

  /** Horizontal shift of a dragged or swiped toast. */
  get translate(): string | null {
    const direction = this.swipedOut();
    if (direction !== 0) return `${direction * 110}%`;
    const offset = this.offset();
    return offset === 0 ? null : `${offset}px`;
  }

  /** Opacity of a dragged or swiped toast. */
  get opacity(): number | null {
    if (this.swipedOut() !== 0) return 0;
    const offset = this.offset();
    if (offset === 0) return null;
    return Math.max(0, 1 - Math.abs(offset) / SWIPE_FADE_DISTANCE);
  }

  /** Stops the time while the mouse is over the toast. */
  onPointerEnter(event: PointerEvent): void {
    if (event.pointerType !== 'mouse') return;
    this.hovered = true;
    this.syncPause();
  }

  /** Starts the time again when the mouse leaves the toast. */
  onPointerLeave(event: PointerEvent): void {
    if (event.pointerType !== 'mouse') return;
    this.hovered = false;
    this.syncPause();
  }

  /** Stops the time while the focus is inside the toast. */
  onFocusIn(): void {
    this.focused = true;
    this.syncPause();
  }

  /** Starts the time again when the focus leaves the toast. */
  onFocusOut(event: FocusEvent): void {
    const next = event.relatedTarget;
    this.focused =
      next instanceof Node && this.host.nativeElement.contains(next);
    this.syncPause();
  }

  /** Closes a dismissible toast with Escape. */
  onKeydown(event: KeyboardEvent): void {
    if (event.key !== 'Escape' || !this.toast.dismissible) return;
    event.stopPropagation();
    this.dismiss();
  }

  /** Starts dragging a dismissible toast, outside of its buttons. */
  onPointerDown(event: PointerEvent): void {
    if (!this.toast.dismissible || this.toast.leaving) return;
    if (event.button !== 0 || this.pointerId !== null) return;
    if (event.target instanceof Element && event.target.closest('button')) {
      return;
    }
    this.pointerId = event.pointerId;
    this.startX = event.clientX;
    const target = event.currentTarget;
    if (target instanceof HTMLElement) {
      target.setPointerCapture?.(event.pointerId);
    }
    this.dragging.set(true);
    this.syncPause();
  }

  /** Moves the dragged toast with the pointer. */
  onPointerMove(event: PointerEvent): void {
    if (event.pointerId !== this.pointerId) return;
    this.offset.set(event.clientX - this.startX);
  }

  /**
   * Closes the toast when it is released beyond the threshold, otherwise
   * brings it back.
   */
  onPointerUp(event: PointerEvent): void {
    if (event.pointerId !== this.pointerId) return;
    this.pointerId = null;
    const offset = this.offset();
    this.dragging.set(false);
    if (Math.abs(offset) > SWIPE_THRESHOLD) {
      this.swipedOut.set(offset > 0 ? 1 : -1);
      this.dismiss();
      return;
    }
    this.offset.set(0);
    this.syncPause();
  }

  /** Brings the toast back when the system cancels the drag. */
  onPointerCancel(event: PointerEvent): void {
    if (event.pointerId !== this.pointerId) return;
    this.pointerId = null;
    this.dragging.set(false);
    this.offset.set(0);
    this.syncPause();
  }

  /** Runs the action and closes the toast. */
  onAction(): void {
    this.toast.action?.onClick();
    this.dismiss();
  }

  /** Closes the toast. */
  dismiss(): void {
    this.toastService.dismiss(this.toast.id);
  }

  private syncPause(): void {
    const paused = this.hovered || this.focused || this.dragging();
    if (paused === this.pausedByUser) return;
    this.pausedByUser = paused;
    if (paused) this.toastService.pause(this.toast.id);
    else this.toastService.resume(this.toast.id);
  }
}
