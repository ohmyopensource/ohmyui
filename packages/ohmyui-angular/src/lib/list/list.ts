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
 * @file list.ts
 * @description ListComponent (`ohmyui-list`): rows with an avatar or an
 * icon, a title, a text, a meta text and a badge, as links, buttons or
 * options to choose one or more of, with the current row, rows that load,
 * an empty state and templates, in eight colors and three sizes.
 */

import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  DestroyRef,
  ElementRef,
  EventEmitter,
  Input,
  OnChanges,
  Output,
  TemplateRef,
  inject,
} from '@angular/core';
import { NgClass, NgTemplateOutlet } from '@angular/common';
import { RouterLink } from '@angular/router';
import {
  LucideCheck,
  LucideChevronRight,
  LucideDynamicIcon,
  LucideIconData,
  LucideInbox,
} from '@lucide/angular';
import { AvatarComponent } from '../avatar/avatar';
import type { AvatarDotStatus, AvatarSize } from '../avatar/avatar';
import { BadgeComponent } from '../badge/badge';
import type { BadgeVariant } from '../badge/badge';
import { EmptyStateComponent } from '../empty-state/empty-state';
import { OhmyuiI18n } from '../i18n/i18n';
import type { OhmyuiMessages } from '../i18n/messages';
import { normalizeText } from '../listbox/listbox';
import { splitHref, type RouterTarget } from '../router/split-href';
import { SkeletonListItemComponent } from '../skeleton/skeleton-list-item';

/** Color of the chosen and current rows, of the icons and of the focus. */
export type ListVariant =
  | 'primary'
  | 'secondary'
  | 'tertiary'
  | 'success'
  | 'warning'
  | 'error'
  | 'info'
  | 'neutral';

/** Size of the rows, of the text and of the avatars. */
export type ListSize = 'sm' | 'md' | 'lg';

/**
 * Look of the rows: nothing between them (`plain`), a line between them
 * (`divided`), or each a card (`cards`).
 */
export type ListAppearance = 'plain' | 'divided' | 'cards';

/** Key of a row. */
export type ListKey = string | number;

/** Avatar at the start of a row. */
export interface ListItemAvatar {
  /** Address of the image. */
  src?: string;
  /** Name for the initials. */
  name?: string;
  /** Presence dot, read after the title. */
  status?: AvatarDotStatus;
}

/** A row of the list. */
export interface ListItem {
  /** Key of the row, for the choice and the current row; its index without. */
  id?: ListKey;
  /** Title of the row. */
  title: string;
  /** Text under the title. */
  description?: string;
  /** Short text at the end of the row, as a time. */
  meta?: string;
  /** Icon in a tile at the start of the row. */
  icon?: LucideIconData | null;
  /** Avatar at the start of the row, in place of the icon. */
  avatar?: ListItemAvatar;
  /** Text of a badge at the end of the row. */
  badge?: string | number;
  /** Color of the badge. */
  badgeVariant?: BadgeVariant;
  /**
   * Destination: a router path, with an optional query string and fragment,
   * or an address with `external`.
   */
  href?: string;
  /** Whether `href` is an address outside the router. */
  external?: boolean;
  /** Whether the row cannot be used. */
  disabled?: boolean;
}

/** Context of the template of a row. */
export interface ListItemContext<T extends ListItem = ListItem> {
  /** The row. */
  $implicit: T;
  /** Position of the row, from 0. */
  index: number;
  /** Whether the row is chosen. */
  selected: boolean;
}

/** A row used by the user, and its position. */
export interface ListItemEvent<T extends ListItem = ListItem> {
  /** The row. */
  item: T;
  /** Position of the row, from 0. */
  index: number;
}

/** Size of the avatars at each size of the list. */
const AVATAR_SIZES: Record<ListSize, AvatarSize> = {
  sm: 'sm',
  md: 'md',
  lg: 'lg',
};

/** Time after which typed letters start a new search, in milliseconds. */
const TYPEAHEAD_MS = 500;

/**
 * Rows of a list: a `ul` with an avatar or an icon tile, a title, a text, a
 * meta text and a badge in each row, or the content of `itemTemplate`.
 * Rows with `href` are links, of the router or, with `external`, of any
 * address; with `clickable` the other rows are buttons that emit `clicked`.
 * `current` marks the row of the page or of the open item with
 * `aria-current`. With `selectable` the list is a listbox, as in the WAI-ARIA
 * pattern: the arrows, Home, End and typed letters move between the rows,
 * Space, Enter and a click choose one row or, with `multiple`, add or
 * remove it, and Ctrl+A chooses them all; the chosen rows are tinted and
 * have a check. While `loading` the rows shimmer; without rows an empty
 * state takes their place, with the actions projected with
 * `ohmyuiListEmptyActions`.
 */
@Component({
  selector: 'ohmyui-list',
  standalone: true,
  imports: [
    NgClass,
    NgTemplateOutlet,
    RouterLink,
    LucideDynamicIcon,
    AvatarComponent,
    BadgeComponent,
    EmptyStateComponent,
    SkeletonListItemComponent,
  ],
  templateUrl: './list.html',
  styleUrl: './list.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ListComponent<T extends ListItem = ListItem> implements OnChanges {
  private readonly i18n = inject(OhmyuiI18n);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly host: ElementRef<HTMLElement> = inject(ElementRef);
  private typed = '';
  private typedTimer: ReturnType<typeof setTimeout> | null = null;

  /** Rows, in order. */
  @Input() items: T[] = [];
  /** Whether the rows without `href` are buttons that emit `clicked`. */
  @Input() clickable = false;
  /**
   * Whether the rows can be chosen, as the options of a listbox; `href`
   * and `clickable` are then ignored.
   */
  @Input() selectable = false;
  /** Whether more than one row can be chosen. */
  @Input() multiple = false;
  /** Keys of the chosen rows. */
  @Input() selection: ListKey[] = [];
  /** Key of the row of the current page or of the open item. */
  @Input() current: ListKey | null = null;
  /** Whether the rows are loading. */
  @Input() loading = false;
  /** Rows that shimmer while loading. */
  @Input() loadingItems = 3;
  /** Title of the empty state. */
  @Input() emptyTitle = '';
  /** Text of the empty state. */
  @Input() emptyDescription = '';
  /** Icon of the empty state, or `null` for none. */
  @Input() emptyIcon: LucideIconData | null = LucideInbox.icon;
  /** Look of the rows. */
  @Input() appearance: ListAppearance = 'divided';
  /** Whether the list is in a frame like a card. */
  @Input() framed = false;
  /** Color of the chosen and current rows, of the icons and of the focus. */
  @Input() variant: ListVariant = 'primary';
  /** Size of the rows, of the text and of the avatars. */
  @Input() size: ListSize = 'md';
  /** Content of each row, in place of its avatar, texts and badge. */
  @Input() itemTemplate: TemplateRef<ListItemContext<T>> | null = null;
  /**
   * Name of the list for screen readers; a listbox has the text of the
   * current language without it.
   */
  @Input() ariaLabel = '';

  /** Emitted when a link or a button of a row is used. */
  @Output() clicked = new EventEmitter<ListItemEvent<T>>();
  /** Emitted with the keys of the chosen rows. */
  @Output() selectionChange = new EventEmitter<ListKey[]>();

  /** Row that takes the focus in a listbox. */
  activeIndex = -1;
  /** Check of a chosen row. */
  readonly checkIcon: LucideIconData = LucideCheck.icon;
  /** Arrow of a link. */
  readonly chevronIcon: LucideIconData = LucideChevronRight.icon;
  /** Destinations of the router links, by row. */
  private targets = new WeakMap<object, RouterTarget>();

  constructor() {
    inject(DestroyRef).onDestroy(() => this.clearTyped());
  }

  ngOnChanges(): void {
    this.targets = new WeakMap();
    const host = this.host.nativeElement;
    const active = this.items[this.activeIndex];
    const valid = !!active && !active.disabled;
    // Keep the row with the focus; otherwise the Tab reaches the chosen one.
    if (valid && host.contains(host.ownerDocument.activeElement)) return;
    const chosen = this.items.findIndex(
      (item, i) => !item.disabled && this.isSelected(item, i),
    );
    if (chosen >= 0) this.activeIndex = chosen;
    else if (!valid) this.activeIndex = this.step(-1, 1);
  }

  /** Texts of the component in the current language. */
  get messages(): OhmyuiMessages['list'] {
    return this.i18n.messages().list;
  }

  /** CSS classes of the component. */
  get classes(): Record<string, boolean> {
    return {
      [`ohmyui-list--${this.appearance}`]: true,
      [`ohmyui-list--${this.variant}`]: true,
      [`ohmyui-list--${this.size}`]: true,
      'ohmyui-list--framed': this.framed,
    };
  }

  /** Name of a listbox. */
  get name(): string {
    return this.ariaLabel || this.messages.label;
  }

  /** Size of the avatars. */
  get avatarSize(): AvatarSize {
    return AVATAR_SIZES[this.size] ?? 'md';
  }

  /** Positions of the rows that shimmer. */
  get loadingIndexes(): number[] {
    return Array.from({ length: Math.max(this.loadingItems, 1) }, (_, i) => i);
  }

  /** Key of a row. */
  keyOf(item: T, index: number): ListKey {
    return item.id ?? index;
  }

  /** Whether a row is chosen. */
  isSelected(item: T, index: number): boolean {
    const key = this.keyOf(item, index);
    return this.selection.some((k) => k === key);
  }

  /** Whether a row is the current one. */
  isCurrent(item: T, index: number): boolean {
    return this.current !== null && this.keyOf(item, index) === this.current;
  }

  /** Value of `aria-current` of a row. */
  ariaCurrent(item: T, index: number): string | null {
    if (!this.isCurrent(item, index)) return null;
    return item.href && !this.selectable ? 'page' : 'true';
  }

  /** CSS classes of a row. */
  rowClasses(item: T, index: number): Record<string, boolean> {
    const usable = this.selectable || this.clickable || !!item.href;
    return {
      'ohmyui-list__row--interactive': usable && !item.disabled,
      'ohmyui-list__row--selected':
        this.selectable && this.isSelected(item, index),
      'ohmyui-list__row--current': this.isCurrent(item, index),
      'ohmyui-list__row--disabled': usable && !!item.disabled,
    };
  }

  /** Context of the content of a row. */
  context(item: T, index: number): ListItemContext<T> {
    return {
      $implicit: item,
      index,
      selected: this.selectable && this.isSelected(item, index),
    };
  }

  /** Path, query params and fragment of a router link. */
  target(item: T): RouterTarget {
    let target = this.targets.get(item);
    if (!target) {
      target = splitHref(item.href ?? '');
      this.targets.set(item, target);
    }
    return target;
  }

  /** Presence of the avatar of a row, read after the title. */
  statusText(item: T): string {
    const status = item.avatar?.status;
    return status && status !== 'none'
      ? this.i18n.messages().avatar[status]
      : '';
  }

  /** Text of the badge of a row. */
  badgeText(item: T): string {
    return item.badge === undefined ? '' : String(item.badge);
  }

  /** Emits the use of a link or a button. */
  onClick(item: T, index: number): void {
    if (item.disabled) return;
    this.clicked.emit({ item, index });
  }

  /** Chooses an option clicked with the mouse. */
  onOptionClick(item: T, index: number): void {
    if (item.disabled) return;
    this.activeIndex = index;
    this.choose(index);
  }

  /** Keys of an option of the listbox. */
  onOptionKeydown(event: KeyboardEvent, index: number): void {
    const last = this.items.length - 1;
    let next: number;
    switch (event.key) {
      case 'ArrowDown':
        next = this.step(index, 1);
        break;
      case 'ArrowUp':
        next = this.step(index, -1);
        break;
      case 'Home':
        next = this.step(-1, 1);
        break;
      case 'End':
        next = this.step(last + 1, -1);
        break;
      case ' ':
      case 'Enter':
        event.preventDefault();
        if (!this.items[index]?.disabled) this.choose(index);
        return;
      default:
        if (this.chooseAll(event) || this.typeahead(event, index)) {
          event.preventDefault();
        }
        return;
    }
    event.preventDefault();
    if (next >= 0) this.focusOption(next);
  }

  /** Chooses or, with `multiple`, adds or removes the row at an index. */
  private choose(index: number): void {
    const item = this.items[index];
    const key = this.keyOf(item, index);
    if (!this.multiple) {
      if (this.selection.length === 1 && this.selection[0] === key) return;
      this.updateSelection([key]);
      return;
    }
    const rest = this.selection.filter((k) => k !== key);
    this.updateSelection(
      rest.length === this.selection.length ? [...rest, key] : rest,
    );
  }

  /** Ctrl+A, or Cmd+A: chooses every row, or none when all are chosen. */
  private chooseAll(event: KeyboardEvent): boolean {
    if (!this.multiple || event.key.toLowerCase() !== 'a') return false;
    if (!(event.ctrlKey || event.metaKey) || event.altKey) return false;
    const keys = this.items
      .map((item, i) => (item.disabled ? null : this.keyOf(item, i)))
      .filter((key): key is ListKey => key !== null);
    const all = keys.every((key) => this.selection.includes(key));
    const rest = this.selection.filter((k) => !keys.includes(k));
    this.updateSelection(all ? rest : [...rest, ...keys]);
    return true;
  }

  /** Moves to the next row whose title starts with the typed letters. */
  private typeahead(event: KeyboardEvent, index: number): boolean {
    if (event.key.length !== 1 || event.ctrlKey || event.metaKey) return false;
    if (event.altKey) return false;
    this.clearTyped();
    this.typed += normalizeText(event.key);
    this.typedTimer = setTimeout(() => (this.typed = ''), TYPEAHEAD_MS);
    const count = this.items.length;
    const start = this.typed.length > 1 ? index : index + 1;
    for (let n = 0; n < count; n++) {
      const i = (start + n) % count;
      const item = this.items[i];
      if (item.disabled) continue;
      if (normalizeText(item.title).startsWith(this.typed)) {
        this.focusOption(i);
        break;
      }
    }
    return true;
  }

  /** Stops the timer of the typed letters, keeping them. */
  private clearTyped(): void {
    if (this.typedTimer !== null) clearTimeout(this.typedTimer);
    this.typedTimer = null;
  }

  /**
   * Index of the next or the previous enabled row, without wrapping; from
   * -1 or the end, the first or the last one.
   */
  private step(index: number, delta: 1 | -1): number {
    for (let i = index + delta; i >= 0 && i < this.items.length; i += delta) {
      if (!this.items[i].disabled) return i;
    }
    return index >= 0 && index < this.items.length ? index : -1;
  }

  /** Moves the focus to the option at an index. */
  private focusOption(index: number): void {
    this.activeIndex = index;
    this.cdr.markForCheck();
    const option = this.host.nativeElement.querySelector<HTMLElement>(
      `[role="option"][data-index="${index}"]`,
    );
    option?.focus();
  }

  /** Emits and keeps a new choice. */
  private updateSelection(keys: ListKey[]): void {
    this.selection = keys;
    this.selectionChange.emit(keys);
    this.cdr.markForCheck();
  }
}
