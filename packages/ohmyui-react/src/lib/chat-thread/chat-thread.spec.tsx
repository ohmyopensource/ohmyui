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
 * @file chat-thread.spec.tsx
 * @description Unit tests of ChatThread: the log, the separators and the
 * messages, the empty thread, the callbacks of the messages, the quote that
 * goes to its message, the place kept at the end, the button that goes to the
 * end with its count, the older messages asked near the start, the content made
 * by the application, the server, the texts in Italian and the refs. The size
 * of the log is simulated.
 */

import { StrictMode, createRef } from 'react';
import { renderToString } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render } from '@testing-library/react';
import { OhmyuiI18nProvider } from '../i18n/i18n.js';
import {
  OhmyuiChatThread,
  type OhmyuiChatThreadHandle,
  type OhmyuiChatThreadMessage,
  type OhmyuiChatThreadProps,
} from './chat-thread.js';

const NOW = new Date(2026, 11, 5, 12, 0).getTime();
const MINUTE = 60 * 1000;
const DAY = 24 * 60;
/** Height of the log, in pixels. */
const VIEW = 300;

/** A message `minutes` before now. */
function message(
  id: number,
  minutes: number,
  extra: Partial<OhmyuiChatThreadMessage> = {},
): OhmyuiChatThreadMessage {
  return {
    id,
    time: NOW - minutes * MINUTE,
    text: `Message ${id}`,
    author: 'Anna',
    ...extra,
  };
}

const messages = [
  message(1, 26 * 60),
  message(2, 5),
  message(3, 4),
  message(4, 1, { direction: 'outgoing', status: 'read' }),
];

/** Whether an element is the log. */
const isLog = (element: Element) =>
  element.classList.contains('ohmyui-chat-thread__log');

/** Height of the rows: 100 pixels each. */
const heightOf = (log: Element) =>
  log.querySelectorAll('.ohmyui-chat-thread__row').length * 100;

/** Renders a thread and returns functions that read and change it. */
function renderThread(
  props: OhmyuiChatThreadProps = {},
  locale: 'en' | 'it' = 'en',
) {
  const ui = (next: OhmyuiChatThreadProps) => (
    <OhmyuiI18nProvider locale={locale}>
      <OhmyuiChatThread messages={messages} {...next} />
    </OhmyuiI18nProvider>
  );
  const { container, rerender } = render(ui(props));
  const all = (selector: string) =>
    Array.from(container.querySelectorAll<HTMLElement>(selector));
  const log = container.querySelector('[role="log"]') as HTMLElement;
  return {
    all,
    log,
    end: () => container.querySelector('.ohmyui-chat-thread__end'),
    separators: () =>
      all('.ohmyui-chat-thread__separator').map((row) => row.textContent),
    /** Scrolls as the user does. */
    scroll: (top: number) => {
      fireEvent.wheel(log);
      log.scrollTop = top;
      fireEvent.scroll(log);
    },
    update: (next: OhmyuiChatThreadProps) => rerender(ui(next)),
  };
}

describe('ChatThread', () => {
  const tops = new WeakMap<Element, number>();

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'Date'] });
    vi.setSystemTime(NOW);
    vi.spyOn(Element.prototype, 'clientHeight', 'get').mockImplementation(
      function (this: Element) {
        return isLog(this) ? VIEW : 0;
      },
    );
    vi.spyOn(Element.prototype, 'scrollHeight', 'get').mockImplementation(
      function (this: Element) {
        return isLog(this) ? heightOf(this) : 0;
      },
    );
    vi.spyOn(Element.prototype, 'scrollTop', 'get').mockImplementation(
      function (this: Element) {
        return tops.get(this) ?? 0;
      },
    );
    vi.spyOn(Element.prototype, 'scrollTop', 'set').mockImplementation(
      function (this: Element, value: number) {
        const max = Math.max(heightOf(this) - VIEW, 0);
        tops.set(this, Math.min(Math.max(value, 0), max));
      },
    );
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it('should be a named log that can take the focus', () => {
    const { log, all, update } = renderThread();
    expect(log.getAttribute('aria-label')).toBe('Messages');
    expect(log.tabIndex).toBe(0);
    expect(log.hasAttribute('aria-busy')).toBe(false);
    update({ loading: true, ariaLabel: 'Chat with Anna' });
    expect(log.getAttribute('aria-busy')).toBe('true');
    expect(log.getAttribute('aria-label')).toBe('Chat with Anna');
    expect(all('.ohmyui-chat-thread__loading ohmyui-spinner').length).toBe(1);
    expect(all('.ohmyui-chat-thread__status')[0].textContent).toBe(
      'Loading earlier messages',
    );
  });

  it('should show the separators and the grouped messages', () => {
    const { all, separators, update } = renderThread();
    expect(separators()).toEqual(['Yesterday', 'Today']);
    expect(
      all('time.ohmyui-chat-thread__separator-label')[1].getAttribute(
        'datetime',
      ),
    ).toBe('2026-12-05');
    const positions = ['single', 'first', 'middle', 'last'];
    expect(
      all('.ohmyui-chat-message').map(({ classList }) =>
        positions.find((name) =>
          classList.contains(`ohmyui-chat-message--${name}`),
        ),
      ),
    ).toEqual(['single', 'first', 'last', 'single']);
    update({ unreadFrom: 3 });
    expect(separators()).toEqual(['Yesterday', 'Today', 'New messages']);
    update({ messages: [message(1, 9 * DAY), message(2, 3 * DAY)] });
    expect(separators()).toEqual(['November 26', 'Wednesday']);
  });

  it('should show an empty thread, hidden while loading', () => {
    const { all, update } = renderThread({ messages: [] });
    const [empty] = all('.ohmyui-chat-thread__empty');
    expect(empty.textContent).toContain('No messages yet');
    update({ messages: [], loading: true });
    expect(empty.classList).toContain('ohmyui-chat-thread__empty--hidden');
  });

  it('should tell what the user does on the messages', () => {
    const onReactionToggled = vi.fn();
    const onAttachmentClicked = vi.fn();
    const onRetried = vi.fn();
    const first = message(1, 3, {
      reactions: [{ emoji: '👍', count: 1 }],
      attachments: [{ name: 'notes.pdf' }],
    });
    const second = message(2, 2, { direction: 'outgoing', status: 'failed' });
    const { all } = renderThread({
      messages: [first, second],
      onReactionToggled,
      onAttachmentClicked,
      onRetried,
    });
    fireEvent.click(all('.ohmyui-reactions__item')[0]);
    expect(onReactionToggled).toHaveBeenCalledWith({
      message: first,
      emoji: '👍',
      reacted: true,
    });
    fireEvent.click(all('.ohmyui-chat-message__file')[0]);
    expect(onAttachmentClicked.mock.calls[0][0]).toMatchObject({
      message: first,
      index: 0,
    });
    fireEvent.click(all('.ohmyui-chat-message__retry')[0]);
    expect(onRetried).toHaveBeenCalledWith(second);
  });

  it('should go to a quoted message and highlight it', () => {
    const onReplyClicked = vi.fn();
    const { all } = renderThread({
      messages: [
        message(1, 3),
        message(2, 2, { reply: { author: 'Anna', text: 'Hi', id: 1 } }),
        message(3, 1, { reply: { author: 'Anna', text: 'Old', id: 99 } }),
      ],
      onReplyClicked,
    });
    const highlighted = () =>
      all('.ohmyui-chat-message').map(({ classList }) =>
        classList.contains('ohmyui-chat-message--highlighted'),
      );
    const quotes = all('button.ohmyui-chat-message__reply');
    fireEvent.click(quotes[0]);
    expect(highlighted()).toEqual([true, false, false]);
    fireEvent.click(quotes[1]);
    expect(
      onReplyClicked.mock.calls.map(([reply]) => [
        reply.message.id,
        reply.id,
        reply.found,
      ]),
    ).toEqual([
      [2, 1, true],
      [3, 99, false],
    ]);
    act(() => vi.advanceTimersByTime(2000));
    expect(highlighted()).toEqual([false, false, false]);
  });

  it('should open at the end and stay there as messages arrive', () => {
    const { log, end, update } = renderThread();
    expect(log.scrollTop).toBe(300);
    expect(end()).toBeNull();
    update({ messages: [...messages, message(5, 0)] });
    expect(log.scrollTop).toBe(400);
    expect(end()).toBeNull();
  });

  it('should open at the first message not read', () => {
    // The place of each row: 100 pixels after the one before it.
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(
      function (this: Element) {
        const rows = Array.from(this.parentElement?.children ?? []);
        const top = this.matches('.ohmyui-chat-thread__row')
          ? rows.indexOf(this) * 100 -
            (this.closest('[role="log"]')?.scrollTop ?? 0)
          : 0;
        return { top, height: 100 } as DOMRect;
      },
    );
    const { log, end } = renderThread({
      messages: Array.from({ length: 9 }, (_, i) => message(i, 60 - i)),
      unreadFrom: 4,
    });
    // The separator is the sixth row.
    expect(log.scrollTop).toBe(476);
    expect(end()?.textContent).toBe('5');
  });

  it('should count the messages that arrive above the end', () => {
    const onAtEndChange = vi.fn();
    const { log, end, scroll, update } = renderThread({ onAtEndChange });
    scroll(100);
    expect(onAtEndChange.mock.calls).toEqual([[false]]);
    expect(end()?.getAttribute('aria-label')).toBe('Go to the latest message');
    update({
      messages: [...messages, message(5, 0), message(6, 0)],
      onAtEndChange,
    });
    expect(log.scrollTop).toBe(100);
    expect(end()?.getAttribute('aria-label')).toBe(
      'Go to the latest messages, 2 new',
    );
    expect(end()?.textContent).toBe('2');
    fireEvent.click(end() as Element);
    expect(log.scrollTop).toBe(500);
    expect(end()).toBeNull();
    expect(onAtEndChange.mock.calls).toEqual([[false], [true]]);
    expect(document.activeElement).toBe(log);
  });

  it('should ask for older messages once near the start', () => {
    const onStartReached = vi.fn();
    const { scroll, update } = renderThread({ onStartReached });
    expect(onStartReached).not.toHaveBeenCalled();
    scroll(150);
    scroll(100);
    expect(onStartReached).toHaveBeenCalledTimes(1);
    update({ onStartReached, loading: true });
    scroll(300);
    scroll(20);
    expect(onStartReached).toHaveBeenCalledTimes(1);
  });

  it('should draw the content made by the application', () => {
    const { all, update } = renderThread({
      messages: [message(1, 3), message(2, 2, { direction: 'outgoing' })],
      renderActions: ({ id }, { position }) => (
        <button type="button">{`Reply to ${id}, ${position}`}</button>
      ),
      typing: <span className="writer">Giulia is typing</span>,
    });
    expect(
      all('.ohmyui-chat-message__actions').map((part) => part.textContent),
    ).toEqual(['Reply to 1, single', 'Reply to 2, single']);
    expect(all('.ohmyui-chat-thread__typing .writer').length).toBe(1);
    update({
      messages: [message(1, 3), message(2, 2)],
      renderMessage: ({ text }, { index }) => (
        <p className="custom">{`${index}: ${text}`}</p>
      ),
    });
    expect(all('.ohmyui-chat-message').length).toBe(0);
    expect(all('.custom').map((part) => part.textContent)).toEqual([
      '0: Message 1',
      '1: Message 2',
    ]);
  });

  it('should leave the days to the browser on a server', () => {
    const ui = <OhmyuiChatThread messages={messages} />;
    const container = document.createElement('div');
    container.innerHTML = renderToString(ui);
    expect(
      container.querySelector('.ohmyui-chat-thread__separator'),
    ).toBeNull();
    render(ui, { container, hydrate: true });
    expect(
      container.querySelectorAll('.ohmyui-chat-thread__separator').length,
    ).toBe(2);
  });

  it('should write its texts in Italian', () => {
    const { log, end, scroll, separators } = renderThread(
      { unreadFrom: 4 },
      'it',
    );
    expect(log.getAttribute('aria-label')).toBe('Messaggi');
    expect(separators()).toEqual(['Ieri', 'Oggi', 'Nuovi messaggi']);
    scroll(700);
    scroll(0);
    expect(end()?.getAttribute('aria-label')).toBe("Vai all'ultimo messaggio");
  });

  it('should give the log to ref and its functions to handleRef', () => {
    const ref = createRef<HTMLDivElement>();
    const handleRef = createRef<OhmyuiChatThreadHandle>();
    render(
      <StrictMode>
        <OhmyuiChatThread messages={messages} ref={ref} handleRef={handleRef} />
      </StrictMode>,
    );
    const log = ref.current as HTMLDivElement;
    expect(isLog(log)).toBe(true);
    expect(log.scrollTop).toBe(300);
    fireEvent.wheel(log);
    log.scrollTop = 0;
    fireEvent.scroll(log);
    act(() => handleRef.current?.scrollToEnd());
    expect(log.scrollTop).toBe(300);
    let found: boolean | undefined;
    act(() => {
      found = handleRef.current?.scrollToMessage(99);
    });
    expect(found).toBe(false);
  });
});
