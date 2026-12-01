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
 * @file avatar.ts
 * @description AvatarComponent (`ohmyui-avatar`): an image of a person or an
 * entity, with the initials of the name or a user icon when there is no image,
 * in six sizes, three shapes and eight colors, with an optional ring, a
 * presence dot and a button mode.
 */

import {
  Component,
  Input,
  Output,
  EventEmitter,
  ChangeDetectionStrategy,
  OnChanges,
  SimpleChanges,
  inject,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  LucideDynamicIcon,
  LucideIconData,
  LucideUserRound,
} from '@lucide/angular';
import { OhmyuiI18n, interpolate } from '../i18n/i18n';

/** Size of an avatar. */
export type AvatarSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';
/** Shape of an avatar. */
export type AvatarShape = 'circle' | 'rounded' | 'square';
/** Color of the initials and icon fallback, and of the ring. */
export type AvatarVariant =
  | 'primary'
  | 'secondary'
  | 'tertiary'
  | 'success'
  | 'warning'
  | 'error'
  | 'info'
  | 'neutral';
/** Presence shown by the dot. */
export type AvatarDotStatus = 'online' | 'offline' | 'busy' | 'away' | 'none';
/** Thickness of the ring. */
export type AvatarRingSize = 'sm' | 'md' | 'lg';

/**
 * Image of a person or an entity, with the initials or a user icon when there
 * is no image or it fails to load.
 */
@Component({
  selector: 'ohmyui-avatar',
  standalone: true,
  imports: [CommonModule, LucideDynamicIcon],
  templateUrl: './avatar.html',
  styleUrl: './avatar.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AvatarComponent implements OnChanges {
  private readonly i18n = inject(OhmyuiI18n);
  /** Icon shown when there is no image and no name. */
  readonly userIcon: LucideIconData = LucideUserRound.icon;

  /** URL of the image. */
  @Input() src = '';
  /** Text alternative of the image. `ariaLabel` wins when both are set. */
  @Input() alt = '';
  /** Name of the person or entity: the source of the initials and the label. */
  @Input() name = '';
  /** Size. */
  @Input() size: AvatarSize = 'md';
  /** Shape. */
  @Input() shape: AvatarShape = 'circle';
  /** Color of the initials and icon fallback, and of the ring. */
  @Input() variant: AvatarVariant = 'primary';
  /** Whether the avatar has a ring around it. */
  @Input() showRing = false;
  /** Thickness of the ring. */
  @Input() ringSize: AvatarRingSize = 'md';
  /** CSS color of the ring, in place of the color of the variant. */
  @Input() ringColor = '';
  /** Whether a gap in the color of the surface separates the ring. */
  @Input() ringGap = true;
  /** Presence shown by the dot and added to the accessible label. */
  @Input() dotStatus: AvatarDotStatus = 'none';
  /** Whether the avatar acts as a button and emits `clicked`. */
  @Input() clickable = false;
  /** Accessible label, in place of `alt` and `name`. */
  @Input() ariaLabel = '';

  /** Emitted on click and on Enter or Space when the avatar is clickable. */
  @Output() clicked = new EventEmitter<MouseEvent>();

  /** Whether the image failed to load. */
  imageError = false;

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['src']) this.imageError = false;
  }

  /** Whether the image is shown. */
  get showImage(): boolean {
    return !!this.src && !this.imageError;
  }

  /** Whether the initials are shown in place of the image. */
  get showInitials(): boolean {
    return !this.showImage && !!this.initials;
  }

  /** First letters of the first and last word of the name, uppercase. */
  get initials(): string {
    const words = this.name.trim().split(/\s+/).filter(Boolean);
    if (words.length === 0) return '';
    const first = words[0].charAt(0);
    const last = words.length > 1 ? words[words.length - 1].charAt(0) : '';
    return (first + last).toUpperCase();
  }

  /** Accessible label: the label, followed by the presence when shown. */
  get accessibleLabel(): string {
    const texts = this.i18n.messages().avatar;
    const label = this.ariaLabel || this.alt || this.name || texts.label;
    if (this.dotStatus === 'none') return label;
    return interpolate(texts.labelWithStatus, {
      label,
      status: texts[this.dotStatus],
    });
  }

  /** CSS classes of the avatar element. */
  get classes(): Record<string, boolean> {
    return {
      'ohmyui-avatar': true,
      [`ohmyui-avatar--${this.size}`]: true,
      [`ohmyui-avatar--${this.shape}`]: true,
      [`ohmyui-avatar--${this.variant}`]: true,
      [`ohmyui-avatar--ring-${this.ringSize}`]: this.showRing,
      'ohmyui-avatar--ring-gap': this.showRing && this.ringGap,
      'ohmyui-avatar--clickable': this.clickable,
    };
  }

  /** Shows the initials or the icon when the image fails to load. */
  onImageError(): void {
    this.imageError = true;
  }

  /** Emits `clicked` when the avatar is clickable. */
  onClick(event: MouseEvent): void {
    if (this.clickable) this.clicked.emit(event);
  }

  /** Activates a clickable avatar with Enter, and stops Space from scrolling. */
  onKeydown(event: KeyboardEvent): void {
    if (!this.clickable) return;
    if (event.key === 'Enter') {
      event.preventDefault();
      (event.currentTarget as HTMLElement).click();
    } else if (event.key === ' ') {
      event.preventDefault();
    }
  }

  /** Activates a clickable avatar when Space is released, as buttons do. */
  onKeyup(event: KeyboardEvent): void {
    if (this.clickable && event.key === ' ') {
      (event.currentTarget as HTMLElement).click();
    }
  }
}
