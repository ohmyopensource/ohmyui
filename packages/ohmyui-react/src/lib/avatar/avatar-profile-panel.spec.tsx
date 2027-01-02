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
 * @file avatar-profile-panel.spec.tsx
 * @description Unit tests of AvatarProfilePanel: the avatar button, the panel
 * opened by the user or by the application, the order and the alignment of the
 * content on each side, the move to the opposite side, the keyboard and the
 * focus, the callbacks of the rows and the texts in each language.
 */

import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/react';
import { OhmyuiI18nProvider } from '../i18n/i18n.js';
import {
  OhmyuiAvatarProfilePanel,
  type OhmyuiAvatarProfilePanelProps,
  type OhmyuiProfileAccount,
  type OhmyuiProfilePanelAction,
} from './avatar-profile-panel.js';

const accounts: OhmyuiProfileAccount[] = [
  { id: 'a', name: 'Ada Lovelace', email: 'ada@example.com', current: true },
  { id: 'b', name: 'Grace Hopper', email: 'grace@example.com' },
  { id: 'c', name: 'Alan Turing', badge: 'Admin' },
];

const actions: OhmyuiProfilePanelAction[] = [
  { id: 'billing', label: 'Billing' },
  { id: 'export', label: 'Export data', disabled: true },
];

/** Renders a panel and returns its parts. */
function renderPanel(props: OhmyuiAvatarProfilePanelProps = {}) {
  const all = { accounts, actions, showAddAccount: true, ...props };
  const { container, rerender } = render(<OhmyuiAvatarProfilePanel {...all} />);
  const host = container.querySelector(
    'ohmyui-avatar-profile-panel',
  ) as HTMLElement;
  const query = <T extends HTMLElement = HTMLElement>(selector: string) =>
    host.querySelector<T>(`.ohmyui-profile-panel__${selector}`) as T;
  const queryAll = (selector: string) =>
    Array.from(
      host.querySelectorAll<HTMLButtonElement>(
        `.ohmyui-profile-panel__${selector}`,
      ),
    );
  return {
    host,
    query,
    queryAll,
    trigger: query<HTMLButtonElement>('trigger'),
    panel: query('panel'),
    isOpen: () =>
      query('panel').classList.contains('ohmyui-profile-panel__panel--open'),
    texts: (selector: string) =>
      queryAll(selector).map((element) => element.textContent),
    update: (next: OhmyuiAvatarProfilePanelProps) =>
      rerender(<OhmyuiAvatarProfilePanel {...all} {...next} />),
  };
}

describe('AvatarProfilePanel', () => {
  afterEach(() => cleanup());

  it('should render the avatar button of the current account', () => {
    const { trigger, panel } = renderPanel();
    expect(trigger.getAttribute('aria-haspopup')).toBe('dialog');
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(trigger.getAttribute('aria-controls')).toBe(panel.id);
    expect(trigger.getAttribute('aria-label')).toBe(
      'Ada Lovelace, account menu',
    );
    expect(
      trigger.querySelector('ohmyui-avatar')?.getAttribute('aria-hidden'),
    ).toBe('true');
    expect(panel.className).toBe(
      'ohmyui-profile-panel__panel ohmyui-profile-panel__panel--bottom ohmyui-profile-panel__panel--vertical ohmyui-profile-panel__panel--align-start ohmyui-profile-panel__panel--content-start ohmyui-profile-panel__panel--ios',
    );
    expect(panel.getAttribute('role')).toBe('dialog');
    expect(panel.getAttribute('aria-label')).toBe('Account menu');
    expect(panel.hasAttribute('inert')).toBe(true);
  });

  it('should use the first account when none is current', () => {
    const { trigger, query, update } = renderPanel({
      accounts: accounts.map((account) => ({ ...account, current: false })),
    });
    expect(trigger.getAttribute('aria-label')).toBe(
      'Ada Lovelace, account menu',
    );
    update({ accounts: [] });
    expect(trigger.getAttribute('aria-label')).toBe('Account menu');
    expect(query('current')).toBeNull();
  });

  it('should open and close with the avatar button', () => {
    const onVisibleChange = vi.fn();
    const onOpened = vi.fn();
    const onClosed = vi.fn();
    const { trigger, panel, isOpen } = renderPanel({
      onVisibleChange,
      onOpened,
      onClosed,
    });
    fireEvent.click(trigger);
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    expect(isOpen()).toBe(true);
    expect(panel.hasAttribute('inert')).toBe(false);
    expect(document.activeElement).toBe(panel);
    fireEvent.click(trigger);
    expect(isOpen()).toBe(false);
    expect(onVisibleChange.mock.calls).toEqual([[true], [false]]);
    expect(onOpened).toHaveBeenCalledTimes(1);
    expect(onClosed).toHaveBeenCalledTimes(1);
  });

  it('should follow visible when the application controls it', () => {
    const onVisibleChange = vi.fn();
    const { trigger, isOpen, update } = renderPanel({
      visible: false,
      onVisibleChange,
    });
    fireEvent.click(trigger);
    expect(onVisibleChange).toHaveBeenCalledWith(true);
    expect(isOpen()).toBe(false);
    update({ visible: true, onVisibleChange });
    expect(isOpen()).toBe(true);
    fireEvent.click(document.body);
    expect(onVisibleChange).toHaveBeenLastCalledWith(false);
    expect(isOpen()).toBe(true);
  });

  it('should start open with defaultVisible', () => {
    const { panel, isOpen } = renderPanel({ defaultVisible: true });
    expect(isOpen()).toBe(true);
    expect(document.activeElement).toBe(panel);
  });

  it('should list the sections from the avatar outward when it opens below', () => {
    const { queryAll, texts } = renderPanel();
    const sections = queryAll('section');
    expect(texts('account .ohmyui-profile-panel__name')).toEqual([
      'Grace Hopper',
      'Alan Turing',
    ]);
    expect(texts('action-label')).toEqual([
      'Add account',
      'Billing',
      'Export data',
      'Profile settings',
      'Sign out',
    ]);
    expect(
      sections[0].querySelector('.ohmyui-profile-panel__current'),
    ).not.toBeNull();
    expect(
      sections[2].querySelector('.ohmyui-profile-panel__action'),
    ).not.toBeNull();
  });

  it('should reverse the content when the panel grows upward', () => {
    const { queryAll, texts, update } = renderPanel();
    const placements: OhmyuiAvatarProfilePanelProps[] = [
      { side: 'top', align: 'start' },
      { side: 'right', align: 'end' },
      { side: 'left', align: 'end' },
    ];
    for (const placement of placements) {
      update(placement);
      expect(
        queryAll('section')[2].querySelector('.ohmyui-profile-panel__current'),
      ).not.toBeNull();
      expect(texts('account .ohmyui-profile-panel__name')).toEqual([
        'Alan Turing',
        'Grace Hopper',
      ]);
      expect(texts('action-label')[0]).toBe('Sign out');
    }
    update({ side: 'right', align: 'center' });
    expect(
      queryAll('section')[0].querySelector('.ohmyui-profile-panel__current'),
    ).not.toBeNull();
  });

  it('should align the content toward the avatar', () => {
    const { panel, update } = renderPanel();
    const cases: [OhmyuiAvatarProfilePanelProps, string][] = [
      [{ side: 'bottom', align: 'start' }, 'start'],
      [{ side: 'bottom', align: 'end' }, 'end'],
      [{ side: 'top', align: 'center' }, 'center'],
      [{ side: 'right', align: 'end' }, 'start'],
      [{ side: 'left', align: 'start' }, 'end'],
      [{ side: 'left', align: 'start', contentAlign: 'start' }, 'start'],
    ];
    for (const [placement, content] of cases) {
      update(placement);
      expect(
        panel.classList.contains(
          `ohmyui-profile-panel__panel--content-${content}`,
        ),
      ).toBe(true);
      expect(
        panel.classList.contains(
          `ohmyui-profile-panel__panel--${placement.side}`,
        ),
      ).toBe(true);
    }
  });

  describe('in a corner of the page', () => {
    /** Renders a panel with an avatar near the bottom right corner. */
    function renderInCorner(props: OhmyuiAvatarProfilePanelProps = {}) {
      const view = renderPanel(props);
      const root = view.host.querySelector(
        '.ohmyui-profile-panel',
      ) as HTMLElement;
      vi.spyOn(root, 'getBoundingClientRect').mockReturnValue(
        new DOMRect(900, 700, 40, 40),
      );
      Object.defineProperty(view.panel, 'offsetWidth', { value: 300 });
      Object.defineProperty(view.panel, 'offsetHeight', { value: 320 });
      return view;
    }

    it('should move to the opposite side and alignment', () => {
      const { trigger, panel } = renderInCorner();
      fireEvent.click(trigger);
      for (const name of ['top', 'align-end', 'content-end']) {
        expect(
          panel.classList.contains(`ohmyui-profile-panel__panel--${name}`),
        ).toBe(true);
      }
    });

    it('should focus the first row in the new order', () => {
      const { trigger, texts } = renderInCorner();
      fireEvent.keyDown(trigger, { key: 'ArrowDown' });
      expect(texts('action-label')[0]).toBe('Sign out');
      expect(document.activeElement?.textContent).toBe('Sign out');
    });

    it('should stay on the side asked without flip', () => {
      const { trigger, panel } = renderInCorner({ flip: false });
      fireEvent.click(trigger);
      for (const name of ['bottom', 'align-start']) {
        expect(
          panel.classList.contains(`ohmyui-profile-panel__panel--${name}`),
        ).toBe(true);
      }
    });
  });

  it('should move between the rows with the keyboard', () => {
    const { host, trigger, panel } = renderPanel();
    fireEvent.click(trigger);
    const rows = Array.from(
      host.querySelectorAll<HTMLButtonElement>(
        'button.ohmyui-profile-panel__row',
      ),
    ).filter((row) => !row.disabled);
    const last = rows[rows.length - 1];
    fireEvent.keyDown(panel, { key: 'ArrowDown' });
    expect(document.activeElement).toBe(rows[0]);
    fireEvent.keyDown(rows[0], { key: 'ArrowUp' });
    expect(document.activeElement).toBe(last);
    fireEvent.keyDown(last, { key: 'ArrowDown' });
    expect(document.activeElement).toBe(rows[0]);
    fireEvent.keyDown(rows[0], { key: 'End' });
    expect(document.activeElement).toBe(last);
    fireEvent.keyDown(last, { key: 'Home' });
    expect(document.activeElement).toBe(rows[0]);
    expect(rows.map((row) => row.textContent)).not.toContain('Export data');
  });

  it('should open with the arrow keys on the avatar', () => {
    const { trigger, query, queryAll, isOpen } = renderPanel();
    fireEvent.keyDown(trigger, { key: 'ArrowDown' });
    expect(isOpen()).toBe(true);
    expect(document.activeElement).toBe(query('current'));
    fireEvent.keyDown(trigger, { key: 'ArrowUp' });
    expect(document.activeElement).toBe(queryAll('action').at(-1));
    fireEvent.keyDown(trigger, { key: 'Escape' });
    expect(isOpen()).toBe(false);
  });

  it('should close with Escape and give the focus back to the avatar', () => {
    const { trigger, panel, isOpen } = renderPanel();
    fireEvent.click(trigger);
    fireEvent.keyDown(panel, { key: 'Escape' });
    expect(isOpen()).toBe(false);
    expect(document.activeElement).toBe(trigger);
  });

  it('should close on a click outside', () => {
    const { trigger, query, isOpen } = renderPanel();
    fireEvent.click(trigger);
    fireEvent.click(query('heading'));
    expect(isOpen()).toBe(true);
    fireEvent.click(document.body);
    expect(isOpen()).toBe(false);
  });

  it('should close when the focus leaves', () => {
    const { trigger, panel, isOpen } = renderPanel();
    fireEvent.click(trigger);
    fireEvent.focusOut(panel, { relatedTarget: trigger });
    expect(isOpen()).toBe(true);
    fireEvent.focusOut(panel, { relatedTarget: document.body });
    expect(isOpen()).toBe(false);
  });

  it('should call back with the chosen account and close', () => {
    const onAccountSelected = vi.fn();
    const onCurrentAccountClicked = vi.fn();
    const { trigger, query, isOpen } = renderPanel({
      onAccountSelected,
      onCurrentAccountClicked,
    });
    fireEvent.click(trigger);
    fireEvent.click(query('account'));
    expect(onAccountSelected).toHaveBeenCalledWith(accounts[1]);
    expect(isOpen()).toBe(false);
    expect(document.activeElement).toBe(trigger);
    fireEvent.click(trigger);
    fireEvent.click(query('current'));
    expect(onCurrentAccountClicked).toHaveBeenCalledWith(accounts[0]);
  });

  it('should call back for each action', () => {
    const called: string[] = [];
    const { trigger, queryAll, isOpen } = renderPanel({
      onAddAccountClicked: () => called.push('add'),
      onActionClicked: (action) => called.push(action.id),
      onSettingsClicked: () => called.push('settings'),
      onLogoutClicked: () => called.push('logout'),
    });
    for (const index of [0, 1, 3, 4]) {
      fireEvent.click(trigger);
      fireEvent.click(queryAll('action')[index]);
      expect(isOpen()).toBe(false);
    }
    expect(called).toEqual(['add', 'billing', 'settings', 'logout']);
    expect(queryAll('action')[2].disabled).toBe(true);
    expect(queryAll('action')[4].className).toBe(
      'ohmyui-profile-panel__row ohmyui-profile-panel__action ohmyui-profile-panel__action--danger',
    );
  });

  it('should render a static current account and hide the actions', () => {
    const { query } = renderPanel({
      currentAccountClickable: false,
      actions: [],
      showAddAccount: false,
      showSettings: false,
      showLogout: false,
    });
    expect(query('current').tagName).toBe('DIV');
    expect(query('action')).toBeNull();
  });

  it('should label the rows for screen readers', () => {
    const { query } = renderPanel();
    expect(query('current .ohmyui-profile-panel__hidden').textContent).toBe(
      'Current account',
    );
    expect(query('account .ohmyui-profile-panel__hidden').textContent).toBe(
      'Switch to',
    );
    expect(
      query('account .ohmyui-profile-panel__avatar').getAttribute(
        'aria-hidden',
      ),
    ).toBe('true');
  });

  it('should use the texts of the current language', () => {
    const { container } = render(
      <OhmyuiI18nProvider locale="it">
        <OhmyuiAvatarProfilePanel accounts={accounts} />
      </OhmyuiI18nProvider>,
    );
    expect(
      container
        .querySelector('.ohmyui-profile-panel__trigger')
        ?.getAttribute('aria-label'),
    ).toBe("Ada Lovelace, menu dell'account");
    expect(
      container.querySelector('.ohmyui-profile-panel__heading')?.textContent,
    ).toBe('Altri account');
    expect(
      Array.from(
        container.querySelectorAll('.ohmyui-profile-panel__action-label'),
        (label) => label.textContent,
      ),
    ).toEqual(['Impostazioni profilo', 'Esci']);
  });

  it('should set the width of the panel', () => {
    const { panel, update } = renderPanel();
    expect(panel.style.width).toBe('300px');
    update({ panelWidth: '20rem' });
    expect(panel.style.width).toBe('20rem');
  });
});
