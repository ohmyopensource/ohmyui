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
 * @file conversation-item.spec.tsx
 * @description Unit tests of ConversationItem: the button and its text, the
 * time as it gets older and on a server, the last message with its author, who
 * is writing, the unread count, the muted state, the links and the router, the
 * open conversation, the classes, the texts in Italian and the ref.
 */

import { createRef } from 'react';
import { renderToString } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/react';
import { OhmyuiI18nProvider } from '../i18n/i18n.js';
import { OhmyuiRouterProvider } from '../router/router.js';
import {
  OhmyuiConversationItem,
  type OhmyuiConversationItemProps,
} from './conversation-item.js';

const NOW = new Date(2026, 11, 5, 15, 0).getTime();
const HOUR = 60 * 60 * 1000;

/** Renders a conversation and returns functions that read and change it. */
function renderItem(
  props: OhmyuiConversationItemProps = {},
  locale: 'en' | 'it' = 'en',
) {
  const navigate = vi.fn();
  const ui = (next: OhmyuiConversationItemProps) => (
    <OhmyuiI18nProvider locale={locale}>
      <OhmyuiRouterProvider navigate={navigate}>
        <OhmyuiConversationItem
          name="Anna Bianchi"
          preview="See you at the library"
          time={NOW - 2 * HOUR}
          {...next}
        />
      </OhmyuiRouterProvider>
    </OhmyuiI18nProvider>
  );
  const { container, rerender } = render(ui(props));
  /** Element of the row with the end of its class. */
  const part = (name: string) =>
    container.querySelector<HTMLElement>(
      `.ohmyui-conversation-item__${name}`,
    ) as HTMLElement;
  const row = () =>
    container.querySelector('.ohmyui-conversation-item') as HTMLElement;
  return {
    navigate,
    part,
    row,
    text: () => row().textContent?.replace(/\s+/g, ' ').trim(),
    update: (next: OhmyuiConversationItemProps) => rerender(ui(next)),
  };
}

describe('ConversationItem', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(NOW);
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  it('should be a button read as one text', () => {
    const onClicked = vi.fn();
    const { part, row, text } = renderItem({ presence: 'online', onClicked });
    expect(row().tagName).toBe('BUTTON');
    expect(row().getAttribute('type')).toBe('button');
    expect(text()).toMatch(
      /^Anna Bianchi online 1:00\s?PM See you at the library$/,
    );
    expect(part('avatar').getAttribute('aria-hidden')).toBe('true');
    const dot = part('avatar').querySelector('.ohmyui-avatar__dot--online');
    expect(dot).not.toBeNull();
    fireEvent.click(row());
    expect(onClicked).toHaveBeenCalledOnce();
  });

  it('should write the time shorter as it gets older', () => {
    const { part, update } = renderItem();
    const time = part('time');
    expect(time.getAttribute('datetime')).toBe(
      new Date(NOW - 2 * HOUR).toISOString(),
    );
    expect(time.title).toMatch(/^Saturday, December 5, 2026/);
    update({ time: NOW - 20 * HOUR });
    expect(time.textContent).toBe('Yesterday');
    update({ time: NOW - 3 * 24 * HOUR });
    expect(time.textContent).toBe('Wed');
    update({ time: null });
    expect(time.childNodes.length).toBe(0);
  });

  it('should write only the instant of the time on a server', () => {
    const ui = <OhmyuiConversationItem name="Anna" time={NOW - 20 * HOUR} />;
    const container = document.createElement('div');
    container.innerHTML = renderToString(ui);
    const time = container.querySelector('time') as HTMLTimeElement;
    expect(time.outerHTML).toBe(
      `<time class="ohmyui-conversation-item__time" datetime="${new Date(NOW - 20 * HOUR).toISOString()}"></time>`,
    );
    render(ui, { container, hydrate: true });
    expect(time.textContent).toBe('Yesterday');
  });

  it('should write the author of the last message or who is writing', () => {
    const { part, row, update } = renderItem({ previewAuthor: 'Marco' });
    expect(part('line').textContent).toBe('Marco: See you at the library');
    update({ previewAuthor: 'Marco', outgoing: true });
    expect(part('line').textContent).toBe('You: See you at the library');
    update({ outgoing: true, typing: true });
    expect(part('author').childNodes.length).toBe(0);
    expect(part('text').textContent).toBe('typing…');
    expect(row().classList).toContain('ohmyui-conversation-item--typing');
    update({ preview: '' });
    expect(part('text').textContent).toBe('No messages yet');
  });

  it('should count the unread messages', () => {
    const { part, row, text, update } = renderItem();
    expect(part('count').childNodes.length).toBe(0);
    expect(row().classList).not.toContain('ohmyui-conversation-item--unread');
    update({ unread: 3 });
    expect(part('count').textContent).toBe('3');
    expect(text()).toMatch(/ 3 unread messages$/);
    expect(row().classList).toContain('ohmyui-conversation-item--unread');
    update({ unread: 250 });
    expect(part('count').textContent).toBe('99+');
  });

  it('should show a muted conversation', () => {
    const { part, row, text } = renderItem({ muted: true, unread: 2 });
    expect(part('muted').querySelector('svg')).not.toBeNull();
    expect(text()).toContain('library muted 2 2 unread messages');
    expect(row().classList).toContain('ohmyui-conversation-item--muted');
  });

  it('should be a link that opens with the router, and mark the open one', () => {
    const onClicked = vi.fn();
    const href = '/chats/anna?tab=files#last';
    const { navigate, row, update } = renderItem({
      href,
      active: true,
      onClicked,
    });
    expect(row().tagName).toBe('A');
    expect(row().getAttribute('href')).toBe(href);
    expect(row().getAttribute('aria-current')).toBe('page');
    expect(row().classList).toContain('ohmyui-conversation-item--active');
    expect(fireEvent.click(row())).toBe(false);
    expect(onClicked).toHaveBeenCalledOnce();
    expect(navigate).toHaveBeenCalledWith(href);
    update({ active: true });
    expect(row().tagName).toBe('BUTTON');
    expect(row().getAttribute('aria-current')).toBe('true');
  });

  it('should leave an address outside the application to the browser', () => {
    const { navigate, row } = renderItem({
      href: 'https://chat.example.org/anna',
      external: true,
    });
    // jsdom cannot leave the page: the link stops after the component.
    const stop = (event: Event) => event.preventDefault();
    document.addEventListener('click', stop, { once: true });
    fireEvent.click(row());
    expect(navigate).not.toHaveBeenCalled();
  });

  it('should set the classes and write the texts in Italian', () => {
    const { row, text } = renderItem(
      {
        variant: 'tertiary',
        size: 'lg',
        outgoing: true,
        unread: 4,
        presence: 'busy',
        muted: true,
      },
      'it',
    );
    expect(row().className).toBe(
      'ohmyui-conversation-item ohmyui-conversation-item--tertiary ohmyui-conversation-item--lg ohmyui-conversation-item--unread ohmyui-conversation-item--muted',
    );
    expect(text()).toBe(
      'Anna Bianchi occupato 13:00 Tu: See you at the library silenziata 4 4 messaggi non letti',
    );
  });

  it('should give the button or the link to ref', () => {
    const ref = createRef<HTMLButtonElement | HTMLAnchorElement>();
    const { row, update } = renderItem({ ref });
    expect(ref.current).toBe(row());
    update({ ref, href: '/chats/anna' });
    expect(ref.current).toBe(row());
    expect(row().tagName).toBe('A');
  });
});
