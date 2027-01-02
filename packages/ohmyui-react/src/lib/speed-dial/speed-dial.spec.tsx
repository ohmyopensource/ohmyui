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
 * @file speed-dial.spec.tsx
 * @description Unit tests of SpeedDial: the menu button and the menu, opening
 * with the mouse and the keyboard, the arrow keys, Escape, the chosen action,
 * closing from outside, the state set by the application, the icons, the
 * classes, the texts and the ref.
 */

import { createRef } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  act,
  cleanup,
  createEvent,
  fireEvent,
  render,
} from '@testing-library/react';
import { OhmyuiI18nProvider } from '../i18n/i18n.js';
import {
  OhmyuiSpeedDial,
  type OhmyuiSpeedDialAction,
  type OhmyuiSpeedDialProps,
} from './speed-dial.js';

const actions: OhmyuiSpeedDialAction[] = [
  { id: 'mail', label: 'Email', icon: <svg className="mail" /> },
  { id: 'call', label: 'Call', icon: <svg />, disabled: true },
  { id: 'share', label: 'Share', icon: <svg /> },
];

/** Presses a key on the focused element and returns the event. */
function press(key: string): Event {
  const target = document.activeElement as HTMLElement;
  const event = createEvent.keyDown(target, { key });
  fireEvent(target, event);
  return event;
}

/** Renders a speed dial next to another button and returns its parts. */
function renderDial(
  props: OhmyuiSpeedDialProps = {},
  locale: 'en' | 'it' = 'en',
) {
  const ui = (next: OhmyuiSpeedDialProps) => (
    <OhmyuiI18nProvider locale={locale}>
      <button className="outside" type="button">
        Outside
      </button>
      <OhmyuiSpeedDial actions={actions} {...next} />
    </OhmyuiI18nProvider>
  );
  const { container, rerender } = render(ui(props));
  const query = (selector: string) =>
    container.querySelector<HTMLElement>(selector) as HTMLElement;
  const trigger = query('.ohmyui-fab');
  return {
    query,
    trigger,
    root: query('ohmyui-speed-dial > .ohmyui-speed-dial'),
    menu: query('[role="menu"]'),
    items: Array.from(
      container.querySelectorAll<HTMLButtonElement>('[role="menuitem"]'),
    ),
    isOpen: () => trigger.getAttribute('aria-expanded') === 'true',
    /** Opens the actions from the keyboard, or with the pointer. */
    open: (pointer = false) => {
      act(() => trigger.focus());
      fireEvent.click(trigger, { detail: pointer ? 1 : 0 });
    },
    update: (next: OhmyuiSpeedDialProps) => rerender(ui(next)),
  };
}

describe('SpeedDial', () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('should render a menu button and a closed menu', () => {
    const { trigger, menu, items } = renderDial();
    expect(trigger.textContent).toBe('Actions');
    expect(trigger.getAttribute('aria-haspopup')).toBe('menu');
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(trigger.getAttribute('aria-controls')).toBe(menu.id);
    expect(menu.getAttribute('aria-label')).toBe('Actions');
    expect(menu.hasAttribute('inert')).toBe(true);
    expect(items.map((item) => item.textContent)).toEqual([
      'Email',
      'Call',
      'Share',
    ]);
    expect(items.every((item) => item.tabIndex === -1)).toBe(true);
    expect(items[0].querySelector('.mail')).not.toBeNull();
    expect(items[1].getAttribute('aria-disabled')).toBe('true');
    expect(items[2].style.getPropertyValue('--ohmyui-speed-dial-index')).toBe(
      '2',
    );
  });

  it('should open and close with the pointer, keeping the focus', () => {
    const onExpandedChange = vi.fn();
    const { root, trigger, menu, isOpen, open } = renderDial({
      onExpandedChange,
    });
    open(true);
    expect(isOpen()).toBe(true);
    expect(menu.hasAttribute('inert')).toBe(false);
    expect(root.classList.contains('ohmyui-speed-dial--expanded')).toBe(true);
    expect(trigger.querySelector('.lucide-x')).not.toBeNull();
    expect(document.activeElement).toBe(trigger);
    fireEvent.click(trigger, { detail: 1 });
    expect(isOpen()).toBe(false);
    expect(trigger.querySelector('.lucide-plus')).not.toBeNull();
    expect(onExpandedChange.mock.calls).toEqual([[true], [false]]);
  });

  it('should open on the first action from the keyboard', () => {
    const { items, isOpen, open } = renderDial();
    open();
    expect(isOpen()).toBe(true);
    expect(document.activeElement).toBe(items[0]);
  });

  it('should move with the arrow keys and skip the disabled actions', () => {
    const { trigger, items, isOpen } = renderDial();
    act(() => trigger.focus());
    const moves: [string, HTMLElement][] = [
      ['ArrowUp', items[0]],
      ['ArrowUp', items[2]],
      ['ArrowUp', items[2]],
      ['Home', items[0]],
      ['End', items[2]],
      ['ArrowDown', items[0]],
      ['ArrowDown', trigger],
    ];
    for (const [key, target] of moves) {
      expect(press(key).defaultPrevented).toBe(true);
      expect(document.activeElement).toBe(target);
    }
    expect(isOpen()).toBe(true);
    // The first arrow goes back to the open actions.
    press('ArrowUp');
    expect(document.activeElement).toBe(items[0]);
  });

  it('should use the keys of its direction', () => {
    const { trigger, items, isOpen, update } = renderDial({
      direction: 'down',
    });
    act(() => trigger.focus());
    expect(press('ArrowUp').defaultPrevented).toBe(false);
    expect(isOpen()).toBe(false);
    press('ArrowDown');
    expect(document.activeElement).toBe(items[0]);
    update({ direction: 'end' });
    press('ArrowRight');
    expect(document.activeElement).toBe(items[2]);
  });

  it('should close with Escape and give the focus back', () => {
    const { trigger, isOpen, open } = renderDial();
    open();
    expect(press('Escape').defaultPrevented).toBe(true);
    expect(isOpen()).toBe(false);
    expect(document.activeElement).toBe(trigger);
  });

  it('should close when Tab leaves an action', () => {
    const { isOpen, open } = renderDial();
    open();
    expect(press('Tab').defaultPrevented).toBe(false);
    expect(isOpen()).toBe(false);
  });

  it('should pass the chosen action and close', () => {
    const onSelected = vi.fn();
    const { trigger, items, isOpen, open } = renderDial({ onSelected });
    open();
    fireEvent.click(items[1]);
    expect(onSelected).not.toHaveBeenCalled();
    expect(isOpen()).toBe(true);
    fireEvent.click(items[2]);
    expect(onSelected).toHaveBeenCalledExactlyOnceWith(actions[2]);
    expect(isOpen()).toBe(false);
    expect(document.activeElement).toBe(trigger);
  });

  it('should close on a press outside and when the focus leaves', () => {
    const { query, items, isOpen, open } = renderDial({
      defaultExpanded: true,
    });
    fireEvent.pointerDown(items[0]);
    expect(isOpen()).toBe(true);
    fireEvent.pointerDown(query('.outside'));
    expect(isOpen()).toBe(false);
    open();
    act(() => query('.outside').focus());
    expect(isOpen()).toBe(false);
  });

  it('should leave its state to the application', () => {
    const onExpandedChange = vi.fn();
    const { trigger, items, isOpen, open, update } = renderDial({
      expanded: false,
      onExpandedChange,
    });
    open(true);
    expect(onExpandedChange).toHaveBeenCalledExactlyOnceWith(true);
    expect(isOpen()).toBe(false);
    update({ expanded: true, onExpandedChange });
    expect(isOpen()).toBe(true);
    expect(document.activeElement).toBe(trigger);
    fireEvent.click(items[0]);
    expect(onExpandedChange).toHaveBeenLastCalledWith(false);
  });

  it('should place the labels toward the middle of the viewport', () => {
    const { query, root, update } = renderDial();
    expect(root.className).toBe(
      'ohmyui-speed-dial ohmyui-speed-dial--primary ohmyui-speed-dial--md ohmyui-speed-dial--up ohmyui-speed-dial--labels-start',
    );
    update({ placement: 'bottom-start' });
    expect(root.classList.contains('ohmyui-speed-dial--labels-end')).toBe(true);
    expect(query('ohmyui-speed-dial').getAttribute('data-placement')).toBe(
      'bottom-start',
    );
    update({ placement: 'bottom-start', labelSide: 'start' });
    expect(root.classList.contains('ohmyui-speed-dial--labels-start')).toBe(
      true,
    );
  });

  it('should show the labels on hover only when asked or horizontal', () => {
    const { root, update } = renderDial({ showLabels: false });
    const hover = 'ohmyui-speed-dial--hover-labels';
    expect(root.classList.contains(hover)).toBe(true);
    update({ direction: 'start' });
    expect(root.classList.contains(hover)).toBe(true);
    expect(root.classList.contains('ohmyui-speed-dial--labels-start')).toBe(
      false,
    );
  });

  it('should use the text of the language and its own name', () => {
    const { trigger, menu, update } = renderDial({}, 'it');
    expect(trigger.textContent).toBe('Azioni');
    expect(menu.getAttribute('aria-label')).toBe('Azioni');
    update({ label: 'Create' });
    expect(trigger.textContent).toBe('Create');
  });

  it('should give its button through the ref', () => {
    const ref = createRef<HTMLButtonElement>();
    const { trigger } = renderDial({ ref });
    expect(ref.current).toBe(trigger);
  });
});
