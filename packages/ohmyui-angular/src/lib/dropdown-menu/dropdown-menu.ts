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
 * @file dropdown-menu.ts
 * @description DropdownMenuComponent (`ohmyui-dropdown-menu`): a menu of
 * actions that opens from a button, with icons, shortcuts, groups with
 * labels, separators, checkbox and radio items, links and submenus, in
 * eight colors and four sizes.
 */

import {
  ChangeDetectionStrategy,
  Component,
  DOCUMENT,
  ElementRef,
  EventEmitter,
  Input,
  OnChanges,
  OnDestroy,
  Output,
  SimpleChanges,
  inject,
  signal,
} from '@angular/core';
import { LucideIconData } from '@lucide/angular';
import type { OverlayAlign, OverlaySide } from '../overlay/position';
import {
  DropdownMenuPanelComponent,
  menuItemKey,
  type MenuChoice,
  type MenuDismissReason,
  type MenuFocus,
} from './dropdown-menu-panel';

/** Kind of entry in a menu. */
export type DropdownMenuItemType =
  'item' | 'checkbox' | 'radio' | 'separator' | 'label';

/** Color of the highlighted item, the check marks and the focus ring. */
export type DropdownMenuVariant =
  | 'primary'
  | 'secondary'
  | 'tertiary'
  | 'success'
  | 'warning'
  | 'error'
  | 'info'
  | 'neutral';

/** Size of the text of the items: 11, 13, 15 or 17 pixels. */
export type DropdownMenuSize = 'xs' | 'sm' | 'md' | 'lg';

/** Side of the trigger where the menu opens. */
export type DropdownMenuSide = OverlaySide;

/** Alignment of the menu along the side of the trigger. */
export type DropdownMenuAlign = OverlayAlign;

/** An entry of a menu: an item, a separator or the label of a group. */
export interface DropdownMenuItem {
  /**
   * Kind of entry: an action or a link (`item`, the default), a `checkbox`
   * or `radio` item, a `separator`, or the `label` of the items that follow
   * it up to the next separator or label.
   */
  type?: DropdownMenuItemType;
  /**
   * Identifier of the item, emitted with `selected`. It is also the key of
   * the state of checkbox and radio items; without it the label is used.
   */
  id?: string;
  /** Text of the item, or of the group label. */
  label?: string;
  /**
   * Icon before the label. Checkbox and radio items show their state in its
   * place.
   */
  icon?: LucideIconData | null;
  /**
   * Keyboard shortcut shown at the end, such as `Ctrl+K`. The menu shows it
   * and the application handles it.
   */
  shortcut?: string;
  /**
   * Destination: a router path, with an optional query string and fragment,
   * or a URL with `external`. The item is then a link.
   */
  href?: string;
  /** Whether `href` is a URL outside the application, opened by the browser. */
  external?: boolean;
  /** Whether a checkbox or radio item starts checked. */
  checked?: boolean;
  /**
   * Name of the set of a radio item: one radio item per set is checked.
   * Radio items without a name form one set with the others of their group.
   */
  group?: string;
  /** Whether the item is in the color of errors, for destructive actions. */
  danger?: boolean;
  /** Whether the item cannot be chosen. */
  disabled?: boolean;
  /** Entries of a submenu that opens beside the item. */
  children?: DropdownMenuItem[];
}

/** Item chosen in the menu. */
export interface DropdownMenuSelectEvent {
  /** The chosen item. */
  item: DropdownMenuItem;
  /** New state of a checkbox or radio item, or null for the other items. */
  checked: boolean | null;
}

let nextDropdownMenuId = 0;

/**
 * Menu of actions that opens from a button, following the WAI-ARIA menu
 * button pattern. Open it with the `ohmyuiMenuTrigger` directive on a native
 * button: the menu opens in the top layer of the page, on the chosen side
 * of the button, and moves to the other side when there is no room. The
 * arrow keys, Home, End and typed letters move through the items, Enter or
 * Space chooses, Escape closes and gives the focus back to the button.
 * Checkbox and radio items keep their state and keep the menu open on click
 * and Space; the other items close it.
 */
@Component({
  selector: 'ohmyui-dropdown-menu',
  standalone: true,
  imports: [DropdownMenuPanelComponent],
  templateUrl: './dropdown-menu.html',
  styleUrl: './dropdown-menu.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[attr.title]': 'null',
    '(focusout)': 'onFocusOut($event)',
  },
})
export class DropdownMenuComponent implements OnChanges, OnDestroy {
  private readonly document = inject(DOCUMENT);
  private readonly host: ElementRef<HTMLElement> = inject(ElementRef);

  /** Id of the menu, referenced by the trigger. */
  readonly menuId = `ohmyui-dropdown-menu-${nextDropdownMenuId++}`;
  /** Whether the menu is open. */
  readonly isOpen = signal(false);
  /** State of the checkbox and radio items, by key. */
  readonly checked = signal<ReadonlyMap<string, boolean>>(new Map());

  /** Entries of the menu. */
  @Input() items: DropdownMenuItem[] = [];
  /** Color of the highlighted item, the check marks and the focus ring. */
  @Input() variant: DropdownMenuVariant = 'primary';
  /** Size of the text of the items. */
  @Input() size: DropdownMenuSize = 'md';
  /** Side of the trigger where the menu opens. */
  @Input() side: DropdownMenuSide = 'bottom';
  /**
   * Alignment of the menu along the side of the trigger. Above or below it,
   * `start` and `end` follow the reading direction of the page.
   */
  @Input() align: DropdownMenuAlign = 'start';
  /**
   * Accessible name of the menu, in place of the text of its trigger, which
   * names it by default.
   */
  @Input() ariaLabel = '';

  /** Emitted when an item is chosen. */
  @Output() selected = new EventEmitter<DropdownMenuSelectEvent>();
  /** Emitted when the menu opens. */
  @Output() opened = new EventEmitter<void>();
  /** Emitted when the menu closes. */
  @Output() closed = new EventEmitter<void>();

  /** Element next to which the menu opens, usually its trigger. */
  anchor: HTMLElement | null = null;
  /** Id of the element that names the menu. */
  labelledBy: string | null = null;
  /** Item that takes the focus when the menu opens. */
  focusOnOpen: MenuFocus = 'first';

  private readonly onPointerDown = (event: PointerEvent): void => {
    if (!this.contains(event.target)) this.close();
  };

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['items']) this.checked.set(this.initialState(this.items));
  }

  /**
   * Opens the menu next to an anchor.
   *
   * @param anchor Element next to which the menu opens, usually its trigger,
   * which names the menu and takes the focus back when it closes.
   * @param focus Item that takes the focus: the first or the last, or the
   * menu itself, as after a click, so that the arrow keys start from either
   * end.
   */
  open(anchor?: HTMLElement, focus: MenuFocus = 'first'): void {
    if (this.isOpen()) return;
    this.anchor = anchor ?? this.anchor;
    this.labelledBy = this.anchor?.id || null;
    this.focusOnOpen = focus;
    this.isOpen.set(true);
    this.document.addEventListener('pointerdown', this.onPointerDown, true);
    this.opened.emit();
  }

  /**
   * Closes the menu and its submenus.
   *
   * @param restoreFocus Whether the focus goes back to the anchor.
   */
  close(restoreFocus = false): void {
    if (!this.isOpen()) return;
    this.isOpen.set(false);
    this.document.removeEventListener('pointerdown', this.onPointerDown, true);
    if (restoreFocus) this.anchor?.focus();
    this.closed.emit();
  }

  /**
   * Opens the menu when it is closed and closes it when it is open.
   *
   * @param anchor Element next to which the menu opens.
   * @param focus Item that takes the focus when the menu opens.
   */
  toggle(anchor?: HTMLElement, focus: MenuFocus = 'first'): void {
    if (this.isOpen()) this.close();
    else this.open(anchor, focus);
  }

  /** Updates the state of a checkbox or radio item and emits `selected`. */
  onChose(choice: MenuChoice): void {
    const { entry } = choice;
    let checked: boolean | null = null;
    if (entry.kind === 'checkbox' || entry.kind === 'radio') {
      const state = new Map(this.checked());
      checked = entry.kind === 'radio' || !state.get(entry.key);
      if (entry.kind === 'radio') {
        for (const key of entry.set) state.set(key, false);
      }
      state.set(entry.key, checked);
      this.checked.set(state);
    }
    this.selected.emit({ item: entry.item, checked });
    if (choice.close) this.close(true);
  }

  /**
   * Closes the menu on Escape or Tab, with the focus back on the trigger.
   * After Tab the browser moves the focus on from there.
   */
  onDismissed(reason: MenuDismissReason): void {
    if (reason !== 'back') this.close(true);
  }

  /** Closes the menu when the focus moves outside it and its anchor. */
  onFocusOut(event: FocusEvent): void {
    const next = event.relatedTarget;
    if (next && !this.contains(next)) this.close();
  }

  ngOnDestroy(): void {
    this.document.removeEventListener('pointerdown', this.onPointerDown, true);
  }

  /** Whether a node is inside the menu, its submenus or its anchor. */
  private contains(target: EventTarget | null): boolean {
    const node = target as Node | null;
    return (
      !!node &&
      (this.host.nativeElement.contains(node) || !!this.anchor?.contains(node))
    );
  }

  /** State of the checkbox and radio items of the entries and submenus. */
  private initialState(
    items: DropdownMenuItem[],
    state = new Map<string, boolean>(),
  ): Map<string, boolean> {
    for (const item of items ?? []) {
      if (item.type === 'checkbox' || item.type === 'radio') {
        state.set(menuItemKey(item), !!item.checked);
      }
      if (item.children) this.initialState(item.children, state);
    }
    return state;
  }
}
