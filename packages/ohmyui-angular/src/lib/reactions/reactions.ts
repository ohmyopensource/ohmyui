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
import {
  REACTION_OPTIONS,
  activeReactionIndex,
  hasReacted,
  reactionCount,
  reactionKeyMove,
  shownReactions,
} from '@ohmyopensource/ohmyui-core-js';
import type {
  ActiveReaction,
  OhmyuiMessages,
  Reaction,
  ReactionToggle,
} from '@ohmyopensource/ohmyui-core-js';
import { OhmyuiI18n } from '../i18n/i18n';
import { PopoverComponent } from '../popover/popover';
import { PopoverTriggerDirective } from '../popover/popover-trigger';
import { TooltipDirective } from '../tooltip/tooltip';

export { REACTION_OPTIONS } from '@ohmyopensource/ohmyui-core-js';
export type { Reaction, ReactionToggle } from '@ohmyopensource/ohmyui-core-js';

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
  /** Item of the toolbar that had the focus last. */
  private active: ActiveReaction = { index: 0, emoji: '' };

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
    this.activeIndex = activeReactionIndex(
      this.active,
      this.shown,
      this.canAdd,
    );
    this.active = { ...this.active, index: this.activeIndex };
    // The new reactions are not on the page yet: the item with the focus may
    // go away with the old ones.
    const focused = this.document.activeElement;
    if (focused && this.host.nativeElement.contains(focused)) {
      afterNextRender(() => this.keepFocus(focused), {
        injector: this.injector,
      });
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
    return shownReactions(this.reactions);
  }

  /** Whether the button that adds a reaction is shown. */
  get canAdd(): boolean {
    return this.addable && !this.readonly && this.options.length > 0;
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
    return reactionCount(count, this.i18n.locale());
  }

  /** Whether the current user reacted with an emoji. */
  isReacted(emoji: string): boolean {
    return hasReacted(this.shown, emoji);
  }

  /** Adds or removes the reaction of the user to an emoji shown. */
  toggle(reaction: Reaction, index: number): void {
    this.activate(index);
    this.toggled.emit({ emoji: reaction.emoji, reacted: !reaction.reacted });
  }

  /** Adds or removes the reaction to an emoji of the popover. */
  pick(emoji: string): void {
    const reacted = !this.isReacted(emoji);
    this.picker?.close(true);
    this.toggled.emit({ emoji, reacted });
  }

  /** Makes an item the one reached with Tab. */
  activate(index: number): void {
    this.activeIndex = index;
    this.active = { index, emoji: this.shown[index]?.emoji ?? null };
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
    const next = reactionKeyMove(
      event,
      current,
      elements.length,
      rtl,
      vertical,
    );
    if (next === null) return;
    event.preventDefault();
    elements[next].focus();
  }

  /**
   * Gives the focus back to the toolbar when the item that had it went away.
   *
   * @param item The item.
   */
  private keepFocus(item: Element): void {
    const active = this.document.activeElement;
    if (item.isConnected) return;
    if (active && active !== this.document.body) return;
    const items = this.host.nativeElement.querySelectorAll<HTMLElement>(
      '.ohmyui-reactions__item',
    );
    items[this.activeIndex]?.focus();
  }
}
