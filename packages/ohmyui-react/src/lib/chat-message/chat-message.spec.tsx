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
 * @file chat-message.spec.tsx
 * @description Unit tests of ChatMessage: the incoming and the outgoing
 * message, the name and the avatar in a group, the time in the browser and on a
 * server, the states of delivery and the failure, the edited and deleted
 * message, the quote, the attachments, the reactions, the actions and other
 * content, the classes, the texts in Italian and the ref.
 */

import { createRef } from 'react';
import { renderToString } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/react';
import { OhmyuiI18nProvider } from '../i18n/i18n.js';
import {
  OhmyuiChatMessage,
  type OhmyuiChatAttachmentEvent,
  type OhmyuiChatMessageProps,
} from './chat-message.js';

/** Renders a message and returns functions that read and change it. */
function renderMessage(
  props: OhmyuiChatMessageProps = {},
  locale: 'en' | 'it' = 'en',
) {
  const ui = (next: OhmyuiChatMessageProps) => (
    <OhmyuiI18nProvider locale={locale}>
      <OhmyuiChatMessage text="Hello" author="Luca Rossi" {...next} />
    </OhmyuiI18nProvider>
  );
  const { container, rerender } = render(ui(props));
  /** Element of the message with the end of its class. */
  const part = (name: string) =>
    container.querySelector<HTMLElement>(`.ohmyui-chat-message__${name}`);
  return {
    root: container.querySelector('.ohmyui-chat-message') as HTMLElement,
    part,
    parts: (name: string) =>
      Array.from(
        container.querySelectorAll<HTMLElement>(
          `.ohmyui-chat-message__${name}`,
        ),
      ),
    text: (name: string) =>
      part(name)?.textContent?.replace(/\s+/g, ' ').trim(),
    update: (next: OhmyuiChatMessageProps) => rerender(ui(next)),
  };
}

describe('ChatMessage', () => {
  afterEach(() => cleanup());

  it('should show an incoming message with its author and avatar', () => {
    const { root, part, text } = renderMessage({
      text: 'Hello\nsee you at 3',
      time: '2026-12-05T09:30:00Z',
      edited: true,
    });
    expect(root.classList).toContain('ohmyui-chat-message--incoming');
    expect(root.classList).toContain('ohmyui-chat-message--with-avatar');
    expect(text('author')).toBe('Luca Rossi');
    expect(part('author--hidden')).toBeNull();
    expect(part('words')?.textContent).toBe('Hello\nsee you at 3');
    expect(root.textContent).toMatch(
      /^Luca Rossi Hello\nsee you at 3 edited \d{1,2}:30/,
    );
    expect(part('avatar')?.getAttribute('aria-hidden')).toBe('true');
    expect(part('avatar')?.querySelector('ohmyui-avatar')).not.toBeNull();
  });

  it('should share the name and the avatar in a group', () => {
    const { part, text, update } = renderMessage({ groupPosition: 'first' });
    expect(part('author--hidden')).toBeNull();
    expect(part('avatar')?.childNodes.length).toBe(0);
    update({ groupPosition: 'middle' });
    expect(text('author--hidden')).toBe('Luca Rossi');
    expect(part('avatar')?.childNodes.length).toBe(0);
    update({ groupPosition: 'last' });
    expect(part('author--hidden')).not.toBeNull();
    expect(part('avatar')?.childNodes.length).toBe(1);
    update({ showAvatar: false });
    expect(part('avatar')).toBeNull();
  });

  it('should read "You" for an outgoing message, without an avatar', () => {
    const { root, part, text } = renderMessage({ direction: 'outgoing' });
    expect(root.classList).toContain('ohmyui-chat-message--outgoing');
    expect(text('author--hidden')).toBe('You');
    expect(part('avatar')).toBeNull();
  });

  it('should write the time with the instant and the full date', () => {
    const { part, update } = renderMessage({ time: '2026-12-05T09:30:00Z' });
    const time = part('time');
    expect(time?.getAttribute('datetime')).toBe('2026-12-05T09:30:00.000Z');
    expect(time?.textContent).toMatch(/^\d{1,2}:30\s?(AM|PM)?$/);
    expect(time?.title).toMatch(/^Saturday, December 5, 2026/);
    update({ time: null });
    expect(time?.childNodes.length).toBe(0);
    expect(time?.hasAttribute('title')).toBe(false);
  });

  it('should write only the instant of the time on a server', () => {
    const ui = <OhmyuiChatMessage text="Hello" time="2026-12-05T09:30:00Z" />;
    const container = document.createElement('div');
    container.innerHTML = renderToString(ui);
    const time = container.querySelector('time') as HTMLTimeElement;
    expect(time.outerHTML).toBe(
      '<time class="ohmyui-chat-message__time" datetime="2026-12-05T09:30:00.000Z"></time>',
    );
    render(ui, { container, hydrate: true });
    expect(time.textContent).toMatch(/^\d{1,2}:30/);
  });

  it('should say the state of delivery of outgoing messages', () => {
    const { part, text, update } = renderMessage({ status: 'read' });
    expect(part('status')?.childNodes.length).toBe(0);
    update({ direction: 'outgoing', status: 'read' });
    expect(text('status')).toBe('Read');
    expect(part('status-icon--read')?.getAttribute('aria-hidden')).toBe('true');
    update({ direction: 'outgoing', status: 'sending' });
    expect(text('status')).toBe('Sending');
    expect(part('status-icon--read')).toBeNull();
  });

  it('should show a failed message with a button to send it again', () => {
    const onRetried = vi.fn();
    const { part, text } = renderMessage({
      direction: 'outgoing',
      status: 'failed',
      onRetried,
    });
    expect(part('status')?.childNodes.length).toBe(0);
    expect(text('failure')).toBe('Not sent Retry');
    fireEvent.click(part('retry') as HTMLElement);
    expect(onRetried).toHaveBeenCalledOnce();
  });

  it('should mark an edited message and keep only a note when deleted', () => {
    const props: OhmyuiChatMessageProps = {
      edited: true,
      direction: 'outgoing',
      status: 'sent',
      reply: { author: 'Anna', text: 'Where?' },
      attachments: [{ name: 'notes.pdf', type: 'application/pdf' }],
    };
    const { part, text, update } = renderMessage(props);
    expect(text('edited')).toBe('edited');
    expect(part('file')).not.toBeNull();
    update({ ...props, deleted: true });
    expect(text('deleted')).toBe('This message was deleted');
    for (const name of ['words', 'file', 'reply', 'status-icon']) {
      expect(part(name)).toBeNull();
    }
    expect(part('edited')?.childNodes.length).toBe(0);
  });

  it('should quote the message it replies to', () => {
    const onReplyClicked = vi.fn();
    const reply = { author: 'Anna', text: 'Where is the lecture?' };
    const { part, text, update } = renderMessage({ reply });
    expect(part('reply')?.tagName).toBe('DIV');
    expect(text('reply')).toBe('In reply to Anna Where is the lecture?');
    update({ reply: { ...reply, id: 42 }, onReplyClicked });
    expect(part('reply')?.tagName).toBe('BUTTON');
    fireEvent.click(part('reply') as HTMLElement);
    expect(onReplyClicked).toHaveBeenCalledWith(42);
  });

  it('should show images as previews and other files with their size', () => {
    const { parts, text } = renderMessage({
      attachments: [
        { name: 'board.jpg', type: 'image/jpeg', url: '/board.jpg' },
        { name: 'slides.pdf', type: 'application/pdf', size: 2500000 },
        { name: 'map.png', thumbnail: '/map-small.png', alt: 'Campus map' },
        { name: 'notes.txt', type: 'text/plain', url: '/notes.txt' },
      ],
    });
    const [board, map] = parts('media');
    expect(parts('media').length).toBe(2);
    expect(board.tagName).toBe('A');
    expect(board.getAttribute('target')).toBe('_blank');
    expect(board.textContent?.trim()).toBe('(opens in a new tab)');
    expect(board.querySelector('img')?.alt).toBe('board.jpg');
    expect(map.tagName).toBe('BUTTON');
    expect(map.querySelector('img')?.getAttribute('src')).toBe(
      '/map-small.png',
    );
    expect(map.querySelector('img')?.alt).toBe('Campus map');
    expect(text('file')).toBe('slides.pdf 2.5 MB');
    expect(parts('file')[1].textContent?.replace(/\s+/g, ' ')).toBe(
      'notes.txt (opens in a new tab)',
    );
  });

  it('should tell the clicks on the attachments', () => {
    const onAttachmentClicked = vi.fn((click: OhmyuiChatAttachmentEvent) =>
      click.event.preventDefault(),
    );
    const { parts } = renderMessage({
      attachments: [
        { name: 'slides.pdf' },
        { name: 'board.jpg', type: 'image/jpeg', url: '/board.jpg' },
      ],
      onAttachmentClicked,
    });
    fireEvent.click(parts('file')[0]);
    // The application can keep the link from opening.
    expect(fireEvent.click(parts('media')[0])).toBe(false);
    expect(
      onAttachmentClicked.mock.calls.map(([{ index, attachment }]) => [
        index,
        attachment.name,
      ]),
    ).toEqual([
      [0, 'slides.pdf'],
      [1, 'board.jpg'],
    ]);
  });

  it('should place the actions, the reactions and other content', () => {
    const { part, update } = renderMessage({
      actions: <button type="button">Reply</button>,
      reactions: <span>👍 2</span>,
      children: <em>See the map</em>,
    });
    expect(part('actions')?.innerHTML).toBe(
      '<button type="button">Reply</button>',
    );
    expect(part('reactions')?.innerHTML).toBe('<span>👍 2</span>');
    expect(part('text')?.querySelector('em')).not.toBeNull();
    update({});
    expect(part('actions')?.childNodes.length).toBe(0);
    expect(part('reactions')?.childNodes.length).toBe(0);
  });

  it('should set the classes and write the texts in Italian', () => {
    const { root, text } = renderMessage(
      {
        direction: 'outgoing',
        groupPosition: 'last',
        variant: 'success',
        size: 'lg',
        highlighted: true,
        status: 'read',
        edited: true,
      },
      'it',
    );
    expect(root.className).toBe(
      'ohmyui-chat-message ohmyui-chat-message--outgoing ohmyui-chat-message--last ohmyui-chat-message--success ohmyui-chat-message--lg ohmyui-chat-message--highlighted',
    );
    expect(text('author')).toBe('Tu');
    expect(text('status')).toBe('Letto');
    expect(text('edited')).toBe('modificato');
  });

  it('should give the element of the message to ref', () => {
    const ref = createRef<HTMLDivElement>();
    const { root } = renderMessage({ ref });
    expect(ref.current).toBe(root);
  });
});
