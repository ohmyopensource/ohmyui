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
 * @file card.ts
 * @description CardComponent (`ohmyui-card`): a surface for grouped content,
 * static, clickable, or a link to a router path or an external URL, in nine
 * color variants with padding, shadow, radius, border and accent bar options.
 * A link that opens a new tab says so to screen readers.
 */

import {
  Component,
  Input,
  Output,
  EventEmitter,
  ChangeDetectionStrategy,
  inject,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { splitHref, type RouterTarget } from '@ohmyopensource/ohmyui-core-js';
import { OhmyuiI18n } from '../i18n/i18n';

/** Color variant of a card. */
export type CardVariant =
  | 'default'
  | 'primary'
  | 'secondary'
  | 'tertiary'
  | 'success'
  | 'warning'
  | 'error'
  | 'info'
  | 'neutral';
/** Inner padding of a card. */
export type CardPadding = 'none' | 'sm' | 'md' | 'lg';
/** Elevation of a card. */
export type CardShadow = 'none' | 'sm' | 'md' | 'lg';
/** Corner radius of a card. */
export type CardRadius = 'sm' | 'md' | 'lg';
/** Element rendered by a card: a container, a router link or a link. */
export type CardMode = 'default' | 'link-internal' | 'link-external';

/**
 * Surface for grouped content: a container, a router link or an external link
 * with the same look.
 *
 * It imports RouterModule for internal links, so it requires `@angular/router`
 * even when only `mode="default"` is used.
 */
@Component({
  selector: 'ohmyui-card',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './card.html',
  styleUrl: './card.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CardComponent {
  private readonly i18n = inject(OhmyuiI18n);

  /** Color variant: background, border and accent bar. */
  @Input() variant: CardVariant = 'default';
  /** Inner padding. */
  @Input() padding: CardPadding = 'md';
  /** Elevation. */
  @Input() shadow: CardShadow = 'md';
  /** Corner radius. */
  @Input() radius: CardRadius = 'md';
  /** Whether the card fills the height of its container. */
  @Input() stretchHeight = false;
  /** Whether the card has a border. */
  @Input() bordered = true;
  /** Whether the card has a bar in the accent color on its leading edge. */
  @Input() accentBar = false;
  /** Element rendered: a container, a router link or an external link. */
  @Input() mode: CardMode = 'default';
  /**
   * Whether the card acts as a button and emits `clicked`, when `mode` is
   * `default`. Its accessible name is the text of its content.
   */
  @Input() clickable = false;
  /** Whether the card rises on hover even when it is not interactive. */
  @Input() hoverable = false;
  /**
   * Destination of the link: the router path, with an optional query string,
   * when `mode` is `link-internal`, or the URL when `mode` is `link-external`.
   */
  @Input() href = '';
  /** Browsing context of an external link. */
  @Input() target: '_self' | '_blank' = '_self';
  /**
   * Accessible label of a clickable card or a link whose content has no text.
   * It takes the place of the content for screen readers: when the content
   * has text, the label must contain it.
   */
  @Input() ariaLabel = '';

  /** Emitted on click and on Enter or Space when the card is clickable. */
  @Output() clicked = new EventEmitter<MouseEvent>();

  /** Hidden note after the content of a link that opens a new tab. */
  get newTabText(): string {
    return this.i18n.messages().card.newTab;
  }

  /** Whether the card is clickable or a link. */
  get isInteractive(): boolean {
    return this.clickable || this.mode !== 'default';
  }

  /** Value of `rel`: `noopener noreferrer` when the link opens a new tab. */
  get externalRel(): string {
    return this.target === '_blank' ? 'noopener noreferrer' : '';
  }

  /** `href` that `routerTargetCache` comes from. */
  private routerTargetFor: string | null = null;
  /** Router destination of `routerTargetFor`. */
  private routerTargetCache: RouterTarget = splitHref('');

  /**
   * Router destination of an internal link: the path, the query params and
   * the fragment of `href`.
   */
  get routerTarget(): RouterTarget {
    if (this.href !== this.routerTargetFor) {
      this.routerTargetFor = this.href;
      this.routerTargetCache = splitHref(this.href ?? '');
    }
    return this.routerTargetCache;
  }

  /** CSS classes of the card element. */
  get classes(): Record<string, boolean> {
    return {
      'ohmyui-card': true,
      [`ohmyui-card--${this.variant}`]: true,
      [`ohmyui-card--pad-${this.padding}`]: true,
      [`ohmyui-card--shadow-${this.shadow}`]: true,
      [`ohmyui-card--radius-${this.radius}`]: true,
      'ohmyui-card--bordered': this.bordered,
      'ohmyui-card--accent-bar': this.accentBar,
      'ohmyui-card--clickable': this.isInteractive,
      'ohmyui-card--hoverable': this.hoverable || this.isInteractive,
      'ohmyui-card--stretch': this.stretchHeight,
    };
  }

  /** Emits `clicked` when the card is clickable. */
  onClick(event: MouseEvent): void {
    if (this.clickable) this.clicked.emit(event);
  }

  /** Activates a clickable card with Enter, and stops Space from scrolling. */
  onKeydown(event: KeyboardEvent): void {
    if (!this.clickable) return;
    if (event.key === 'Enter') {
      event.preventDefault();
      (event.currentTarget as HTMLElement).click();
    } else if (event.key === ' ') {
      event.preventDefault();
    }
  }

  /** Activates a clickable card when Space is released, as buttons do. */
  onKeyup(event: KeyboardEvent): void {
    if (this.clickable && event.key === ' ') {
      (event.currentTarget as HTMLElement).click();
    }
  }
}
