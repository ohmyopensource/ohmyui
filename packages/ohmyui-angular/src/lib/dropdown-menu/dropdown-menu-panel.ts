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
 * @file dropdown-menu-panel.ts
 * @description DropdownMenuPanelComponent (`ohmyui-dropdown-menu-panel`): the
 * internal menu of DropdownMenuComponent and of each of its submenus: the
 * items in groups with labels and separators, with icons, check marks,
 * shortcuts and submenus, in the top layer of the page next to its anchor,
 * with the keyboard and the pointer of the WAI-ARIA menu pattern. It is not
 * part of the public API.
 */

import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  DOCUMENT,
  ElementRef,
  EventEmitter,
  Injector,
  Input,
  OnChanges,
  OnDestroy,
  Output,
  SimpleChanges,
  ViewChild,
  afterNextRender,
  inject,
  signal,
} from '@angular/core';
import { NgClass, NgTemplateOutlet } from '@angular/common';
import { RouterLink } from '@angular/router';
import {
  LucideCheck,
  LucideChevronRight,
  LucideDynamicIcon,
  LucideIconData,
} from '@lucide/angular';
import { normalizeText } from '../listbox/listbox';
import {
  placeOverlay,
  type OverlayAlign,
  type OverlayAnchorBox,
  type OverlaySide,
} from '../overlay/position';
import { splitHref, type RouterTarget } from '../router/split-href';
import type {
  DropdownMenuItem,
  DropdownMenuSize,
  DropdownMenuVariant,
} from './dropdown-menu';

/** Item that takes the focus when a menu opens, or the menu itself. */
export type MenuFocus = 'first' | 'last' | 'menu';

/** Point of the viewport, in pixels. */
export interface MenuPoint {
  /** Distance from the left edge of the viewport. */
  x: number;
  /** Distance from the top edge of the viewport. */
  y: number;
}

/** Why a menu asks to close: Escape, going back from a submenu, or Tab. */
export type MenuDismissReason = 'escape' | 'back' | 'tab';

/** Way an item acts when it is chosen. */
type MenuEntryKind =
  'action' | 'link' | 'external' | 'checkbox' | 'radio' | 'submenu';

/** An item of a menu, with its router destination. */
export interface MenuEntry extends RouterTarget {
  /** The item. */
  item: DropdownMenuItem;
  /** Position among the items of the menu, separators and labels excluded. */
  index: number;
  /** Way the item acts. */
  kind: MenuEntryKind;
  /** Key of the state of a checkbox or radio item. */
  key: string;
  /** Keys of the radio items of the same set, this one included. */
  set: string[];
}

/** Items between two separators, with the label of the group. */
interface MenuSection {
  /** Label of the group, or an empty text. */
  label: string;
  /** Id of the label. */
  labelId: string;
  /** Whether a separator comes before the group. */
  separated: boolean;
  /** Items of the group. */
  entries: MenuEntry[];
}

/** Item chosen in a menu or in one of its submenus. */
export interface MenuChoice {
  /** The chosen item. */
  entry: MenuEntry;
  /** Whether the menu closes after the choice. */
  close: boolean;
}

/**
 * Key of the state of a checkbox or radio item: its id, or else its label.
 *
 * @param item The item.
 */
export function menuItemKey(item: DropdownMenuItem): string {
  return item.id ?? item.label ?? '';
}

/** Box of a point of the viewport: an anchor without a size. */
function pointBox({ x, y }: MenuPoint): OverlayAnchorBox {
  return { top: y, bottom: y, left: x, right: x, width: 0, height: 0 };
}

/** Distance in pixels between the trigger and the menu. */
const OFFSET = 4;

/**
 * Distance in pixels between an item and its submenu, and between the
 * pointer and a menu opened at it.
 */
const SUBMENU_OFFSET = 2;

/**
 * Space in pixels above the first item of a menu, so that the first item of
 * a submenu lines up with the item that opens it.
 */
const SUBMENU_SHIFT = 5;

/** Minimum distance in pixels between a menu and the viewport edges. */
const MARGIN = 8;

/** Pause in milliseconds before the pointer opens or closes a submenu. */
const SUBMENU_DELAY = 150;

/** Pause in milliseconds after which typed letters start a new search. */
const TYPEAHEAD_RESET = 500;

let nextMenuPanelId = 0;

/**
 * Menu panel: the root menu of a DropdownMenuComponent or one of its
 * submenus, which are nested panels. The items take the focus, as the menu
 * pattern asks; each panel handles the keys and the pointer on its own
 * items and reports the choices and the requests to close to its parent.
 */
@Component({
  selector: 'ohmyui-dropdown-menu-panel',
  standalone: true,
  imports: [NgClass, NgTemplateOutlet, RouterLink, LucideDynamicIcon],
  templateUrl: './dropdown-menu-panel.html',
  styleUrl: './dropdown-menu-panel.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DropdownMenuPanelComponent implements OnChanges, OnDestroy {
  private readonly document = inject(DOCUMENT);
  private readonly injector = inject(Injector);
  private readonly cdr = inject(ChangeDetectorRef);

  /** Check mark of the checked checkbox items. */
  readonly checkIcon: LucideIconData = LucideCheck.icon;
  /** Arrow of the items that open a submenu. */
  readonly submenuIcon: LucideIconData = LucideChevronRight.icon;

  /** Entries of the menu. */
  @Input() items: DropdownMenuItem[] = [];
  /** Whether the menu is open. */
  @Input() open = false;
  /** Element next to which the menu opens. */
  @Input() anchor: HTMLElement | null = null;
  /** Point of the viewport where the menu opens, in place of `anchor`. */
  @Input() point: MenuPoint | null = null;
  /** Side of the anchor where the menu opens. */
  @Input() side: OverlaySide = 'bottom';
  /** Alignment of the menu along the side of the anchor. */
  @Input() align: OverlayAlign = 'start';
  /** Item that takes the focus when the menu opens, or none. */
  @Input() focusOnOpen: MenuFocus | null = null;
  /** Id of the menu. */
  @Input() menuId = `ohmyui-dropdown-menu-panel-${nextMenuPanelId++}`;
  /** Id of the element that names the menu. */
  @Input() labelledBy: string | null = null;
  /** Accessible name of the menu, in place of `labelledBy`. */
  @Input() ariaLabel: string | null = null;
  /** State of the checkbox and radio items, by key. */
  @Input() checked: ReadonlyMap<string, boolean> = new Map();
  /** Color of the highlighted item, the check marks and the focus ring. */
  @Input() variant: DropdownMenuVariant = 'primary';
  /** Size of the text of the items. */
  @Input() size: DropdownMenuSize = 'md';
  /** Whether the menu is a submenu, beside the item that opens it. */
  @Input() submenu = false;

  /** Emitted when an item of the menu or of a submenu is chosen. */
  @Output() chose = new EventEmitter<MenuChoice>();
  /** Emitted when the menu asks to close. */
  @Output() dismissed = new EventEmitter<MenuDismissReason>();
  /** Emitted when the pointer enters the menu. */
  @Output() entered = new EventEmitter<void>();

  @ViewChild('panel', { static: true }) private panel?: ElementRef<HTMLElement>;

  /** Groups of items between the separators. */
  sections: MenuSection[] = [];
  /** Whether the items have room for an icon or a check mark. */
  hasLead = false;
  /** Index of the item whose submenu is open, or -1. */
  readonly openSubmenu = signal(-1);
  /** Side of the items where their submenus open. */
  submenuSide: OverlaySide = 'right';

  private entries: MenuEntry[] = [];
  private hoverIndex = -1;
  private hoverTimer?: ReturnType<typeof setTimeout>;
  private typed = '';
  private typeTimer?: ReturnType<typeof setTimeout>;
  private frame = 0;

  private readonly onViewportChange = (): void => {
    const view = this.document.defaultView;
    if (!view || this.frame) return;
    this.frame = view.requestAnimationFrame(() => {
      this.frame = 0;
      this.reposition();
    });
  };

  /** CSS classes of the menu. */
  get classes(): Record<string, boolean> {
    return {
      [`ohmyui-menu--${this.variant}`]: true,
      [`ohmyui-menu--${this.size}`]: true,
      'ohmyui-menu--lead': this.hasLead,
    };
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['items']) {
      this.build();
      this.openSubmenu.set(-1);
    }
    // A new point while the menu is open opens it again, as a second right
    // click does.
    const reopened = this.open && !changes['open'] && !!changes['point'];
    if (!changes['open'] && !reopened) return;
    const panel = this.panel?.nativeElement;
    if (!panel) return;
    if (this.open) {
      if (reopened) {
        this.openSubmenu.set(-1);
      } else {
        panel.showPopover?.();
        this.listen(true);
      }
      this.reposition();
      afterNextRender(
        () => {
          if (!this.open) return;
          this.reposition();
          this.focusInitial();
        },
        { injector: this.injector },
      );
    } else {
      this.openSubmenu.set(-1);
      this.clearTimers();
      this.listen(false);
      panel.hidePopover?.();
    }
  }

  ngOnDestroy(): void {
    this.clearTimers();
    this.listen(false);
  }

  /** Role of an item. */
  roleOf(entry: MenuEntry): string {
    if (entry.kind === 'checkbox') return 'menuitemcheckbox';
    if (entry.kind === 'radio') return 'menuitemradio';
    return 'menuitem';
  }

  /** Whether a checkbox or radio item is checked. */
  isChecked(entry: MenuEntry): boolean {
    return this.checked.get(entry.key) ?? false;
  }

  /** Value of `aria-checked`: the state of checkbox and radio items only. */
  ariaChecked(entry: MenuEntry): boolean | null {
    return entry.kind === 'checkbox' || entry.kind === 'radio'
      ? this.isChecked(entry)
      : null;
  }

  /** Id of an item. */
  itemId(entry: MenuEntry): string {
    return `${this.menuId}-item-${entry.index}`;
  }

  /** Id of the submenu of an item. */
  submenuId(entry: MenuEntry): string {
    return `${this.menuId}-submenu-${entry.index}`;
  }

  /** CSS classes of an item. */
  itemClasses(entry: MenuEntry): Record<string, boolean> {
    return {
      'ohmyui-menu__item--danger': !!entry.item.danger,
      'ohmyui-menu__item--disabled': !!entry.item.disabled,
    };
  }

  /** Handles the keys on the items of this menu. */
  onKeydown(event: KeyboardEvent): void {
    const panel = this.panel?.nativeElement;
    const target = event.target as HTMLElement | null;
    // Keys on the items of a submenu belong to the submenu.
    if (!panel || !target || target.closest('.ohmyui-menu') !== panel) return;
    const items = this.focusables();
    const current = items.indexOf(target);
    const entry = this.entryOf(target);
    const rtl = this.isRtl();
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        this.focusAt(items, current + 1);
        return;
      case 'ArrowUp':
        event.preventDefault();
        this.focusAt(items, current < 0 ? items.length - 1 : current - 1);
        return;
      case 'Home':
      case 'PageUp':
        event.preventDefault();
        this.focusAt(items, 0);
        return;
      case 'End':
      case 'PageDown':
        event.preventDefault();
        this.focusAt(items, items.length - 1);
        return;
      case 'Escape':
        event.preventDefault();
        event.stopPropagation();
        this.dismissed.emit(this.submenu ? 'back' : 'escape');
        return;
      case 'Tab':
        this.dismissed.emit('tab');
        return;
    }
    const forward = rtl ? 'ArrowLeft' : 'ArrowRight';
    const back = rtl ? 'ArrowRight' : 'ArrowLeft';
    if (event.key === forward && entry?.kind === 'submenu') {
      event.preventDefault();
      this.showSubmenu(entry, true);
      return;
    }
    if (event.key === back && this.submenu) {
      event.preventDefault();
      this.dismissed.emit('back');
      return;
    }
    if ((event.key === 'Enter' || event.key === ' ') && entry) {
      event.preventDefault();
      this.activate(entry, target, event.key === 'Enter' ? 'enter' : 'space');
      return;
    }
    if (
      event.key.length === 1 &&
      !event.ctrlKey &&
      !event.metaKey &&
      !event.altKey
    ) {
      this.typeahead(event.key, items, current);
    }
  }

  /** Chooses the clicked item of this menu. */
  onClick(event: MouseEvent): void {
    const target = this.itemOf(event);
    if (!target) return;
    if (target.entry.item.disabled) {
      event.preventDefault();
      return;
    }
    this.activate(target.entry, target.element, 'click');
  }

  /**
   * Highlights the item of this menu under the mouse and opens or closes the
   * submenus after a pause, so that the pointer can cross other items on the
   * way to a submenu.
   */
  onPointerMove(event: PointerEvent): void {
    const target = this.itemOf(event);
    if (!target || event.pointerType !== 'mouse') return;
    const { entry, element } = target;
    if (entry.item.disabled) return;
    if (this.document.activeElement !== element) {
      element.focus({ preventScroll: true });
    }
    if (this.hoverIndex === entry.index) return;
    this.hoverIndex = entry.index;
    clearTimeout(this.hoverTimer);
    this.hoverTimer = undefined;
    const open = this.openSubmenu();
    if (open === entry.index) return;
    if (entry.kind !== 'submenu' && open === -1) return;
    this.hoverTimer = setTimeout(() => {
      this.hoverTimer = undefined;
      if (entry.kind === 'submenu') this.showSubmenu(entry, false);
      else this.hideSubmenu();
    }, SUBMENU_DELAY);
  }

  /** Keeps the open submenu while the pointer is on it. */
  keepSubmenu(): void {
    clearTimeout(this.hoverTimer);
    this.hoverTimer = undefined;
    this.hoverIndex = this.openSubmenu();
  }

  /**
   * Closes a submenu that asks to close, with the focus back on its item,
   * or passes Tab on to the parent menu.
   */
  onSubmenuDismissed(entry: MenuEntry, reason: MenuDismissReason): void {
    if (reason === 'tab') {
      this.dismissed.emit('tab');
      return;
    }
    this.hideSubmenu();
    this.itemElement(entry)?.focus();
  }

  /**
   * Moves the menu next to its anchor, with a height that fits the
   * viewport.
   */
  reposition(): void {
    const panel = this.panel?.nativeElement;
    const view = this.document.defaultView;
    const anchor = this.point
      ? pointBox(this.point)
      : this.anchor?.getBoundingClientRect();
    if (!panel || !anchor || !view || !this.open) return;
    const viewport = {
      width: this.document.documentElement.clientWidth || view.innerWidth,
      height: view.innerHeight,
    };
    const vertical = this.side === 'top' || this.side === 'bottom';
    const room = vertical
      ? Math.max(viewport.height - anchor.bottom, anchor.top) - OFFSET - MARGIN
      : viewport.height - 2 * MARGIN;
    panel.style.maxHeight = `${Math.max(room, 0)}px`;
    if (vertical && !this.submenu) {
      panel.style.minWidth = `max(var(--ohmyui-dropdown-menu-min-width), ${anchor.width}px)`;
    }
    const placement = placeOverlay(
      anchor,
      // The layout size: the enter animation scales the menu.
      { width: panel.offsetWidth, height: panel.offsetHeight },
      viewport,
      this.side,
      this.align,
      this.submenu || this.point ? SUBMENU_OFFSET : OFFSET,
      MARGIN,
      this.isRtl(),
    );
    const top = this.submenu
      ? Math.max(MARGIN, placement.top - SUBMENU_SHIFT)
      : placement.top;
    panel.style.top = `${top}px`;
    panel.style.left = `${placement.left}px`;
    panel.dataset['side'] = placement.side;
  }

  /** Splits the entries into groups and items. */
  private build(): void {
    const sections: MenuSection[] = [];
    const entries: MenuEntry[] = [];
    let section: MenuSection | null = null;
    let separated = false;
    const start = (label: string): MenuSection => {
      const next: MenuSection = {
        label,
        labelId: `${this.menuId}-group-${sections.length}`,
        separated: separated && sections.length > 0,
        entries: [],
      };
      separated = false;
      sections.push(next);
      return next;
    };
    for (const item of this.items ?? []) {
      const type = item.type ?? 'item';
      if (type === 'separator') {
        section = null;
        separated = true;
      } else if (type === 'label') {
        section = start(item.label ?? '');
      } else {
        section ??= start('');
        const entry: MenuEntry = {
          item,
          index: entries.length,
          kind: this.kindOf(item),
          key: menuItemKey(item),
          set: [],
          ...splitHref(item.href && !item.external ? item.href : ''),
        };
        section.entries.push(entry);
        entries.push(entry);
      }
    }
    for (const group of sections) {
      for (const entry of group.entries) {
        if (entry.kind !== 'radio') continue;
        const name = entry.item.group;
        const set = name
          ? entries.filter((other) => other.item.group === name)
          : group.entries.filter((other) => !other.item.group);
        entry.set = set
          .filter((other) => other.kind === 'radio')
          .map((other) => other.key);
      }
    }
    this.sections = sections.filter((group) => group.entries.length > 0);
    this.entries = entries;
    this.hasLead = entries.some(
      (entry) =>
        !!entry.item.icon ||
        entry.kind === 'checkbox' ||
        entry.kind === 'radio',
    );
  }

  private kindOf(item: DropdownMenuItem): MenuEntryKind {
    if (item.children?.length) return 'submenu';
    if (item.type === 'checkbox') return 'checkbox';
    if (item.type === 'radio') return 'radio';
    if (item.href) return item.external ? 'external' : 'link';
    return 'action';
  }

  /** Chooses an item, or opens its submenu. */
  private activate(
    entry: MenuEntry,
    element: HTMLElement,
    trigger: 'enter' | 'space' | 'click',
  ): void {
    if (entry.item.disabled) return;
    if (entry.kind === 'submenu') {
      this.showSubmenu(entry, trigger !== 'click');
      return;
    }
    if (
      (entry.kind === 'link' || entry.kind === 'external') &&
      trigger !== 'click'
    ) {
      // A click follows the link; its handler reports the choice.
      element.click();
      return;
    }
    const toggles = entry.kind === 'checkbox' || entry.kind === 'radio';
    this.chose.emit({ entry, close: !toggles || trigger === 'enter' });
  }

  /**
   * Opens the submenu of an item.
   *
   * @param entry The item.
   * @param focus Whether the first item of the submenu takes the focus.
   */
  private showSubmenu(entry: MenuEntry, focus: boolean): void {
    clearTimeout(this.hoverTimer);
    this.hoverTimer = undefined;
    this.hoverIndex = entry.index;
    this.submenuSide = this.isRtl() ? 'left' : 'right';
    this.openSubmenu.set(entry.index);
    this.cdr.markForCheck();
    if (!focus) return;
    afterNextRender(
      () => {
        const submenu = this.panel?.nativeElement.querySelector<HTMLElement>(
          `#${this.submenuId(entry)}`,
        );
        if (submenu) this.focusables(submenu)[0]?.focus();
      },
      { injector: this.injector },
    );
  }

  private hideSubmenu(): void {
    clearTimeout(this.hoverTimer);
    this.hoverTimer = undefined;
    this.openSubmenu.set(-1);
    this.cdr.markForCheck();
  }

  /** Gives the focus to the item asked for when the menu opens. */
  private focusInitial(): void {
    const items = this.focusables();
    if (this.focusOnOpen === 'first') items[0]?.focus();
    else if (this.focusOnOpen === 'last') items[items.length - 1]?.focus();
    else if (this.focusOnOpen === 'menu') {
      this.panel?.nativeElement.focus({ preventScroll: true });
    }
  }

  /** Focuses the item at a position, wrapping around the ends. */
  private focusAt(items: HTMLElement[], index: number): void {
    if (!items.length) return;
    items[(index + items.length) % items.length].focus();
  }

  /** Focuses the next item whose label starts with the typed letters. */
  private typeahead(key: string, items: HTMLElement[], current: number): void {
    clearTimeout(this.typeTimer);
    this.typed += normalizeText(key);
    this.typeTimer = setTimeout(() => (this.typed = ''), TYPEAHEAD_RESET);
    const repeated = [...this.typed].every((char) => char === this.typed[0]);
    const term = repeated ? this.typed[0] : this.typed;
    const start = repeated || current < 0 ? current + 1 : current;
    for (let step = 0; step < items.length; step++) {
      const element = items[(start + step + items.length) % items.length];
      const label = normalizeText(this.entryOf(element)?.item.label ?? '');
      if (label.startsWith(term)) {
        element.focus();
        return;
      }
    }
  }

  /** Enabled items of a menu, without the items of its submenus. */
  private focusables(menu = this.panel?.nativeElement): HTMLElement[] {
    if (!menu) return [];
    return Array.from(
      menu.querySelectorAll<HTMLElement>('[data-menu-item]'),
    ).filter(
      (element) =>
        element.closest('.ohmyui-menu') === menu &&
        element.getAttribute('aria-disabled') !== 'true',
    );
  }

  /**
   * Item of this menu where an event happened, without the items of its
   * submenus, which handle their own events.
   */
  private itemOf(
    event: Event,
  ): { entry: MenuEntry; element: HTMLElement } | null {
    const panel = this.panel?.nativeElement;
    const element = (event.target as HTMLElement | null)?.closest<HTMLElement>(
      '[data-menu-item]',
    );
    if (!panel || !element || element.closest('.ohmyui-menu') !== panel) {
      return null;
    }
    const entry = this.entryOf(element);
    return entry ? { entry, element } : null;
  }

  private entryOf(element: HTMLElement): MenuEntry | undefined {
    const index = element.dataset['menuItem'];
    return index === undefined ? undefined : this.entries[Number(index)];
  }

  private itemElement(entry: MenuEntry): HTMLElement | null {
    return (
      this.panel?.nativeElement.querySelector<HTMLElement>(
        `#${this.itemId(entry)}`,
      ) ?? null
    );
  }

  private isRtl(): boolean {
    const panel = this.panel?.nativeElement;
    const view = this.document.defaultView;
    return (
      !!panel && !!view && view.getComputedStyle(panel).direction === 'rtl'
    );
  }

  private clearTimers(): void {
    clearTimeout(this.hoverTimer);
    clearTimeout(this.typeTimer);
    this.hoverTimer = undefined;
    this.hoverIndex = -1;
    this.typed = '';
  }

  /** Adds or removes the listeners that keep the menu next to its anchor. */
  private listen(on: boolean): void {
    const view = this.document.defaultView;
    if (!view) return;
    if (on) {
      view.addEventListener('scroll', this.onViewportChange, true);
      view.addEventListener('resize', this.onViewportChange);
      return;
    }
    view.removeEventListener('scroll', this.onViewportChange, true);
    view.removeEventListener('resize', this.onViewportChange);
    if (this.frame) {
      view.cancelAnimationFrame(this.frame);
      this.frame = 0;
    }
  }
}
