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
 * @file dropdown-menu-panel.tsx
 * @description DropdownMenuPanel (`ohmyui-dropdown-menu-panel`): the internal
 * menu of DropdownMenu, of ContextMenu and of each of their submenus: the
 * items in groups with labels and separators, with icons, check marks,
 * shortcuts and submenus, in the top layer of the page next to its anchor or
 * at a point, with the keyboard and the pointer of the WAI-ARIA menu pattern.
 * It is not part of the public API.
 */

'use client';

import {
  Fragment,
  createElement,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
  type ReactNode,
  type Ref,
} from 'react';
import { Check, ChevronRight } from 'lucide-react';
import {
  menuContent,
  menuMaxHeight,
  placeMenu,
  pointBox,
  typedItemIndex,
  type MenuAnchorKind,
  type MenuEntry as CoreMenuEntry,
  type MenuPoint,
  type MenuState,
  type OverlayAlign,
  type OverlayAnchorBox,
  type OverlaySide,
} from '@ohmyopensource/ohmyui-core-js';
import { isRouterClick, useOhmyuiRouter } from '../router/router.js';
import { anchorBox } from '../utils/anchor.js';
import { classNames } from '../utils/class-names.js';
import { isRtl } from '../utils/direction.js';
import { mergeRefs } from '../utils/merge-refs.js';
import { moveOverlay, useTopLayer, viewportSize } from '../utils/top-layer.js';
import type {
  OhmyuiDropdownMenuItem,
  OhmyuiDropdownMenuSize,
  OhmyuiDropdownMenuVariant,
} from './dropdown-menu.js';

/** An item of a menu, with its router destination. */
export type MenuEntry = CoreMenuEntry<OhmyuiDropdownMenuItem>;

/**
 * Item that takes the focus when a menu opens, the menu itself, or null to
 * leave the focus where it is. A new object asks for the focus again.
 */
export interface MenuFocusRequest {
  target: 'first' | 'last' | 'menu' | null;
}

/** Why a menu asks to close: Escape, going back from a submenu, or Tab. */
export type MenuDismissReason = 'escape' | 'back' | 'tab';

/** Submenu open beside its item. */
interface OpenSubmenu extends MenuFocusRequest {
  /** Index of the item. */
  index: number;
  /** Side of the item where the submenu opens. */
  side: OverlaySide;
}

/** Props of DropdownMenuPanel. */
export interface DropdownMenuPanelProps {
  /** Entries of the menu. */
  items: readonly OhmyuiDropdownMenuItem[];
  /** Whether the menu is open. */
  open: boolean;
  /** Where the focus goes when the menu opens. */
  focus: MenuFocusRequest | null;
  /** Id of the menu. */
  id: string;
  /** Id of the element that names the menu. */
  labelledBy?: string;
  /** Accessible name of the menu, in place of `labelledBy`. */
  ariaLabel?: string;
  /** State of the checkbox and radio items, by key. */
  checked: MenuState;
  /** Color of the highlighted item, the check marks and the focus ring. */
  variant: OhmyuiDropdownMenuVariant;
  /** Size of the text of the items. */
  size: OhmyuiDropdownMenuSize;
  /** Side of the anchor where the menu opens. */
  side: OverlaySide;
  /** Alignment of the menu along the side of the anchor. */
  align: OverlayAlign;
  /**
   * Whether the menu is a submenu, next to the item before it. Otherwise it
   * is at `point`, or next to the first element of its parent, the trigger.
   */
  submenu?: boolean;
  /** Point of the viewport where a context menu opens. */
  point?: MenuPoint;
  /**
   * Called when an item of the menu or of a submenu is chosen, with whether
   * the menu closes after the choice.
   */
  onChose: (entry: MenuEntry, close: boolean) => void;
  /** Called when the menu asks to close. */
  onDismissed: (reason: MenuDismissReason) => void;
  /** Called when the pointer enters the menu. */
  onEntered?: () => void;
  /** Element of the menu. */
  ref?: Ref<HTMLDivElement>;
}

/** Pause in milliseconds before the pointer opens or closes a submenu. */
const SUBMENU_DELAY = 150;
/** Pause in milliseconds after which typed letters start a new search. */
const TYPEAHEAD_RESET = 500;

/** Items of a menu, without the items of its submenus. */
function ownItems(menu: HTMLElement): HTMLElement[] {
  return Array.from(
    menu.querySelectorAll<HTMLElement>('[data-menu-item]'),
  ).filter((item) => item.closest('.ohmyui-menu') === menu);
}

/** Items of a menu that can take the focus. */
function enabledItems(menu: HTMLElement): HTMLElement[] {
  return ownItems(menu).filter(
    (item) => item.getAttribute('aria-disabled') !== 'true',
  );
}

/** Focuses the item at a position, wrapping around the ends. */
function focusAt(items: readonly HTMLElement[], index: number): void {
  if (items.length) items[(index + items.length) % items.length].focus();
}

/** Icon, label, shortcut and arrow of an item. */
function MenuItemContent({
  entry,
  checked,
}: {
  entry: MenuEntry;
  checked: boolean;
}) {
  const { item, kind } = entry;
  // The state of checkbox and radio items takes the place of the icon.
  let lead: ReactNode = item.icon;
  if (kind === 'checkbox') lead = checked ? <Check /> : null;
  if (kind === 'radio') {
    lead = checked ? <span className="ohmyui-menu__dot" /> : null;
  }
  let trail: ReactNode = null;
  if (kind === 'submenu') {
    trail = (
      <span className="ohmyui-menu__arrow" aria-hidden="true">
        <ChevronRight />
      </span>
    );
  } else if (item.shortcut) {
    trail = <kbd className="ohmyui-menu__shortcut">{item.shortcut}</kbd>;
  }
  return (
    <>
      <span className="ohmyui-menu__lead" aria-hidden="true">
        {lead}
      </span>
      <span className="ohmyui-menu__text">{item.label}</span>
      <span className="ohmyui-menu__trail">{trail}</span>
    </>
  );
}

/**
 * Menu panel: the root menu of a DropdownMenu or a ContextMenu, or one of its
 * submenus, which are nested panels. The items take the focus, as the menu
 * pattern asks; each panel handles the keys and the pointer on its own items
 * and reports the choices and the requests to close to its parent.
 */
export function DropdownMenuPanel({
  items,
  open,
  focus,
  id,
  labelledBy,
  ariaLabel,
  checked,
  variant,
  size,
  side,
  align,
  submenu = false,
  point,
  onChose,
  onDismissed,
  onEntered,
  ref,
}: DropdownMenuPanelProps) {
  const router = useOhmyuiRouter();
  const panel = useRef<HTMLDivElement>(null);
  const panelRef = useMemo(() => mergeRefs(panel, ref), [ref]);
  const { sections, entries, lead } = useMemo(
    () => menuContent(items),
    [items],
  );
  const [opened, setOpened] = useState<OpenSubmenu | null>(null);
  // A closed menu opens again without its submenu.
  if (!open && opened) setOpened(null);

  const hoverIndex = useRef(-1);
  const hoverTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const typed = useRef('');
  const typeTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => {
    if (!open) return undefined;
    return () => {
      clearTimeout(hoverTimer.current);
      clearTimeout(typeTimer.current);
      hoverIndex.current = -1;
      typed.current = '';
    };
  }, [open]);

  /** Box that the menu opens next to, and what it is. */
  function anchorOf(
    menu: HTMLElement,
  ): [OverlayAnchorBox | null, MenuAnchorKind] {
    const host = menu.parentElement;
    if (submenu) {
      const item = host?.previousElementSibling;
      return [item?.getBoundingClientRect() ?? null, 'item'];
    }
    if (point) return [pointBox(point), 'point'];
    return [anchorBox(host?.parentElement ?? null), 'button'];
  }

  useTopLayer(panel, open, () => {
    const menu = panel.current;
    if (!menu) return;
    const [anchor, from] = anchorOf(menu);
    if (!anchor) return;
    const viewport = viewportSize();
    menu.style.maxHeight = `${menuMaxHeight(anchor, viewport, side)}px`;
    if (from === 'button' && (side === 'top' || side === 'bottom')) {
      menu.style.minWidth = `max(var(--ohmyui-dropdown-menu-min-width), ${anchor.width}px)`;
    }
    moveOverlay(
      menu,
      placeMenu(
        anchor,
        // The layout size: the enter animation scales the menu.
        { width: menu.offsetWidth, height: menu.offsetHeight },
        viewport,
        { from, side, align, rtl: isRtl(menu) },
      ),
    );
  });

  useLayoutEffect(() => {
    const menu = panel.current;
    if (!open || !menu || !focus?.target) return;
    const controls = enabledItems(menu);
    if (focus.target === 'first') focusAt(controls, 0);
    else if (focus.target === 'last') focusAt(controls, -1);
    else menu.focus({ preventScroll: true });
  }, [open, focus]);

  /** Item of an element of this menu. */
  function entryOf(element: HTMLElement): MenuEntry | undefined {
    return entries[Number(element.dataset['menuItem'] ?? -1)];
  }

  /**
   * Element of the item of this menu where an event happened. The items of
   * the submenus handle their own events.
   */
  function itemAt(target: EventTarget): HTMLElement | null {
    if (!(target instanceof Element)) return null;
    const element = target.closest<HTMLElement>('[data-menu-item]');
    return element?.closest('.ohmyui-menu') === panel.current ? element : null;
  }

  /**
   * Opens the submenu of an item.
   *
   * @param entry The item.
   * @param target Item of the submenu that takes the focus, or null.
   */
  function showSubmenu(entry: MenuEntry, target: 'first' | null): void {
    clearTimeout(hoverTimer.current);
    hoverIndex.current = entry.index;
    setOpened({
      index: entry.index,
      side: isRtl(panel.current) ? 'left' : 'right',
      target,
    });
  }

  /** Closes the open submenu. */
  function hideSubmenu(): void {
    clearTimeout(hoverTimer.current);
    setOpened(null);
  }

  /** Keeps the open submenu while the pointer is on it. */
  function keepSubmenu(): void {
    clearTimeout(hoverTimer.current);
    hoverIndex.current = opened?.index ?? -1;
  }

  /**
   * Closes a submenu that asks to close, with the focus back on its item, or
   * passes Tab on to the parent menu.
   */
  function dismissSubmenu(entry: MenuEntry, reason: MenuDismissReason): void {
    if (reason === 'tab') {
      onDismissed('tab');
      return;
    }
    if (panel.current) ownItems(panel.current)[entry.index]?.focus();
    hideSubmenu();
  }

  /** Chooses an item, or opens its submenu. */
  function activate(
    entry: MenuEntry,
    element: HTMLElement,
    cause: 'enter' | 'space' | 'click',
  ): void {
    const { kind } = entry;
    if (entry.item.disabled) return;
    if (kind === 'submenu') {
      showSubmenu(entry, cause === 'click' ? null : 'first');
    } else if ((kind === 'link' || kind === 'external') && cause !== 'click') {
      // A click follows the link; its handler reports the choice.
      element.click();
    } else {
      const toggles = kind === 'checkbox' || kind === 'radio';
      onChose(entry, !toggles || cause === 'enter');
    }
  }

  /** Focuses the next item whose label starts with the typed letters. */
  function search(
    letter: string,
    controls: readonly HTMLElement[],
    current: number,
  ): void {
    clearTimeout(typeTimer.current);
    typed.current += letter;
    typeTimer.current = setTimeout(() => {
      typed.current = '';
    }, TYPEAHEAD_RESET);
    const labels = controls.map(
      (control) => entryOf(control)?.item.label ?? '',
    );
    controls[typedItemIndex(labels, typed.current, current)]?.focus();
  }

  /** Handles the keys on this menu and on its items. */
  function handleKeyDown(event: KeyboardEvent<HTMLElement>): void {
    const menu = panel.current;
    const target = event.target;
    if (!menu || !(target instanceof HTMLElement)) return;
    // The keys on the items of a submenu belong to the submenu.
    if (target.closest('.ohmyui-menu') !== menu) return;
    const { key } = event;
    const controls = enabledItems(menu);
    const current = controls.indexOf(target);
    const entry = entryOf(target);
    const [back, forward] = isRtl(menu)
      ? ['ArrowRight', 'ArrowLeft']
      : ['ArrowLeft', 'ArrowRight'];
    if (key === 'Tab') {
      onDismissed('tab');
    } else if (key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      onDismissed(submenu ? 'back' : 'escape');
    } else if (key === 'ArrowDown') {
      event.preventDefault();
      focusAt(controls, current + 1);
    } else if (key === 'ArrowUp') {
      event.preventDefault();
      focusAt(controls, current < 0 ? -1 : current - 1);
    } else if (key === 'Home' || key === 'PageUp') {
      event.preventDefault();
      focusAt(controls, 0);
    } else if (key === 'End' || key === 'PageDown') {
      event.preventDefault();
      focusAt(controls, -1);
    } else if (key === forward && entry?.kind === 'submenu') {
      event.preventDefault();
      showSubmenu(entry, 'first');
    } else if (key === back && submenu) {
      event.preventDefault();
      onDismissed('back');
    } else if ((key === 'Enter' || key === ' ') && entry) {
      event.preventDefault();
      activate(entry, target, key === 'Enter' ? 'enter' : 'space');
    } else if (
      key.length === 1 &&
      !event.ctrlKey &&
      !event.metaKey &&
      !event.altKey
    ) {
      search(key, controls, current);
    }
  }

  /**
   * Chooses the clicked item of this menu. A plain click on a link to the
   * application opens its path with the router, if there is one.
   */
  function handleClick(event: MouseEvent<HTMLElement>): void {
    const element = itemAt(event.target);
    const entry = element && entryOf(element);
    if (!entry) return;
    if (entry.item.disabled) {
      event.preventDefault();
      return;
    }
    if (entry.kind === 'link' && router && isRouterClick(event)) {
      event.preventDefault();
      router.navigate(entry.item.href ?? '');
    }
    activate(entry, element, 'click');
  }

  /**
   * Highlights the item of this menu under the mouse and opens or closes the
   * submenus after a pause, so that the pointer can cross other items on the
   * way to a submenu.
   */
  function handlePointerMove(event: PointerEvent<HTMLElement>): void {
    const element = itemAt(event.target);
    const entry = element && entryOf(element);
    if (!entry || entry.item.disabled || event.pointerType !== 'mouse') return;
    if (document.activeElement !== element) {
      element.focus({ preventScroll: true });
    }
    if (hoverIndex.current === entry.index) return;
    hoverIndex.current = entry.index;
    clearTimeout(hoverTimer.current);
    if (opened?.index === entry.index) return;
    if (entry.kind !== 'submenu' && !opened) return;
    hoverTimer.current = setTimeout(() => {
      if (entry.kind === 'submenu') showSubmenu(entry, null);
      else hideSubmenu();
    }, SUBMENU_DELAY);
  }

  /** An item of the menu, with its submenu. */
  function renderItem(entry: MenuEntry): ReactNode {
    const { item, kind } = entry;
    const isChecked = checked.get(entry.key) ?? false;
    const itemId = `${id}-item-${entry.index}`;
    const attributes = {
      id: itemId,
      className: classNames({
        'ohmyui-menu__item': true,
        'ohmyui-menu__item--danger': !!item.danger,
        'ohmyui-menu__item--disabled': !!item.disabled,
      }),
      tabIndex: -1,
      'data-menu-item': entry.index,
      'aria-disabled': item.disabled || undefined,
    };
    const content = <MenuItemContent entry={entry} checked={isChecked} />;
    if (kind === 'link' || kind === 'external') {
      const href = item.disabled ? undefined : item.href;
      return (
        <a {...attributes} role="menuitem" href={href}>
          {content}
        </a>
      );
    }
    if (kind === 'submenu') {
      const isOpen = open && opened?.index === entry.index;
      const submenuId = `${id}-submenu-${entry.index}`;
      return (
        <>
          <div
            {...attributes}
            role="menuitem"
            aria-haspopup="menu"
            aria-expanded={isOpen}
            aria-controls={submenuId}
          >
            {content}
          </div>
          <DropdownMenuPanel
            items={item.children ?? []}
            open={isOpen}
            focus={isOpen ? opened : null}
            id={submenuId}
            labelledBy={itemId}
            checked={checked}
            variant={variant}
            size={size}
            side={opened?.side ?? 'right'}
            align="start"
            submenu
            onChose={onChose}
            onDismissed={(reason) => dismissSubmenu(entry, reason)}
            onEntered={keepSubmenu}
          />
        </>
      );
    }
    if (kind === 'checkbox' || kind === 'radio') {
      return (
        <div
          {...attributes}
          role={kind === 'radio' ? 'menuitemradio' : 'menuitemcheckbox'}
          aria-checked={isChecked}
        >
          {content}
        </div>
      );
    }
    return (
      <div {...attributes} role="menuitem">
        {content}
      </div>
    );
  }

  const classes = classNames({
    'ohmyui-menu': true,
    [`ohmyui-menu--${variant}`]: true,
    [`ohmyui-menu--${size}`]: true,
    'ohmyui-menu--lead': lead,
  });
  return createElement(
    'ohmyui-dropdown-menu-panel',
    {
      onKeyDown: handleKeyDown,
      onClick: handleClick,
      onPointerMove: handlePointerMove,
      onPointerEnter: onEntered,
    },
    <div
      ref={panelRef}
      className={classes}
      popover="manual"
      role="menu"
      tabIndex={-1}
      id={id}
      aria-labelledby={ariaLabel ? undefined : labelledBy}
      aria-label={ariaLabel || undefined}
    >
      {sections.map((section, index) => {
        const labelId = `${id}-group-${index}`;
        return (
          <Fragment key={index}>
            {section.separated ? (
              <div className="ohmyui-menu__separator" role="separator" />
            ) : null}
            <div
              className="ohmyui-menu__group"
              role="group"
              aria-labelledby={section.label ? labelId : undefined}
            >
              <div
                className="ohmyui-menu__label"
                role="presentation"
                id={labelId}
                hidden={!section.label}
              >
                {section.label}
              </div>
              {section.entries.map((entry) => (
                <div
                  key={entry.index}
                  className="ohmyui-menu__entry"
                  role="none"
                >
                  {renderItem(entry)}
                </div>
              ))}
            </div>
          </Fragment>
        );
      })}
    </div>,
  );
}
