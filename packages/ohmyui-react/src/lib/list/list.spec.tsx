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
 * @file list.spec.tsx
 * @description Unit tests of List: the content of the rows, the links and the
 * router, the buttons, the choice of one or more rows, the keys, the row that
 * Tab reaches, the loading rows, the empty state, custom rows, the classes and
 * the ref.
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
import { OhmyuiI18nProvider } from '../i18n/i18n.js';
import { OhmyuiRouterProvider } from '../router/router.js';
import {
  OhmyuiList,
  type OhmyuiListItem,
  type OhmyuiListProps,
} from './list.js';

const people: OhmyuiListItem[] = [
  {
    id: 'ada',
    title: 'Ada Lovelace',
    description: 'Computer Science',
    meta: '10:24',
    avatar: { name: 'Ada Lovelace', status: 'online' },
    badge: 3,
  },
  { id: 'alan', title: 'Alan Turing', icon: <svg className="folder" /> },
  { id: 'grace', title: 'Grace Hopper', disabled: true },
  { id: 'linus', title: 'Linus Torvalds' },
];

const pages: OhmyuiListItem[] = [
  { title: 'Reports', href: '/reports?month=11#summary' },
  { title: 'Docs', href: 'https://example.org', external: true },
  { title: 'Archive', href: '/archive', disabled: true },
];

/** Renders a list and returns functions that read its parts. */
function renderList(props: OhmyuiListProps = {}, locale: 'en' | 'it' = 'en') {
  const navigate = vi.fn();
  const ui = (next: OhmyuiListProps) => (
    <OhmyuiI18nProvider locale={locale}>
      <OhmyuiRouterProvider navigate={navigate}>
        <OhmyuiList items={people} {...next} />
        <button className="outside" type="button">
          Outside
        </button>
      </OhmyuiRouterProvider>
    </OhmyuiI18nProvider>
  );
  const { container, rerender } = render(ui(props));
  const queryAll = (selector: string) =>
    Array.from(container.querySelectorAll<HTMLElement>(selector));
  const options = () => queryAll('[role="option"]');
  return {
    navigate,
    queryAll,
    query: (selector: string) =>
      container.querySelector<HTMLElement>(selector) as HTMLElement,
    options,
    /** Titles of the chosen rows. */
    chosen: () =>
      options()
        .filter((option) => option.getAttribute('aria-selected') === 'true')
        .map(
          (option) => option.querySelector('.ohmyui-list__title')?.textContent,
        ),
    /** Position of the row that Tab reaches. */
    tabStop: () => options().findIndex((option) => option.tabIndex === 0),
    update: (next: OhmyuiListProps) => rerender(ui(next)),
  };
}

/** Presses a key on the focused element and returns the event. */
function press(key: string, init: KeyboardEventInit = {}): Event {
  const target = document.activeElement as HTMLElement;
  const event = createEvent.keyDown(target, { key, ...init });
  fireEvent(target, event);
  return event;
}

describe('List', () => {
  /** Keeps jsdom from opening the links. */
  const stopNavigation = (event: Event) => event.preventDefault();

  beforeEach(() => window.addEventListener('click', stopNavigation));

  afterEach(() => {
    cleanup();
    window.removeEventListener('click', stopNavigation);
    vi.useRealTimers();
  });

  it('should render the rows with their content', () => {
    const { query, queryAll } = renderList();
    expect(query('ul').getAttribute('role')).toBe('list');
    expect(query('ul').hasAttribute('aria-label')).toBe(false);
    const [first, second] = queryAll('li');
    const text = (selector: string) =>
      first.querySelector(selector)?.textContent;
    expect(text('.ohmyui-list__title')).toBe('Ada Lovelace, online');
    expect(text('.ohmyui-list__description')).toBe('Computer Science');
    expect(text('.ohmyui-list__meta')).toBe('10:24');
    expect(text('ohmyui-badge')).toBe('3');
    expect(
      first.querySelector('.ohmyui-list__avatar')?.getAttribute('aria-hidden'),
    ).toBe('true');
    const tile = second.querySelector('.ohmyui-list__tile');
    expect(tile?.getAttribute('aria-hidden')).toBe('true');
    expect(tile?.querySelector('.folder')).not.toBeNull();
    expect(queryAll('li a, li button').length).toBe(0);
  });

  it('should make links of the rows with a destination', () => {
    const onClicked = vi.fn();
    const { queryAll, navigate } = renderList({
      items: pages,
      current: 0,
      onClicked,
    });
    const links = queryAll('a');
    expect(links.map((link) => link.getAttribute('href'))).toEqual([
      '/reports?month=11#summary',
      'https://example.org',
      null,
    ]);
    expect(links[0].getAttribute('aria-current')).toBe('page');
    expect(links[2].getAttribute('role')).toBe('link');
    expect(links[2].getAttribute('aria-disabled')).toBe('true');
    expect(queryAll('.ohmyui-list__chevron').length).toBe(2);
    fireEvent.click(links[1]);
    fireEvent.click(links[2]);
    expect(navigate).not.toHaveBeenCalled();
    fireEvent.click(links[0]);
    expect(navigate).toHaveBeenCalledExactlyOnceWith(
      '/reports?month=11#summary',
    );
    expect(onClicked.mock.calls.map(([click]) => click.index)).toEqual([1, 0]);
  });

  it('should make buttons of the rows with clickable', () => {
    const onClicked = vi.fn();
    const { queryAll } = renderList({
      clickable: true,
      current: 'alan',
      onClicked,
    });
    const buttons = queryAll('li > button') as HTMLButtonElement[];
    expect(buttons.length).toBe(4);
    expect(buttons[1].getAttribute('aria-current')).toBe('true');
    expect(buttons[1].classList.contains('ohmyui-list__row--current')).toBe(
      true,
    );
    expect(buttons[2].disabled).toBe(true);
    fireEvent.click(buttons[3]);
    expect(onClicked).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({ item: people[3], index: 3 }),
    );
  });

  it('should choose one row in a listbox', () => {
    const onSelectionChange = vi.fn();
    const { query, queryAll, options, chosen, tabStop } = renderList({
      selectable: true,
      clickable: true,
      defaultSelection: ['alan'],
      onSelectionChange,
    });
    const listbox = query('ul');
    expect(listbox.getAttribute('role')).toBe('listbox');
    expect(listbox.getAttribute('aria-label')).toBe('List');
    expect(listbox.hasAttribute('aria-multiselectable')).toBe(false);
    expect(queryAll('li button').length).toBe(0);
    expect(chosen()).toEqual(['Alan Turing']);
    expect(tabStop()).toBe(1);
    expect(options()[1].querySelector('.ohmyui-list__check')).not.toBeNull();
    expect(options()[2].getAttribute('aria-disabled')).toBe('true');

    act(() => options()[1].focus());
    expect(press('ArrowDown').defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(options()[3]);
    expect(tabStop()).toBe(3);
    press('Enter');
    expect(chosen()).toEqual(['Linus Torvalds']);
    press('Home');
    expect(document.activeElement).toBe(options()[0]);
    fireEvent.click(options()[2]);
    fireEvent.click(options()[0]);
    fireEvent.click(options()[0]);
    expect(onSelectionChange.mock.calls).toEqual([[['linus']], [['ada']]]);
  });

  it('should choose more rows with multiple', () => {
    const onSelectionChange = vi.fn();
    const { query, options } = renderList({
      selectable: true,
      multiple: true,
      onSelectionChange,
    });
    expect(query('ul').getAttribute('aria-multiselectable')).toBe('true');
    act(() => options()[0].focus());
    press(' ');
    press('End');
    press(' ');
    press(' ');
    press('a', { ctrlKey: true });
    press('a', { metaKey: true });
    expect(onSelectionChange.mock.calls).toEqual([
      [['ada']],
      [['ada', 'linus']],
      [['ada']],
      [['ada', 'alan', 'linus']],
      [[]],
    ]);
  });

  it('should leave the choice to the application', () => {
    const onSelectionChange = vi.fn();
    const props: OhmyuiListProps = {
      selectable: true,
      selection: ['ada'],
      onSelectionChange,
    };
    const { options, chosen, update } = renderList(props);
    fireEvent.click(options()[1]);
    expect(onSelectionChange).toHaveBeenCalledExactlyOnceWith(['alan']);
    expect(chosen()).toEqual(['Ada Lovelace, online']);
    update({ ...props, selection: ['alan'] });
    expect(chosen()).toEqual(['Alan Turing']);
  });

  it('should move to the row that starts with the typed letters', () => {
    vi.useFakeTimers();
    const { options } = renderList({ selectable: true });
    const focused = () =>
      options().findIndex((option) => option === document.activeElement);
    act(() => options()[0].focus());
    expect(press('l').defaultPrevented).toBe(true);
    expect(focused()).toBe(3);
    vi.advanceTimersByTime(600);
    press('a');
    expect(focused()).toBe(0);
    press('a');
    expect(focused()).toBe(1);
    // Shortcuts of the browser are left alone.
    expect(press('l', { ctrlKey: true }).defaultPrevented).toBe(false);
    expect(focused()).toBe(1);
  });

  it('should let Tab reach the chosen row, or the last one used', () => {
    const { query, options, tabStop, update } = renderList({
      selectable: true,
    });
    const leave = () => act(() => query('.outside').focus());
    expect(tabStop()).toBe(0);
    act(() => options()[0].focus());
    press('ArrowDown');
    leave();
    expect(tabStop()).toBe(1);
    update({ selectable: true, selection: ['linus'] });
    expect(tabStop()).toBe(3);
    act(() => options()[3].focus());
    press('Home');
    expect(tabStop()).toBe(0);
    leave();
    expect(tabStop()).toBe(3);
  });

  it('should shimmer while loading', () => {
    const { query, queryAll } = renderList({ loading: true, loadingItems: 2 });
    expect(query('.ohmyui-list').getAttribute('aria-busy')).toBe('true');
    expect(query('ul')).toBeNull();
    expect(query('.ohmyui-list__loading').getAttribute('aria-hidden')).toBe(
      'true',
    );
    expect(queryAll('ohmyui-skeleton-list-item').length).toBe(2);
    expect(query('.ohmyui-list__status').textContent).toBe('Loading');
  });

  it('should show an empty state without rows', () => {
    const { query, update } = renderList({ items: [] }, 'it');
    const text = () => query('ohmyui-empty-state').textContent;
    expect(text()).toBe('Niente da mostrareNon ci sono ancora elementi.');
    update({
      items: [],
      emptyTitle: 'No people',
      emptyDescription: 'Invite someone.',
      emptyIcon: null,
      emptyActions: <button type="button">Invite</button>,
    });
    expect(text()).toBe('No peopleInvite someone.Invite');
    expect(query('.ohmyui-empty-state__tile')).toBeNull();
  });

  it('should render custom rows', () => {
    const { queryAll } = renderList({
      selectable: true,
      selection: ['alan'],
      renderItem: (item, index, selected) => (
        <b className="custom">{`${index}: ${item.title} ${selected}`}</b>
      ),
    });
    expect(queryAll('.custom').map((row) => row.textContent)).toEqual([
      '0: Ada Lovelace false',
      '1: Alan Turing true',
      '2: Grace Hopper false',
      '3: Linus Torvalds false',
    ]);
    expect(queryAll('.ohmyui-list__title').length).toBe(0);
  });

  it('should set the classes of the look, the color and the size', () => {
    const { query } = renderList({
      appearance: 'cards',
      variant: 'info',
      size: 'sm',
      framed: true,
    });
    expect(query('ohmyui-list > div').className).toBe(
      'ohmyui-list ohmyui-list--cards ohmyui-list--info ohmyui-list--sm ohmyui-list--framed',
    );
  });

  it('should give its element through the ref', () => {
    const ref = createRef<HTMLDivElement>();
    const { query } = renderList({ ref });
    expect(ref.current).toBe(query('.ohmyui-list'));
  });
});
