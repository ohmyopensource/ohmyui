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
 * @file dropdown-menu.tsx
 * @description DropdownMenu (`ohmyui-dropdown-menu`): a menu of actions that
 * opens from a button, with icons, shortcuts, groups with labels, separators,
 * checkbox and radio items, links and submenus, in eight colors and four
 * sizes. It renders the same HTML as DropdownMenuComponent of the Angular
 * library, with the trigger inside.
 */

'use client';

import {
  createElement,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type FocusEvent,
  type KeyboardEvent,
  type MouseEvent,
  type ReactElement,
  type ReactNode,
  type Ref,
} from 'react';
import {
  chooseMenuItem,
  menuState,
  type MenuItemType,
  type MenuState,
  type OverlayAlign,
  type OverlaySide,
} from '@ohmyopensource/ohmyui-core-js';
import { useFieldValue } from '../field/field.js';
import { anchorControl } from '../utils/anchor.js';
import { useLatest } from '../utils/latest.js';
import { mergeRefs } from '../utils/merge-refs.js';
import { useOutsideClick } from '../utils/outside-click.js';
import {
  DropdownMenuPanel,
  type MenuEntry,
  type MenuFocusRequest,
} from './dropdown-menu-panel.js';

/** Kind of entry in a menu. */
export type DropdownMenuItemType = MenuItemType;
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
   * Identifier of the item, passed to `onSelected`. It is also the key of the
   * state of checkbox and radio items; without it the label is used.
   */
  id?: string;
  /** Text of the item, or of the group label. */
  label?: string;
  /**
   * Icon before the label, such as `<Pencil />` from lucide-react. Checkbox
   * and radio items show their state in its place.
   */
  icon?: ReactNode;
  /**
   * Keyboard shortcut shown at the end, such as `Ctrl+K`. The menu shows it
   * and the application handles it.
   */
  shortcut?: string;
  /**
   * Destination: a path of the application, with an optional query string and
   * fragment, or a URL with `external`. The item is then a link.
   */
  href?: string;
  /** Whether `href` is a URL outside the application, opened by the browser. */
  external?: boolean;
  /**
   * Whether a checkbox or radio item starts checked. The menu keeps the state
   * and starts again from this value when it changes.
   */
  checked?: boolean;
  /**
   * Name of the set of a radio item: one radio item per set is checked. Radio
   * items without a name form one set with the others of their group.
   */
  group?: string;
  /** Whether the item is in the color of errors, for destructive actions. */
  danger?: boolean;
  /** Whether the item cannot be chosen. */
  disabled?: boolean;
  /** Entries of a submenu that opens beside the item. */
  children?: readonly DropdownMenuItem[];
}

/** Item chosen in the menu. */
export interface DropdownMenuSelectEvent {
  /** The chosen item. */
  item: DropdownMenuItem;
  /** New state of a checkbox or radio item, or null for the other items. */
  checked: boolean | null;
}

/** Props of DropdownMenu. */
export interface DropdownMenuProps {
  /** Button that opens and closes the menu, such as a Button. */
  trigger: ReactElement;
  /** Entries of the menu. */
  items?: readonly DropdownMenuItem[];
  /** Color of the highlighted item, the check marks and the focus ring. */
  variant?: DropdownMenuVariant;
  /** Size of the text of the items. */
  size?: DropdownMenuSize;
  /** Side of the trigger where the menu opens. */
  side?: DropdownMenuSide;
  /**
   * Alignment of the menu along the side of the trigger. Above or below it,
   * `start` and `end` follow the reading direction of the page.
   */
  align?: DropdownMenuAlign;
  /**
   * Accessible name of the menu, in place of the text of its trigger, which
   * names it by default.
   */
  ariaLabel?: string;
  /**
   * Whether the menu is open, set by the application together with
   * `onVisibleChange`. Leave it out to let the menu open and close itself.
   */
  visible?: boolean;
  /** Whether the menu starts open when `visible` is left out. */
  defaultVisible?: boolean;
  /** Called with the new open state when the user opens or closes the menu. */
  onVisibleChange?: (visible: boolean) => void;
  /** Called when an item is chosen. */
  onSelected?: (event: DropdownMenuSelectEvent) => void;
  /** Called when the menu opens. */
  onOpened?: () => void;
  /** Called when the menu closes. */
  onClosed?: () => void;
  /** Element of the menu. */
  ref?: Ref<HTMLDivElement>;
}

/** State of the checkbox and radio items after a choice of the user. */
interface ChangedState {
  /** Starting state of the items when the user changed it, as a text. */
  start: string;
  /** State of the items. */
  state: MenuState;
}

/**
 * Menu of actions that opens from a button, following the WAI-ARIA menu button
 * pattern. It opens in the top layer of the page, on the chosen side of the
 * button, and moves to the other side when there is no room. The arrow keys,
 * Home, End and typed letters move through the items, Enter or Space chooses,
 * Escape closes and gives the focus back to the button. Checkbox and radio
 * items keep their state and keep the menu open on click and Space; the other
 * items close it.
 */
export function DropdownMenu({
  trigger,
  items = [],
  variant = 'primary',
  size = 'md',
  side = 'bottom',
  align = 'start',
  ariaLabel = '',
  visible,
  defaultVisible = false,
  onVisibleChange,
  onSelected,
  onOpened,
  onClosed,
  ref,
}: DropdownMenuProps) {
  const id = `ohmyui-dropdown-menu-${useId()}`;
  const root = useRef<HTMLElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const menuRef = useMemo(() => mergeRefs(menu, ref), [ref]);
  const [open, setOwnVisible] = useFieldValue(visible, defaultVisible);
  const [focus, setFocus] = useState<MenuFocusRequest>({ target: 'first' });

  // The state starts from the items, known by their state and not by the
  // array, which the application can create again at every render. When the
  // application changes `checked`, the state starts again from there.
  const startState = menuState(items);
  const start = JSON.stringify([...startState]);
  const [changed, setChanged] = useState<ChangedState | null>(null);
  if (changed && changed.start !== start) setChanged(null);
  const checked = changed?.start === start ? changed.state : startState;

  // The trigger is not part of this component: describe it after each render,
  // and name the menu with it.
  useLayoutEffect(() => {
    const control = anchorControl(root.current);
    if (!control) return;
    if (!control.id) control.id = `${id}-trigger`;
    control.setAttribute('aria-haspopup', 'menu');
    control.setAttribute('aria-expanded', String(open));
    control.setAttribute('aria-controls', id);
    if (!ariaLabel) menu.current?.setAttribute('aria-labelledby', control.id);
    else menu.current?.removeAttribute('aria-labelledby');
  });

  /** Moves the focus to the trigger. */
  const focusTrigger = useLatest(() => {
    const control = anchorControl(root.current);
    if (control instanceof HTMLElement) control.focus();
  });

  const wasOpen = useRef(false);
  const callbacks = useLatest({ onOpened, onClosed });
  useLayoutEffect(() => {
    if (open === wasOpen.current) return;
    wasOpen.current = open;
    if (open) {
      callbacks.current.onOpened?.();
      return;
    }
    // The application can close the menu while the focus is inside it.
    if (menu.current?.contains(document.activeElement)) focusTrigger.current();
    callbacks.current.onClosed?.();
  }, [open, callbacks, focusTrigger]);

  /** Opens or closes the menu. */
  function setOpen(next: boolean): void {
    if (next === open) return;
    setOwnVisible(next);
    onVisibleChange?.(next);
  }

  /** Opens the menu with the focus on an item, or on the menu itself. */
  function openMenu(target: MenuFocusRequest['target']): void {
    setFocus({ target });
    setOpen(true);
  }

  useOutsideClick(root, open, () => setOpen(false));

  /** Whether an event happened on the trigger. */
  function isOnTrigger(target: EventTarget): boolean {
    const control = anchorControl(root.current);
    return target instanceof Node && !!control?.contains(target);
  }

  /**
   * Opens or closes the menu on a click on the trigger. A click from Enter or
   * Space has no pointer position (`detail` 0) and puts the focus on the first
   * item; the arrow keys then start from either end after a click of the
   * pointer.
   */
  function handleClick(event: MouseEvent<HTMLElement>): void {
    if (!isOnTrigger(event.target)) return;
    if (open) setOpen(false);
    else openMenu(event.detail === 0 ? 'first' : 'menu');
  }

  /** Opens the menu with the arrows and closes it with Escape. */
  function handleKeyDown(event: KeyboardEvent<HTMLElement>): void {
    if (!isOnTrigger(event.target)) return;
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      if (!open) openMenu(event.key === 'ArrowUp' ? 'last' : 'first');
    } else if (event.key === 'Escape' && open) {
      event.stopPropagation();
      setOpen(false);
    }
  }

  /** Closes the menu when the focus moves outside it and its trigger. */
  function handleBlur(event: FocusEvent<HTMLElement>): void {
    const next = event.relatedTarget;
    if (next && !root.current?.contains(next)) setOpen(false);
  }

  /**
   * Closes the menu and gives the focus back to the trigger. After Tab the
   * browser moves the focus on from there.
   */
  function dismiss(): void {
    focusTrigger.current();
    setOpen(false);
  }

  /** Updates the state of a checkbox or radio item and calls `onSelected`. */
  function choose(entry: MenuEntry, close: boolean): void {
    const next = chooseMenuItem(checked, entry);
    if (next.checked !== null) setChanged({ start, state: next.state });
    onSelected?.({ item: entry.item, checked: next.checked });
    if (close) dismiss();
  }

  return createElement(
    'ohmyui-dropdown-menu',
    {
      ref: root,
      onClick: handleClick,
      onKeyDown: handleKeyDown,
      onBlur: handleBlur,
    },
    trigger,
    <DropdownMenuPanel
      ref={menuRef}
      items={items}
      open={open}
      focus={focus}
      id={id}
      ariaLabel={ariaLabel}
      checked={checked}
      variant={variant}
      size={size}
      side={side}
      align={align}
      onChose={choose}
      onDismissed={dismiss}
    />,
  );
}
