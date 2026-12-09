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
 * @file reactions.ts
 * @description ReactionsComponent (`ohmyui-reactions`): the emoji reactions
 * to a message or a post, as toggle buttons with their count in a toolbar,
 * with a button that opens a choice of emoji, in eight colors and three
 * sizes.
 */

import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  EventEmitter,
  Injector,
  Input,
  OnChanges,
  Output,
  ViewChild,
  afterNextRender,
  inject,
} from '@angular/core';
import { DOCUMENT, NgClass } from '@angular/common';
import {
  LucideDynamicIcon,
  LucideIconData,
  LucideFaceSlightlySmilingPlus,
} from '@lucide/angular';
import { OhmyuiI18n } from '../i18n/i18n';
import type { OhmyuiMessages } from '@ohmyopensource/ohmyui-core-js';
import { PopoverComponent } from '../popover/popover';
import { PopoverTriggerDirective } from '../popover/popover-trigger';
import { TooltipDirective } from '../tooltip/tooltip';

/** Color of the reactions of the current user and of the focus. */
export type ReactionsVariant =
  | 'primary'
  | 'secondary'
  | 'tertiary'
  | 'success'
  | 'warning'
  | 'error'
  | 'info'
  | 'neutral';

/** Size of the reactions. */
export type ReactionsSize = 'sm' | 'md' | 'lg';

/** A reaction with an emoji. */
export interface Reaction {
  /** The emoji. */
  emoji: string;
  /** Number of people who reacted with it; under 1 it is not shown. */
  count: number;
  /** Whether the current user reacted with it. */
  reacted?: boolean;
  /** Who reacted, shown in a tooltip: "Luca, Anna and you". */
  label?: string;
}

/** A reaction added or removed by the current user. */
export interface ReactionToggle {
  /** The emoji. */
  emoji: string;
  /** Whether the current user now reacts with it. */
  reacted: boolean;
}

/** Emoji offered by the button that adds a reaction, by default. */
export const REACTION_OPTIONS: readonly string[] = [
  '👍',
  '❤️',
  '😂',
  '😮',
  '😢',
  '🙏',
];

/** Cached formatters of the counts, by language. */
const countFormatters = new Map<string, Intl.NumberFormat>();

/**
 * The reactions to a message or a post: each emoji with its count is a
 * toggle button (`aria-pressed`) in a toolbar, filled with the color when
 * the current user reacted with it, with a tooltip that says who reacted.
 * The last button opens a popover with the emoji of `options`. The
 * component does not change the reactions: `toggled` says which emoji the
 * user added or removed, and the page updates `reactions`. The toolbar is
 * one stop of the Tab key, and the arrows, Home and End move inside it.
 * With `readonly` the reactions are only shown.
 */
@Component({
  selector: 'ohmyui-reactions',
  standalone: true,
  imports: [
    NgClass,
    LucideDynamicIcon,
    PopoverComponent,
    PopoverTriggerDirective,
    TooltipDirective,
  ],
  templateUrl: './reactions.html',
  styleUrl: './reactions.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ReactionsComponent implements OnChanges {
  private readonly i18n = inject(OhmyuiI18n);
  private readonly host: ElementRef<HTMLElement> = inject(ElementRef);
  private readonly document = inject(DOCUMENT);
  private readonly injector = inject(Injector);
  /** Item that had the focus last, to keep the focus when it disappears. */
  private focusedItem: HTMLElement | null = null;

  /** The reactions. */
  @Input() reactions: readonly Reaction[] = [];
  /** Emoji offered by the button that adds a reaction. */
  @Input() options: readonly string[] = REACTION_OPTIONS;
  /** Whether the button that adds a reaction is shown. */
  @Input() addable = true;
  /** Whether the reactions are only shown and cannot be changed. */
  @Input() readonly = false;
  /** Color of the reactions of the current user and of the focus. */
  @Input() variant: ReactionsVariant = 'primary';
  /** Size of the reactions. */
  @Input() size: ReactionsSize = 'md';
  /** Name of the toolbar; "Reactions" in the current language without it. */
  @Input() ariaLabel = '';

  /** Emitted with the reaction added or removed by the user. */
  @Output() toggled = new EventEmitter<ReactionToggle>();

  /** Popover with the emoji to choose. */
  @ViewChild('picker') picker?: PopoverComponent;

  /** Icon of the button that adds a reaction. */
  readonly addIcon: LucideIconData = LucideFaceSlightlySmilingPlus.icon;
  /** Index of the item of the toolbar reached with Tab. */
  activeIndex = 0;

  ngOnChanges(): void {
    this.activeIndex = Math.min(this.activeIndex, this.itemCount - 1);
    this.activeIndex = Math.max(this.activeIndex, 0);
    if (this.focusedItem) {
      afterNextRender(() => this.keepFocus(), { injector: this.injector });
    }
  }

  /** Texts of the component in the current language. */
  get messages(): OhmyuiMessages['reactions'] {
    return this.i18n.messages().reactions;
  }

  /** Name of the toolbar. */
  get name(): string {
    return this.ariaLabel || this.messages.label;
  }

  /** Reactions shown: those with an emoji and a count of at least 1. */
  get shown(): Reaction[] {
    return this.reactions.filter(
      (reaction) => !!reaction.emoji && reaction.count >= 1,
    );
  }

  /** Whether the button that adds a reaction is shown. */
  get canAdd(): boolean {
    return this.addable && !this.readonly && this.options.length > 0;
  }

  /** Number of items in the toolbar. */
  get itemCount(): number {
    return this.shown.length + (this.canAdd ? 1 : 0);
  }

  /** CSS classes of the reactions. */
  get classes(): Record<string, boolean> {
    return {
      [`ohmyui-reactions--${this.variant}`]: true,
      [`ohmyui-reactions--${this.size}`]: true,
    };
  }

  /** Count written in the language of the page, short when it is large. */
  countText(count: number): string {
    const locale = this.i18n.locale();
    let formatter = countFormatters.get(locale);
    if (!formatter) {
      formatter = new Intl.NumberFormat(locale, {
        notation: 'compact',
        maximumFractionDigits: 1,
      });
      countFormatters.set(locale, formatter);
    }
    return formatter.format(Math.floor(count));
  }

  /** Whether the current user reacted with an emoji. */
  isReacted(emoji: string): boolean {
    return this.shown.some(
      (reaction) => reaction.emoji === emoji && !!reaction.reacted,
    );
  }

  /** Adds or removes the reaction of the user to an emoji shown. */
  toggle(reaction: Reaction, index: number): void {
    this.activeIndex = index;
    this.toggled.emit({ emoji: reaction.emoji, reacted: !reaction.reacted });
  }

  /** Adds or removes the reaction to an emoji of the popover. */
  pick(emoji: string): void {
    const reacted = !this.isReacted(emoji);
    this.picker?.close(true);
    this.toggled.emit({ emoji, reacted });
  }

  /** Makes an item the one reached with Tab when it takes the focus. */
  onFocus(index: number, event: FocusEvent): void {
    this.activeIndex = index;
    this.focusedItem = event.target as HTMLElement;
  }

  /** Forgets the item when the focus goes to another element. */
  onFocusout(event: FocusEvent): void {
    const next = event.relatedTarget as Node | null;
    if (next && !this.host.nativeElement.contains(next)) {
      this.focusedItem = null;
    }
  }

  /** Moves the focus in the toolbar with the arrows, Home and End. */
  onKeydown(event: KeyboardEvent): void {
    this.move(event, '.ohmyui-reactions__item');
  }

  /** Moves the focus among the emoji of the popover. */
  onPickerKeydown(event: KeyboardEvent): void {
    this.move(event, '.ohmyui-reactions__option', true);
  }

  /**
   * Moves the focus to the previous, next, first or last element.
   *
   * @param event The key pressed.
   * @param selector Selector of the elements.
   * @param vertical Whether Up and Down move too.
   */
  private move(event: KeyboardEvent, selector: string, vertical = false) {
    const elements = Array.from(
      this.host.nativeElement.querySelectorAll<HTMLElement>(selector),
    );
    const current = elements.indexOf(event.target as HTMLElement);
    if (current === -1) return;
    const rtl =
      this.document.defaultView?.getComputedStyle(event.target as Element)
        .direction === 'rtl';
    const step = (key: string): number => {
      if (key === 'ArrowRight') return rtl ? -1 : 1;
      if (key === 'ArrowLeft') return rtl ? 1 : -1;
      if (vertical && key === 'ArrowDown') return 1;
      if (vertical && key === 'ArrowUp') return -1;
      return 0;
    };
    const count = elements.length;
    let next: number;
    if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = count - 1;
    else if (step(event.key) !== 0) {
      next = (current + step(event.key) + count) % count;
    } else return;
    event.preventDefault();
    elements[next]?.focus();
  }

  /** Gives the focus back to the toolbar when the focused item went away. */
  private keepFocus(): void {
    const item = this.focusedItem;
    const active = this.document.activeElement;
    if (!item || item.isConnected) return;
    if (active && active !== this.document.body) return;
    const items = this.host.nativeElement.querySelectorAll<HTMLElement>(
      '.ohmyui-reactions__item',
    );
    items[this.activeIndex]?.focus();
  }
}
