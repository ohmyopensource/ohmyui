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
 * @file dropdown-menu.spec.tsx
 * @description Unit tests of DropdownMenu: the names and states of the trigger
 * and the menu, opening with the pointer and the keyboard, moving through the
 * items, typed letters, choosing, closing, checkbox and radio items, groups,
 * submenus with the keyboard and the pointer, links and the router, the state
 * set by the application, the placement, the colors and sizes and the ref.
 */

import { createRef, useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  act,
  cleanup,
  createEvent,
  fireEvent,
  render,
} from '@testing-library/react';
import { OhmyuiButton } from '../button/button.js';
import { OhmyuiRouterProvider } from '../router/router.js';
import {
  OhmyuiDropdownMenu,
  type OhmyuiDropdownMenuItem,
  type OhmyuiDropdownMenuProps,
} from './dropdown-menu.js';

const items: OhmyuiDropdownMenuItem[] = [
  { id: 'edit', label: 'Edit', icon: <svg />, shortcut: 'Ctrl+E' },
  { id: 'duplicate', label: 'Duplicate' },
  { id: 'archive', label: 'Archive', disabled: true },
  {
    id: 'share',
    label: 'Share',
    children: [
      { id: 'email', label: 'Email' },
      { id: 'copy', label: 'Copy link' },
    ],
  },
  { type: 'separator' },
  { type: 'label', label: 'View' },
  { type: 'checkbox', id: 'grid', label: 'Grid', checked: true },
  { type: 'checkbox', id: 'rulers', label: 'Rulers' },
  { type: 'separator' },
  { type: 'label', label: 'Density' },
  { type: 'radio', id: 'compact', label: 'Compact' },
  { type: 'radio', id: 'cozy', label: 'Cozy', checked: true },
  { type: 'separator' },
  { id: 'settings', label: 'Settings', href: '/settings?tab=1#top' },
  { id: 'help', label: 'Help', href: 'https://example.org', external: true },
  { id: 'delete', label: 'Delete', danger: true },
];
const mouse = { pointerType: 'mouse' };

/** Text of the item that has the focus. */
function focused(): string {
  const label = document.activeElement?.querySelector('.ohmyui-menu__text');
  return label?.textContent ?? '';
}

/** Presses a key on the focused element and returns the event. */
function press(key: string): Event {
  const target = document.activeElement as HTMLElement;
  const event = createEvent.keyDown(target, { key });
  fireEvent(target, event);
  return event;
}

/** Lets the time pass, with the changes that it brings to the page. */
function wait(time: number): void {
  act(() => {
    vi.advanceTimersByTime(time);
  });
}

/** Stops the navigation of a clicked link, which jsdom does not implement. */
function stopNavigation(event: Event): void {
  event.preventDefault();
}

/** Renders a menu next to another button and returns its parts. */
function renderMenu(props: Partial<OhmyuiDropdownMenuProps> = {}) {
  const navigate = vi.fn();
  const ui = (next: Partial<OhmyuiDropdownMenuProps>) => (
    <OhmyuiRouterProvider navigate={navigate}>
      <OhmyuiDropdownMenu
        trigger={<OhmyuiButton label="Actions" />}
        items={items}
        {...next}
      />
      <button className="outside" type="button">
        Outside
      </button>
    </OhmyuiRouterProvider>
  );
  const { container, rerender } = render(ui(props));
  const query = <T extends HTMLElement = HTMLElement>(selector: string) =>
    container.querySelector<T>(selector) as T;
  const queryAll = (selector: string) =>
    Array.from(container.querySelectorAll<HTMLElement>(selector));
  const [menu, submenu] = queryAll('.ohmyui-menu');
  // jsdom does not open popovers and keeps the focus out of a closed one: the
  // menus become plain elements, as they behave in a browser once open.
  for (const panel of queryAll('.ohmyui-menu')) {
    panel.removeAttribute('popover');
  }
  const trigger = query<HTMLButtonElement>('ohmyui-button button');
  return {
    query,
    menu,
    submenu,
    trigger,
    navigate,
    item: (label: string) =>
      queryAll('[data-menu-item]').find(
        (element) =>
          element.querySelector('.ohmyui-menu__text')?.textContent === label,
      ) as HTMLElement,
    isOpen: () => trigger.getAttribute('aria-expanded') === 'true',
    /** Opens the menu from the keyboard, or with the pointer. */
    open: (pointer = false) => {
      act(() => trigger.focus());
      fireEvent.click(trigger, { detail: pointer ? 1 : 0 });
    },
    update: (next: Partial<OhmyuiDropdownMenuProps>) => rerender(ui(next)),
  };
}

describe('DropdownMenu', () => {
  afterEach(() => {
    window.removeEventListener('click', stopNavigation);
    cleanup();
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('should describe the trigger and the closed menu', () => {
    const { query, trigger, menu } = renderMenu();
    expect(query('ohmyui-dropdown-menu > ohmyui-button')).not.toBeNull();
    expect(trigger.getAttribute('aria-haspopup')).toBe('menu');
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(trigger.getAttribute('aria-controls')).toBe(menu.id);
    expect(menu.getAttribute('role')).toBe('menu');
    expect(menu.getAttribute('aria-labelledby')).toBe(trigger.id);
    expect(trigger.id).not.toBe('');
    expect(menu.hasAttribute('aria-label')).toBe(false);
  });

  it('should keep the id of its trigger', () => {
    const { menu, update } = renderMenu({
      trigger: (
        <button type="button" id="actions">
          Actions
        </button>
      ),
    });
    expect(menu.getAttribute('aria-labelledby')).toBe('actions');
    update({ ariaLabel: 'Document actions' });
    expect(menu.getAttribute('aria-label')).toBe('Document actions');
    expect(menu.hasAttribute('aria-labelledby')).toBe(false);
  });

  it('should open from the keyboard on the first item', () => {
    const onOpened = vi.fn();
    const onVisibleChange = vi.fn();
    const { isOpen, open } = renderMenu({ onOpened, onVisibleChange });
    expect(onOpened).not.toHaveBeenCalled();
    open();
    expect(isOpen()).toBe(true);
    expect(focused()).toBe('Edit');
    expect(onOpened).toHaveBeenCalledTimes(1);
    expect(onVisibleChange).toHaveBeenCalledExactlyOnceWith(true);
  });

  it('should open from the pointer on the menu, then move from either end', () => {
    const { menu, trigger, isOpen, open } = renderMenu();
    open(true);
    expect(document.activeElement).toBe(menu);
    press('ArrowUp');
    expect(focused()).toBe('Delete');
    fireEvent.click(trigger, { detail: 1 });
    expect(isOpen()).toBe(false);
    open(true);
    press('ArrowDown');
    expect(focused()).toBe('Edit');
  });

  it('should open on the first or the last item with the arrows', () => {
    const { trigger, isOpen } = renderMenu();
    act(() => trigger.focus());
    expect(press('ArrowDown').defaultPrevented).toBe(true);
    expect(focused()).toBe('Edit');
    press('Escape');
    expect(document.activeElement).toBe(trigger);
    press('ArrowUp');
    expect(isOpen()).toBe(true);
    expect(focused()).toBe('Delete');
  });

  it('should move through the enabled items and wrap around', () => {
    const { item, open } = renderMenu();
    open();
    const moves = [
      ['ArrowDown', 'Duplicate'],
      ['ArrowDown', 'Share'],
      ['End', 'Delete'],
      ['ArrowDown', 'Edit'],
      ['ArrowUp', 'Delete'],
      ['Home', 'Edit'],
    ];
    for (const [key, label] of moves) {
      press(key);
      expect(focused()).toBe(label);
    }
    expect(item('Archive').getAttribute('aria-disabled')).toBe('true');
  });

  it('should move to the items that start with the typed letters', () => {
    vi.useFakeTimers();
    const { open } = renderMenu();
    open();
    press('d');
    expect(focused()).toBe('Duplicate');
    press('d');
    expect(focused()).toBe('Delete');
    wait(600);
    press('c');
    press('o');
    expect(focused()).toBe('Compact');
    press('z');
    expect(focused()).toBe('Cozy');
    wait(600);
    press('H');
    expect(focused()).toBe('Help');
  });

  it('should choose an action, close and give the focus back', () => {
    const onSelected = vi.fn();
    const onClosed = vi.fn();
    const { trigger, item, isOpen, open } = renderMenu({
      onSelected,
      onClosed,
    });
    open();
    press('ArrowDown');
    press('Enter');
    expect(onSelected).toHaveBeenCalledExactlyOnceWith({
      item: items[1],
      checked: null,
    });
    expect(isOpen()).toBe(false);
    expect(document.activeElement).toBe(trigger);
    expect(onClosed).toHaveBeenCalledTimes(1);
    open(true);
    fireEvent.click(item('Delete'));
    expect(onSelected).toHaveBeenLastCalledWith({
      item: items[15],
      checked: null,
    });
    expect(isOpen()).toBe(false);
    expect(item('Delete').className).toBe(
      'ohmyui-menu__item ohmyui-menu__item--danger',
    );
  });

  it('should not choose a disabled item', () => {
    const onSelected = vi.fn();
    const { item, isOpen, open } = renderMenu({ onSelected });
    open(true);
    fireEvent.click(item('Archive'));
    expect(onSelected).not.toHaveBeenCalled();
    expect(isOpen()).toBe(true);
  });

  it('should close on Escape, Tab and a press outside', () => {
    const { query, trigger, item, isOpen, open } = renderMenu();
    open();
    expect(press('Escape').defaultPrevented).toBe(true);
    expect(isOpen()).toBe(false);
    expect(document.activeElement).toBe(trigger);
    open();
    expect(press('Tab').defaultPrevented).toBe(false);
    expect(isOpen()).toBe(false);
    expect(document.activeElement).toBe(trigger);
    open();
    fireEvent.pointerDown(item('Edit'));
    expect(isOpen()).toBe(true);
    fireEvent.pointerDown(query('.outside'));
    expect(isOpen()).toBe(false);
  });

  it('should close when the focus leaves the menu and its trigger', () => {
    const { query, trigger, isOpen, open } = renderMenu();
    open();
    act(() => trigger.focus());
    expect(isOpen()).toBe(true);
    act(() => query('.outside').focus());
    expect(isOpen()).toBe(false);
    expect(document.activeElement).toBe(query('.outside'));
  });

  it('should change checkbox items and stay open on Space and click', () => {
    const onSelected = vi.fn();
    const { item, isOpen, open } = renderMenu({ onSelected });
    open();
    const grid = item('Grid');
    const rulers = item('Rulers');
    expect(grid.getAttribute('role')).toBe('menuitemcheckbox');
    expect(grid.getAttribute('aria-checked')).toBe('true');
    expect(rulers.getAttribute('aria-checked')).toBe('false');
    expect(grid.querySelector('.ohmyui-menu__lead svg')).not.toBeNull();
    act(() => grid.focus());
    press(' ');
    expect(grid.getAttribute('aria-checked')).toBe('false');
    expect(onSelected).toHaveBeenCalledExactlyOnceWith({
      item: items[6],
      checked: false,
    });
    fireEvent.click(rulers);
    expect(rulers.getAttribute('aria-checked')).toBe('true');
    expect(isOpen()).toBe(true);
    act(() => rulers.focus());
    press('Enter');
    expect(rulers.getAttribute('aria-checked')).toBe('false');
    expect(isOpen()).toBe(false);
  });

  it('should check one radio item of a set', () => {
    const { item, open } = renderMenu();
    open();
    const compact = item('Compact');
    const cozy = item('Cozy');
    expect(compact.getAttribute('role')).toBe('menuitemradio');
    expect(cozy.querySelector('.ohmyui-menu__dot')).not.toBeNull();
    fireEvent.click(compact);
    expect(compact.getAttribute('aria-checked')).toBe('true');
    expect(cozy.getAttribute('aria-checked')).toBe('false');
    fireEvent.click(compact);
    expect(compact.getAttribute('aria-checked')).toBe('true');
  });

  it('should keep the state until the application changes it', () => {
    const { item, open, update } = renderMenu();
    open();
    fireEvent.click(item('Grid'));
    fireEvent.click(item('Rulers'));
    // The same items in a new array.
    update({ items: items.map((entry) => ({ ...entry })) });
    expect(item('Grid').getAttribute('aria-checked')).toBe('false');
    expect(item('Rulers').getAttribute('aria-checked')).toBe('true');
    update({
      items: items.map((entry) =>
        entry.id === 'cozy' ? { ...entry, checked: false } : entry,
      ),
    });
    expect(item('Grid').getAttribute('aria-checked')).toBe('true');
    expect(item('Rulers').getAttribute('aria-checked')).toBe('false');
    expect(item('Cozy').getAttribute('aria-checked')).toBe('false');
  });

  it('should name the groups by their labels', () => {
    const { query, menu, submenu, item } = renderMenu();
    const groups = Array.from(menu.querySelectorAll('[role="group"]')).filter(
      (group) => group.parentElement === menu,
    );
    expect(groups).toHaveLength(4);
    expect(groups[0].hasAttribute('aria-labelledby')).toBe(false);
    expect(
      document.getElementById(groups[1].getAttribute('aria-labelledby') ?? '')
        ?.textContent,
    ).toBe('View');
    expect(submenu.querySelectorAll('[role="group"]')).toHaveLength(1);
    expect(menu.querySelectorAll('[role="separator"]')).toHaveLength(3);
    expect(query('[role="separator"]').nextElementSibling).toBe(groups[1]);
    expect(item('Edit').querySelector('kbd')?.textContent).toBe('Ctrl+E');
  });

  it('should open and close a submenu with the keyboard', () => {
    const onSelected = vi.fn();
    const { trigger, submenu, item, isOpen, open } = renderMenu({ onSelected });
    open();
    const share = item('Share');
    expect(share.getAttribute('aria-haspopup')).toBe('menu');
    expect(share.getAttribute('aria-expanded')).toBe('false');
    expect(share.getAttribute('aria-controls')).toBe(submenu.id);
    expect(submenu.getAttribute('aria-labelledby')).toBe(share.id);
    act(() => share.focus());
    press('ArrowRight');
    expect(share.getAttribute('aria-expanded')).toBe('true');
    expect(focused()).toBe('Email');
    press('ArrowDown');
    expect(focused()).toBe('Copy link');
    press('ArrowLeft');
    expect(share.getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(share);
    press('Enter');
    expect(focused()).toBe('Email');
    press('Escape');
    expect(document.activeElement).toBe(share);
    expect(isOpen()).toBe(true);
    press(' ');
    press('Enter');
    expect(onSelected).toHaveBeenCalledExactlyOnceWith({
      item: { id: 'email', label: 'Email' },
      checked: null,
    });
    expect(isOpen()).toBe(false);
    expect(share.getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(trigger);
    open();
    expect(share.getAttribute('aria-expanded')).toBe('false');
  });

  it('should close the submenu and the menu with Tab', () => {
    const { trigger, item, isOpen, open } = renderMenu();
    open();
    act(() => item('Share').focus());
    press('ArrowRight');
    press('Tab');
    expect(isOpen()).toBe(false);
    expect(document.activeElement).toBe(trigger);
  });

  it('should open and close a submenu with the pointer after a pause', () => {
    vi.useFakeTimers();
    const { submenu, item, open } = renderMenu();
    open(true);
    const share = item('Share');
    fireEvent.pointerMove(share, mouse);
    expect(document.activeElement).toBe(share);
    expect(share.getAttribute('aria-expanded')).toBe('false');
    wait(200);
    expect(share.getAttribute('aria-expanded')).toBe('true');
    expect(document.activeElement).toBe(share);
    // On the way to the submenu the pointer crosses another item.
    fireEvent.pointerMove(item('Duplicate'), mouse);
    fireEvent.pointerEnter(submenu, mouse);
    wait(200);
    expect(share.getAttribute('aria-expanded')).toBe('true');
    fireEvent.pointerMove(item('Duplicate'), mouse);
    wait(200);
    expect(share.getAttribute('aria-expanded')).toBe('false');
    fireEvent.click(share);
    expect(share.getAttribute('aria-expanded')).toBe('true');
  });

  it('should open the paths of the application with the router', () => {
    const { navigate, item, isOpen, open } = renderMenu();
    window.addEventListener('click', stopNavigation);
    open();
    const settings = item('Settings');
    expect(settings.tagName).toBe('A');
    expect(settings.getAttribute('role')).toBe('menuitem');
    expect(settings.getAttribute('href')).toBe('/settings?tab=1#top');
    fireEvent.click(settings, { ctrlKey: true });
    expect(navigate).not.toHaveBeenCalled();
    expect(isOpen()).toBe(false);
    open();
    act(() => settings.focus());
    press('Enter');
    expect(navigate).toHaveBeenCalledExactlyOnceWith('/settings?tab=1#top');
  });

  it('should follow the other links from the keyboard', () => {
    const onSelected = vi.fn();
    const { navigate, item, isOpen, open } = renderMenu({ onSelected });
    const followed = vi.fn(stopNavigation);
    open();
    const help = item('Help');
    expect(help.getAttribute('href')).toBe('https://example.org');
    help.addEventListener('click', followed);
    act(() => help.focus());
    press('Enter');
    expect(followed).toHaveBeenCalledTimes(1);
    expect(navigate).not.toHaveBeenCalled();
    expect(onSelected).toHaveBeenCalledExactlyOnceWith({
      item: items[14],
      checked: null,
    });
    expect(isOpen()).toBe(false);
  });

  it('should leave its state to the application', () => {
    const onVisibleChange = vi.fn();
    const { isOpen, open, update } = renderMenu({
      visible: false,
      onVisibleChange,
    });
    open();
    expect(onVisibleChange).toHaveBeenCalledExactlyOnceWith(true);
    expect(isOpen()).toBe(false);
    update({ visible: true, onVisibleChange });
    expect(isOpen()).toBe(true);
    press('Escape');
    expect(onVisibleChange).toHaveBeenLastCalledWith(false);
  });

  it('should give the focus back when the application closes it', () => {
    function SavingMenu() {
      const [visible, setVisible] = useState(false);
      return (
        <OhmyuiDropdownMenu
          trigger={<OhmyuiButton label="View" />}
          items={[{ type: 'checkbox', label: 'Grid' }]}
          visible={visible}
          onVisibleChange={setVisible}
          onSelected={() => setVisible(false)}
        />
      );
    }
    const { container } = render(<SavingMenu />);
    container.querySelector('.ohmyui-menu')?.removeAttribute('popover');
    const trigger = container.querySelector('button') as HTMLButtonElement;
    fireEvent.click(trigger);
    expect(focused()).toBe('Grid');
    press(' ');
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(trigger);
  });

  it('should open next to its trigger, no taller than the page', () => {
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(
      () => new DOMRect(300, 100, 120, 40),
    );
    const { menu, open } = renderMenu();
    open();
    expect(menu.getAttribute('data-side')).toBe('bottom');
    expect(menu.style.top).toBe('144px');
    expect(menu.style.left).toBe('300px');
    // The page is 768 pixels tall in jsdom.
    expect(menu.style.maxHeight).toBe('616px');
  });

  it('should set the classes of the color, the size and the icons', () => {
    const { menu, submenu, update } = renderMenu();
    expect(menu.className).toBe(
      'ohmyui-menu ohmyui-menu--primary ohmyui-menu--md ohmyui-menu--lead',
    );
    update({ variant: 'success', size: 'lg' });
    expect(menu.className).toBe(
      'ohmyui-menu ohmyui-menu--success ohmyui-menu--lg ohmyui-menu--lead',
    );
    expect(submenu.className).toBe(
      'ohmyui-menu ohmyui-menu--success ohmyui-menu--lg',
    );
  });

  it('should give its menu through the ref', () => {
    const ref = createRef<HTMLDivElement>();
    const { menu } = renderMenu({ ref });
    expect(ref.current).toBe(menu);
  });
});
