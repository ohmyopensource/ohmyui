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
 * @file command-palette.spec.tsx
 * @description Unit tests of CommandPalette and of useOhmyuiHotkeyKeys: the
 * dialog with its trigger and its field, the groups and the recent commands,
 * the search and the live region, the keys, also inside another dialog, the
 * pages of commands, the shortcut, the mouse, the state left to the
 * application, the filter done elsewhere, the loading and empty rows, the texts
 * in Italian and the ref.
 */

import { StrictMode, createRef, type ReactNode } from 'react';
import { renderToString } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render } from '@testing-library/react';
import { OhmyuiI18nProvider } from '../i18n/i18n.js';
import {
  OhmyuiCommandPalette,
  type OhmyuiCommandPaletteItem,
  type OhmyuiCommandPaletteProps,
} from './command-palette.js';
import { useOhmyuiHotkeyKeys } from './hotkey-keys.js';

const light: OhmyuiCommandPaletteItem = { id: 'light', label: 'Light' };
const dark: OhmyuiCommandPaletteItem = { id: 'dark', label: 'Dark' };
const theme: OhmyuiCommandPaletteItem = {
  id: 'theme',
  label: 'Change theme',
  group: 'Settings',
  placeholder: 'Choose a theme…',
  children: [light, dark],
};
const upload: OhmyuiCommandPaletteItem = {
  id: 'upload',
  label: 'Upload a file',
  group: 'Actions',
  description: 'Share a file with the class',
};
const commands: OhmyuiCommandPaletteItem[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    group: 'Pages',
    icon: <svg className="icon" />,
  },
  {
    id: 'exams',
    label: 'Exams',
    group: 'Pages',
    description: 'Booked and passed exams',
    keywords: ['grades'],
    shortcut: 'Alt+3',
  },
  upload,
  { id: 'export', label: 'Export grades', group: 'Actions', disabled: true },
  theme,
  { id: 'sign-out', label: 'Sign out' },
];

/** Text of an element with single spaces. */
const text = (element: Element | null | undefined) =>
  element?.textContent?.replace(/\s+/g, ' ').trim() ?? '';

/** Renders a palette with a button and returns functions that use it. */
function renderPalette(
  props: OhmyuiCommandPaletteProps = {},
  {
    locale = 'en' as 'en' | 'it',
    around = (palette: ReactNode): ReactNode => palette,
  } = {},
) {
  const ui = (next: OhmyuiCommandPaletteProps) => (
    <OhmyuiI18nProvider locale={locale}>
      {around(
        <OhmyuiCommandPalette
          trigger={<button type="button">Search</button>}
          commands={commands}
          {...next}
        />,
      )}
    </OhmyuiI18nProvider>
  );
  const { container, rerender } = render(ui(props));
  const all = (selector: string) =>
    Array.from(container.querySelectorAll<HTMLElement>(selector));
  /** First element of the palette with the end of its class. */
  const part = (name: string) =>
    container.querySelector<HTMLElement>(
      `.ohmyui-command-palette__${name}`,
    ) as HTMLElement;
  const input = () => part('input') as HTMLInputElement;
  const trigger = container.querySelector('button') as HTMLButtonElement;
  return {
    all,
    part,
    input,
    trigger,
    dialog: container.querySelector('dialog') as HTMLDialogElement,
    options: () => all('[role="option"]'),
    names: () => all('.ohmyui-command-palette__label').map(text),
    active: () =>
      text(
        container.querySelector(
          '.ohmyui-command-palette__option--active .ohmyui-command-palette__name',
        ),
      ),
    status: () => text(container.querySelector('[role="status"]')),
    open: () => {
      trigger.focus();
      fireEvent.click(trigger);
    },
    type: (value: string) => fireEvent.change(input(), { target: { value } }),
    /** Presses a key in the field; false when the palette handles it. */
    key: (key: string, init: KeyboardEventInit = {}) =>
      fireEvent.keyDown(input(), { key, ...init }),
    update: (next: OhmyuiCommandPaletteProps) => rerender(ui(next)),
  };
}

/** Presses a key on the page, outside every field. */
const pressOnPage = (key: string, init: KeyboardEventInit = {}) =>
  fireEvent.keyDown(document.body, { key, ...init });

describe('CommandPalette', () => {
  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  it('should open a dialog with a field that controls the commands', () => {
    const onOpened = vi.fn();
    const { dialog, input, options, open, part, trigger } = renderPalette({
      onOpened,
    });
    expect(dialog.hasAttribute('open')).toBe(false);
    expect(dialog.getAttribute('aria-label')).toBe('Command palette');
    expect(trigger.getAttribute('aria-haspopup')).toBe('dialog');
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(trigger.hasAttribute('aria-controls')).toBe(false);
    expect(trigger.getAttribute('aria-keyshortcuts')).toBe('Control+K');
    expect(input()).toBeNull();
    open();
    expect(dialog.hasAttribute('open')).toBe(true);
    expect(onOpened).toHaveBeenCalledOnce();
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    expect(trigger.getAttribute('aria-controls')).toBe(dialog.id);
    expect(document.activeElement).toBe(input());
    expect(input().getAttribute('role')).toBe('combobox');
    expect(input().getAttribute('aria-label')).toBe('Search commands');
    expect(input().placeholder).toBe('Type a command or search…');
    expect(input().getAttribute('aria-controls')).toBe(part('list').id);
    expect(input().getAttribute('aria-activedescendant')).toBe(options()[0].id);
    expect(document.body.style.overflow).toBe('hidden');
  });

  it('should show the commands in groups, with the recent ones first', () => {
    const { all, active, names, open, options, part } = renderPalette({
      recent: ['dark', 'exams', 'missing'],
    });
    open();
    const groups = all('[role="group"]').map((group) =>
      text(
        document.getElementById(group.getAttribute('aria-labelledby') ?? ''),
      ),
    );
    expect(groups).toEqual(['Recent', 'Pages', 'Actions', 'Settings']);
    expect(names()).toEqual([
      'Change theme Dark',
      'Exams',
      'Dashboard',
      'Exams',
      'Upload a file',
      'Export grades',
      'Change theme, more commands',
      'Sign out',
    ]);
    expect(text(options()[3])).toBe('Exams Booked and passed exams Alt+3');
    expect(options()[5].getAttribute('aria-disabled')).toBe('true');
    expect(active()).toBe('Dark');
    expect(options()[0].getAttribute('aria-selected')).toBe('true');
    expect(part('icon').childNodes.length).toBe(0);
    expect(options()[2].querySelector('.icon')).not.toBeNull();
  });

  it('should find and order the commands as the user types', () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    const onSearchChange = vi.fn();
    const { active, input, names, open, part, status, type } = renderPalette({
      onSearchChange,
    });
    open();
    type('grad');
    expect(names()).toEqual(['Export grades', 'Exams']);
    expect(active()).toBe('Exams');
    expect(text(part('match'))).toBe('grad');
    expect(status()).toBe('');
    act(() => vi.advanceTimersByTime(500));
    expect(status()).toBe('2 results');
    type('xyz');
    expect(names()).toEqual([]);
    expect(text(part('note'))).toBe('No results for “xyz”');
    expect(input().hasAttribute('aria-activedescendant')).toBe(false);
    act(() => vi.advanceTimersByTime(500));
    expect(status()).toBe('No results for “xyz”');
    fireEvent.click(part('button'));
    expect(input().value).toBe('');
    expect(document.activeElement).toBe(input());
    expect(onSearchChange.mock.calls).toEqual([['grad'], ['xyz'], ['']]);
  });

  it('should move with the keys and choose with Enter', () => {
    const calls: string[] = [];
    const onSelected = vi.fn(() => calls.push('selected'));
    const { active, dialog, key, open, trigger } = renderPalette({
      onSelected,
      onVisibleChange: (visible) => calls.push(`visible ${visible}`),
      onClosed: () => calls.push('closed'),
    });
    open();
    key('ArrowUp');
    expect(active()).toBe('Sign out');
    key('ArrowDown');
    key('ArrowDown');
    expect(active()).toBe('Exams');
    key('PageDown');
    expect(active()).toBe('Sign out');
    key('ArrowUp');
    key('ArrowUp');
    expect(active()).toBe('Upload a file');
    expect(key('Enter')).toBe(false);
    expect(onSelected).toHaveBeenCalledWith({ item: upload, path: [] });
    expect(calls).toEqual([
      'visible true',
      'visible false',
      'closed',
      'selected',
    ]);
    expect(dialog.hasAttribute('open')).toBe(false);
    expect(document.activeElement).toBe(trigger);
    expect(document.body.style.overflow).toBe('');
  });

  it('should pass a command once the focus is back, and only once', () => {
    let focused: Element | null = null;
    const onSelected = vi.fn(() => {
      focused = document.activeElement;
    });
    const { key, open, trigger, update } = renderPalette(
      { onSelected },
      { around: (palette) => <StrictMode>{palette}</StrictMode> },
    );
    open();
    key('Enter');
    expect(focused).toBe(trigger);
    update({ onSelected, size: 'lg' });
    expect(onSelected).toHaveBeenCalledOnce();
  });

  it('should open a page of commands and go back', () => {
    const { dialog, input, key, names, open, part, status, type } =
      renderPalette();
    open();
    type('change theme');
    key('Enter');
    expect(names()).toEqual(['Light', 'Dark']);
    expect(input().value).toBe('');
    expect(input().placeholder).toBe('Choose a theme…');
    expect(input().getAttribute('aria-label')).toBe('Search in Change theme');
    expect(text(part('page'))).toBe('Change theme, Back');
    expect(status()).toBe('Change theme, 2 results');
    expect(document.activeElement).toBe(input());
    expect(key('Escape')).toBe(false);
    expect(names()).toContain('Dashboard');
    type('change theme');
    key('Enter');
    key('Backspace');
    expect(names()).toContain('Dashboard');
    type('change theme');
    key('Enter');
    fireEvent.click(part('page'));
    expect(names()).toContain('Dashboard');
    expect(document.activeElement).toBe(input());
    key('Escape');
    expect(dialog.hasAttribute('open')).toBe(false);
  });

  it('should choose a command of a page with its path', () => {
    const onSelected = vi.fn();
    const { key, open, type } = renderPalette({ onSelected });
    open();
    type('dark');
    key('Enter');
    expect(onSelected).toHaveBeenCalledWith({ item: dark, path: [theme] });
  });

  it('should keep the composition and the keys of the dialog to itself', () => {
    const outside = vi.fn();
    const { active, dialog, key, open } = renderPalette(
      {},
      {
        around: (palette) => (
          <div role="presentation" onKeyDown={outside}>
            {palette}
          </div>
        ),
      },
    );
    open();
    key('ArrowDown', { isComposing: true });
    expect(active()).toBe('Dashboard');
    expect(outside).toHaveBeenCalledOnce();
    key('Escape', { isComposing: true });
    expect(dialog.hasAttribute('open')).toBe(true);
    key('Tab');
    key('Escape');
    expect(dialog.hasAttribute('open')).toBe(false);
    expect(outside).toHaveBeenCalledOnce();
  });

  it('should go back when the browser asks to close', () => {
    const { dialog, key, names, open, type } = renderPalette();
    const cancel = () => {
      const event = new Event('cancel', { cancelable: true });
      fireEvent(dialog, event);
      return event.defaultPrevented;
    };
    open();
    type('change theme');
    key('Enter');
    expect(cancel()).toBe(true);
    expect(names()).toContain('Dashboard');
    cancel();
    expect(dialog.hasAttribute('open')).toBe(false);
  });

  it('should open and close with the shortcut from the page', () => {
    const { dialog, input, trigger, update } = renderPalette();
    pressOnPage('k', { ctrlKey: true });
    expect(dialog.hasAttribute('open')).toBe(true);
    pressOnPage('k', { ctrlKey: true });
    expect(dialog.hasAttribute('open')).toBe(false);
    update({ hotkey: null });
    expect(pressOnPage('k', { ctrlKey: true })).toBe(true);
    expect(dialog.hasAttribute('open')).toBe(false);
    expect(trigger.hasAttribute('aria-keyshortcuts')).toBe(false);
    update({ hotkey: '/' });
    pressOnPage('/');
    expect(dialog.hasAttribute('open')).toBe(true);
    // In the field it is a character.
    expect(fireEvent.keyDown(input(), { key: '/' })).toBe(true);
    expect(dialog.hasAttribute('open')).toBe(true);
  });

  it('should follow the mouse and close on a click outside', () => {
    const onSelected = vi.fn();
    const { active, dialog, input, names, open, options, trigger } =
      renderPalette({ onSelected });
    open();
    fireEvent.pointerMove(options()[1]);
    expect(active()).toBe('Exams');
    fireEvent.pointerMove(options()[3]);
    expect(active()).toBe('Exams');
    fireEvent.click(options()[3]);
    expect(onSelected).not.toHaveBeenCalled();
    fireEvent.click(options()[4]);
    expect(names()).toEqual(['Light', 'Dark']);
    expect(document.activeElement).toBe(input());
    // A press that starts inside does not close it.
    fireEvent.click(dialog, { clientX: 5, clientY: 5 });
    expect(dialog.hasAttribute('open')).toBe(true);
    fireEvent(
      dialog,
      new MouseEvent('pointerdown', { bubbles: true, clientX: 5, clientY: 5 }),
    );
    fireEvent.click(dialog, { clientX: 5, clientY: 5 });
    expect(dialog.hasAttribute('open')).toBe(false);
    expect(document.activeElement).toBe(trigger);
  });

  it('should keep the command highlighted while the list changes', () => {
    const onSelected = vi.fn();
    const { active, dialog, key, open, options, update } = renderPalette({
      closeOnSelect: false,
      onSelected,
    });
    open();
    fireEvent.click(options()[0]);
    expect(onSelected).toHaveBeenCalledOnce();
    expect(dialog.hasAttribute('open')).toBe(true);
    key('ArrowDown');
    expect(active()).toBe('Exams');
    update({ closeOnSelect: false, onSelected, recent: ['dashboard'] });
    expect(active()).toBe('Exams');
  });

  it('should leave its state to the application', () => {
    const onVisibleChange = vi.fn();
    const onSearchChange = vi.fn();
    const props = { onVisibleChange, onSearchChange };
    const { dialog, key, type, update } = renderPalette({
      ...props,
      visible: true,
    });
    expect(dialog.hasAttribute('open')).toBe(true);
    type('dark');
    key('Escape');
    expect(onVisibleChange.mock.calls).toEqual([[false]]);
    expect(dialog.hasAttribute('open')).toBe(true);
    update({ ...props, visible: false });
    expect(dialog.hasAttribute('open')).toBe(false);
    expect(onSearchChange.mock.calls).toEqual([['dark'], ['']]);
    update({ ...props, visible: true });
    // The browser closes the dialog without asking.
    dialog.removeAttribute('open');
    fireEvent(dialog, new Event('close'));
    expect(onVisibleChange).toHaveBeenCalledTimes(2);
  });

  it('should show commands filtered elsewhere, loading and none', () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    const filter = 'none' as const;
    const { names, open, part, status, type, update } = renderPalette({
      filter,
      commands: [upload, commands[0]],
    });
    open();
    type('file');
    expect(names()).toEqual(['Upload a file', 'Dashboard']);
    expect(text(part('match'))).toBe('file');
    update({ filter, commands: [], loading: true });
    expect(part('list').getAttribute('aria-busy')).toBe('true');
    expect(text(part('note'))).toBe('Loading…');
    act(() => vi.advanceTimersByTime(500));
    expect(status()).toBe('Loading…');
    update({ filter, commands: [upload] });
    expect(status()).toBe('1 result');
    update({ filter, commands: [] });
    type('');
    expect(text(part('note'))).toBe('No commands');
  });

  it('should write its texts in Italian', () => {
    const { dialog, input, open, part } = renderPalette(
      { recent: ['exams'] },
      { locale: 'it' },
    );
    open();
    expect(dialog.getAttribute('aria-label')).toBe('Palette dei comandi');
    expect(input().getAttribute('aria-label')).toBe('Cerca comandi');
    expect(input().placeholder).toBe('Scrivi un comando o cerca…');
    expect(text(part('group-label'))).toBe('Recenti');
    expect(text(part('footer'))).toBe('↑↓ Muoviti Invio Scegli Esc Chiudi');
  });

  it('should set the classes and give the native dialog to ref', () => {
    const ref = createRef<HTMLDialogElement>();
    const { container } = render(
      <OhmyuiCommandPalette
        ref={ref}
        commands={commands}
        defaultVisible
        showHints={false}
        variant="success"
        size="lg"
      />,
    );
    const dialog = container.querySelector('dialog');
    expect(ref.current).toBe(dialog);
    expect(dialog?.className).toBe(
      'ohmyui-command-palette ohmyui-command-palette--success ohmyui-command-palette--lg',
    );
    expect(dialog?.hasAttribute('open')).toBe(true);
    const footer = container.querySelector('.ohmyui-command-palette__footer');
    expect(footer?.hasAttribute('hidden')).toBe(true);
    expect(container.querySelector('.ohmyui-kbd--sm')).not.toBeNull();
  });
});

describe('useOhmyuiHotkeyKeys', () => {
  /** Shows the keys of a shortcut. */
  function Keys({ hotkey }: { hotkey?: string | null }) {
    return <p>{useOhmyuiHotkeyKeys(hotkey).join(' ')}</p>;
  }

  afterEach(() => {
    cleanup();
    Reflect.deleteProperty(window.navigator, 'platform');
  });

  it('should name the keys as the device does', () => {
    Object.defineProperty(window.navigator, 'platform', {
      configurable: true,
      value: 'MacIntel',
    });
    const container = document.createElement('div');
    container.innerHTML = renderToString(<Keys />);
    expect(container.textContent).toBe('Ctrl K');
    const { rerender } = render(<Keys />, { container, hydrate: true });
    expect(container.textContent).toBe('⌘ K');
    rerender(<Keys hotkey="shift+/" />);
    expect(container.textContent).toBe('⇧ /');
    rerender(<Keys hotkey={null} />);
    expect(container.textContent).toBe('');
  });
});
