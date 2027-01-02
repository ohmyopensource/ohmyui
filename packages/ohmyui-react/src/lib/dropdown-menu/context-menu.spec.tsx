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
 * @file context-menu.spec.tsx
 * @description Unit tests of ContextMenu: the right click, Shift with the
 * right click, Shift+F10 and the Menu key, the long press, the events of the
 * same gesture, the focus that comes back, the element of the menu, areas
 * inside other areas, the state of the items and the menu of the browser.
 */

import { createRef } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  act,
  cleanup,
  createEvent,
  fireEvent,
  render,
} from '@testing-library/react';
import {
  OhmyuiContextMenu,
  type OhmyuiContextMenuProps,
} from './context-menu.js';
import type { OhmyuiDropdownMenuItem } from './dropdown-menu.js';

const items: OhmyuiDropdownMenuItem[] = [
  { id: 'open', label: 'Open' },
  { id: 'rename', label: 'Rename' },
  { type: 'checkbox', id: 'pin', label: 'Pin' },
  { type: 'separator' },
  { id: 'delete', label: 'Delete', danger: true },
];

/** Elements in the top layer, which jsdom does not have. */
const topLayer = new Set<Element>();

/**
 * jsdom keeps the focus out of a closed popover: the menus become plain
 * elements, as they behave in a browser once open.
 */
function openPopovers(container: HTMLElement): void {
  for (const menu of container.querySelectorAll('.ohmyui-menu')) {
    menu.removeAttribute('popover');
  }
}

/** Renders two files in an area with a menu, and returns the parts. */
function renderArea(props: Partial<OhmyuiContextMenuProps> = {}) {
  const ui = (next: Partial<OhmyuiContextMenuProps>) => (
    <>
      <OhmyuiContextMenu items={items} ariaLabel="File actions" {...next}>
        <button className="report" type="button">
          report.pdf
        </button>
        <button className="photo" type="button">
          photo.png
        </button>
      </OhmyuiContextMenu>
      <button className="outside" type="button">
        Outside
      </button>
    </>
  );
  const { container, rerender, unmount } = render(ui(props));
  openPopovers(container);
  const query = (selector: string) =>
    container.querySelector<HTMLElement>(selector) as HTMLElement;
  const menu = query('.ohmyui-menu');
  return {
    menu,
    report: query('.report'),
    photo: query('.photo'),
    outside: query('.outside'),
    item: (label: string) =>
      Array.from(
        container.querySelectorAll<HTMLElement>('[data-menu-item]'),
      ).find((element) => element.textContent === label) as HTMLElement,
    isOpen: () => topLayer.has(menu),
    update: (next: Partial<OhmyuiContextMenuProps>) => rerender(ui(next)),
    unmount,
  };
}

/** Sends a `contextmenu` event, as a right click or the Menu key do. */
function rightClick(target: HTMLElement, init: MouseEventInit = {}): Event {
  const event = createEvent.contextMenu(target, {
    button: 2,
    clientX: 120,
    clientY: 80,
    ...init,
  });
  fireEvent(target, event);
  return event;
}

/** Presses a key on an element and returns the event. */
function press(target: HTMLElement, init: KeyboardEventInit): Event {
  const event = createEvent.keyDown(target, init);
  fireEvent(target, event);
  return event;
}

/** Position of a finger on the screen. */
function finger(clientX: number, clientY: number) {
  return { pointerType: 'touch', clientX, clientY };
}

/** Lets the time pass, with the changes that it brings to the page. */
function wait(time: number): void {
  act(() => {
    vi.advanceTimersByTime(time);
  });
}

describe('ContextMenu', () => {
  beforeEach(() => {
    Object.assign(HTMLElement.prototype, {
      showPopover(this: HTMLElement) {
        topLayer.add(this);
      },
      hidePopover(this: HTMLElement) {
        topLayer.delete(this);
      },
    });
  });

  afterEach(() => {
    cleanup();
    topLayer.clear();
    Reflect.deleteProperty(HTMLElement.prototype, 'showPopover');
    Reflect.deleteProperty(HTMLElement.prototype, 'hidePopover');
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('should open at the pointer on a right click', () => {
    const onOpened = vi.fn();
    const { menu, report, isOpen } = renderArea({ onOpened });
    expect(isOpen()).toBe(false);
    expect(rightClick(report).defaultPrevented).toBe(true);
    expect(isOpen()).toBe(true);
    expect(document.activeElement).toBe(menu);
    expect(menu.getAttribute('aria-label')).toBe('File actions');
    expect(menu.hasAttribute('aria-labelledby')).toBe(false);
    expect(menu.style.left).toBe('120px');
    expect(menu.style.top).toBe('82px');
    expect(onOpened).toHaveBeenCalledExactlyOnceWith(report);
  });

  it('should pass the chosen item and give the focus back', () => {
    const onSelected = vi.fn();
    const onClosed = vi.fn();
    const { report, item, isOpen } = renderArea({ onSelected, onClosed });
    act(() => report.focus());
    rightClick(report);
    fireEvent.click(item('Rename'));
    expect(onSelected).toHaveBeenCalledExactlyOnceWith({
      item: items[1],
      checked: null,
    });
    expect(isOpen()).toBe(false);
    expect(onClosed).toHaveBeenCalledTimes(1);
    expect(document.activeElement).toBe(report);
  });

  it('should give the focus back to the element that had it', () => {
    const { menu, report, photo, isOpen } = renderArea();
    act(() => photo.focus());
    rightClick(report);
    expect(document.activeElement).toBe(menu);
    press(menu, { key: 'Escape' });
    expect(isOpen()).toBe(false);
    expect(document.activeElement).toBe(photo);
  });

  it('should move to a second right click', () => {
    const onOpened = vi.fn();
    const onClosed = vi.fn();
    const { menu, report, photo, isOpen } = renderArea({ onOpened, onClosed });
    rightClick(report);
    // The press of the second click closes the menu, then it opens again.
    fireEvent.pointerDown(photo, { pointerType: 'mouse', button: 2 });
    expect(isOpen()).toBe(false);
    rightClick(photo, { clientX: 300, clientY: 200 });
    expect(isOpen()).toBe(true);
    expect(menu.style.left).toBe('300px');
    expect(onOpened.mock.calls).toEqual([[report], [photo]]);
    expect(onClosed).toHaveBeenCalledTimes(1);
  });

  it('should close on a press outside and when the focus leaves', () => {
    const { report, outside, item, isOpen } = renderArea();
    rightClick(report);
    fireEvent.pointerDown(item('Open'));
    expect(isOpen()).toBe(true);
    fireEvent.pointerDown(outside);
    expect(isOpen()).toBe(false);
    rightClick(report);
    act(() => outside.focus());
    expect(isOpen()).toBe(false);
    expect(document.activeElement).toBe(outside);
  });

  it('should open below the focused element with the keyboard', () => {
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(
      () => new DOMRect(40, 60, 100, 20),
    );
    const { menu, report, item, isOpen } = renderArea();
    act(() => report.focus());
    expect(press(report, { key: 'F10' }).defaultPrevented).toBe(false);
    expect(press(report, { key: 'F10', shiftKey: true }).defaultPrevented).toBe(
      true,
    );
    expect(isOpen()).toBe(true);
    expect(menu.style.left).toBe('40px');
    expect(menu.style.top).toBe('82px');
    expect(document.activeElement).toBe(item('Open'));
    // Windows then sends a contextmenu event to the focused item.
    expect(rightClick(item('Open')).defaultPrevented).toBe(true);
    expect(isOpen()).toBe(true);
    press(item('Open'), { key: 'Escape' });
    expect(document.activeElement).toBe(report);
    expect(press(report, { key: 'ContextMenu' }).defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(item('Open'));
  });

  it('should open with a long press of a finger', () => {
    vi.useFakeTimers();
    const onOpened = vi.fn();
    const { menu, report, isOpen } = renderArea({ onOpened });
    fireEvent.pointerDown(report, finger(50, 60));
    wait(300);
    expect(isOpen()).toBe(false);
    wait(250);
    expect(isOpen()).toBe(true);
    expect(menu.style.left).toBe('50px');
    // Android then sends a contextmenu event for the same press.
    expect(rightClick(report, { button: 0 }).defaultPrevented).toBe(true);
    expect(onOpened).toHaveBeenCalledExactlyOnceWith(report);
  });

  it('should not open when the finger moves or lifts, or with the mouse', () => {
    vi.useFakeTimers();
    const onOpened = vi.fn();
    const { report, unmount } = renderArea({ onOpened });
    fireEvent.pointerDown(report, finger(50, 60));
    fireEvent.pointerMove(report, finger(50, 80));
    wait(600);
    fireEvent.pointerDown(report, finger(50, 60));
    fireEvent.pointerMove(report, finger(53, 64));
    fireEvent.pointerUp(report, finger(53, 64));
    wait(600);
    fireEvent.pointerDown(report, { ...finger(50, 60), pointerType: 'mouse' });
    wait(600);
    // The area leaves the page while the finger is down.
    fireEvent.pointerDown(report, finger(50, 60));
    unmount();
    wait(600);
    expect(onOpened).not.toHaveBeenCalled();
  });

  it('should keep the menu of the browser with Shift or when disabled', () => {
    const { report, isOpen, update } = renderArea();
    expect(rightClick(report, { shiftKey: true }).defaultPrevented).toBe(false);
    expect(isOpen()).toBe(false);
    update({ disabled: true });
    expect(rightClick(report).defaultPrevented).toBe(false);
    expect(press(report, { key: 'ContextMenu' }).defaultPrevented).toBe(false);
    expect(isOpen()).toBe(false);
  });

  it('should open the menu of the innermost area', () => {
    const { container } = render(
      <OhmyuiContextMenu items={items} ariaLabel="Folder actions">
        <p>Folder</p>
        <OhmyuiContextMenu items={items} ariaLabel="File actions">
          <button type="button">report.pdf</button>
        </OhmyuiContextMenu>
      </OhmyuiContextMenu>,
    );
    openPopovers(container);
    const opened = () =>
      Array.from(topLayer, (menu) => menu.getAttribute('aria-label'));
    rightClick(container.querySelector('button') as HTMLElement);
    expect(opened()).toEqual(['File actions']);
    fireEvent.pointerDown(document.body);
    rightClick(container.querySelector('p') as HTMLElement);
    expect(opened()).toEqual(['Folder actions']);
  });

  it('should keep the state of the checkbox items', () => {
    const { report, item, isOpen } = renderArea();
    rightClick(report);
    fireEvent.click(item('Pin'));
    expect(isOpen()).toBe(true);
    expect(item('Pin').getAttribute('aria-checked')).toBe('true');
    press(item('Pin'), { key: 'Escape' });
    rightClick(report);
    expect(item('Pin').getAttribute('aria-checked')).toBe('true');
  });

  it('should give its menu through the ref', () => {
    const ref = createRef<HTMLDivElement>();
    const { menu } = renderArea({ ref });
    expect(ref.current).toBe(menu);
  });
});
