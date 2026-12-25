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
 * @file chat-scroller.spec.ts
 * @description Unit tests of ChatScroller: where the log opens, the end that
 * stays in view, the place kept when messages come above, the messages not seen
 * yet, the older messages asked near the start, the scroll to a message,
 * another conversation, a smooth scroll to the end and a hidden log. The sizes
 * are simulated, as jsdom has no layout: every row is 100 pixels high.
 */

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  chatRows,
  type ChatThreadKey,
  type ChatThreadMessage,
} from './chat-rows.js';
import { ChatScroller, type ChatScrollerEvents } from './chat-scroller.js';

const NOW = new Date(2026, 11, 5, 12, 0).getTime();

/** Messages of the same day with the keys of a range. */
function messages(
  from: number,
  to: number,
  extra: Partial<ChatThreadMessage> = {},
): ChatThreadMessage[] {
  return Array.from({ length: to - from + 1 }, (_, i) => ({
    id: from + i,
    time: NOW + (from + i) * 1000,
    ...extra,
  }));
}

/** Function that calls the last ResizeObserver, as a new size does. */
let resize: () => void = () => undefined;

/** A log of 300 pixels that shows messages and follows them. */
function openLog(
  first: ChatThreadMessage[],
  unreadFrom: ChatThreadKey | null = null,
  events: ChatScrollerEvents = {},
) {
  const log = document.createElement('div');
  const content = document.createElement('div');
  log.append(content);
  let view = 300;
  let top = 0;
  const scrollTo = vi.fn();
  const box = (y: number, height: number) => ({ top: y, height }) as DOMRect;
  Object.defineProperties(log, {
    clientHeight: { get: () => view },
    scrollHeight: { get: () => (view ? content.children.length * 100 : 0) },
    scrollTop: {
      get: () => (view ? top : 0),
      set: (value: number) => {
        const max = Math.max(content.children.length * 100 - view, 0);
        top = Math.min(Math.max(value, 0), max);
      },
    },
    scrollTo: { value: scrollTo },
    getBoundingClientRect: { value: () => box(0, view) },
  });
  /** Draws the rows, as the component does before it calls `update()`. */
  const draw = (list: ChatThreadMessage[], unread: ChatThreadKey | null) => {
    const rows = chatRows(list, { unreadFrom: unread, groupWithin: 5 });
    content.replaceChildren(
      ...rows.map(({ key }, index) => {
        const row = document.createElement('div');
        row.setAttribute('data-key', key);
        row.getBoundingClientRect = () => box(index * 100 - top, 100);
        return row;
      }),
    );
  };

  const scroller = new ChatScroller();
  scroller.listen(events);
  const update = (
    list: ChatThreadMessage[],
    { loading = false, unread = unreadFrom } = {},
  ) => {
    draw(list, unread);
    scroller.update({ messages: list, unreadFrom: unread, loading });
  };
  update(first);
  const detach = scroller.attach(log, content);
  return {
    log,
    scroller,
    update,
    detach,
    scrollTo,
    /** Scrolls as the user does. */
    scroll: (value: number) => {
      log.dispatchEvent(new Event('wheel'));
      log.scrollTop = value;
      log.dispatchEvent(new Event('scroll'));
    },
    /** Shows or hides the log. */
    show: (shown: boolean) => {
      view = shown ? 300 : 0;
      resize();
    },
  };
}

describe('ChatScroller', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.stubGlobal(
      'ResizeObserver',
      class {
        observe = vi.fn();
        disconnect = vi.fn();
        constructor(callback: () => void) {
          resize = callback;
        }
      },
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it('should open at the end and stay there as messages arrive', () => {
    const { log, scroller, update } = openLog(messages(1, 9));
    expect(log.scrollTop).toBe(700);
    update(messages(1, 11));
    expect(log.scrollTop).toBe(900);
    expect(scroller.view).toEqual({
      atEnd: true,
      unseen: 0,
      highlighted: null,
    });
  });

  it('should count the messages that arrive above the end', () => {
    const atEndChange = vi.fn();
    const { log, scroller, scroll, update } = openLog(messages(1, 9), null, {
      atEndChange,
    });
    const listener = vi.fn();
    scroller.subscribe(listener);
    scroll(400);
    expect(atEndChange.mock.calls).toEqual([[false]]);
    update([...messages(1, 9), ...messages(10, 11)]);
    expect(log.scrollTop).toBe(400);
    expect(scroller.view.unseen).toBe(2);
    expect(listener).toHaveBeenCalledTimes(2);
    scroll(900);
    expect(scroller.view).toMatchObject({ atEnd: true, unseen: 0 });
    expect(atEndChange.mock.calls).toEqual([[false], [true]]);
  });

  it('should go to the end after a message of the user', () => {
    const { log, scroll, update } = openLog(messages(1, 9));
    scroll(400);
    const sent = messages(10, 10, { direction: 'outgoing' });
    update([...messages(1, 9), ...sent]);
    expect(log.scrollTop).toBe(800);
  });

  it('should keep its place when messages of the same day come above', () => {
    const { log, scroll, update } = openLog(messages(10, 19));
    // The separator of the day is at the top, and stays above the new ones.
    scroll(0);
    update(messages(5, 19));
    expect(log.scrollTop).toBe(500);
    scroll(420);
    update(messages(3, 19));
    expect(log.scrollTop).toBe(620);
  });

  it('should open at the first message not read', () => {
    const { log, scroller, scroll } = openLog(messages(1, 9), 4);
    // The separator is the fifth row.
    expect(log.scrollTop).toBe(376);
    expect(scroller.view).toMatchObject({ atEnd: false, unseen: 6 });
    scroll(800);
    expect(scroller.view.unseen).toBe(0);
  });

  it('should ask for older messages once near the start', () => {
    const startReached = vi.fn();
    const { scroll, update } = openLog(messages(10, 19), null, {
      startReached,
    });
    scroll(150);
    scroll(100);
    expect(startReached).toHaveBeenCalledTimes(1);
    // A message at the end does not ask again.
    update(messages(10, 20));
    expect(startReached).toHaveBeenCalledTimes(1);
    // The older ones do, once they have loaded.
    const older = messages(9, 20);
    update(older, { loading: true });
    expect(startReached).toHaveBeenCalledTimes(1);
    update(older);
    expect(startReached).toHaveBeenCalledTimes(2);
    // A load that brings nothing does not, until the user comes back.
    update(older, { loading: true });
    update(older);
    expect(startReached).toHaveBeenCalledTimes(2);
    scroll(400);
    scroll(0);
    expect(startReached).toHaveBeenCalledTimes(3);
  });

  it('should scroll to a message and highlight it for a moment', () => {
    const { log, scroller, scrollTo } = openLog(messages(1, 9));
    expect(scroller.scrollToMessage(5)).toBe(true);
    expect(scrollTo).toHaveBeenCalledWith({ top: 400, behavior: 'smooth' });
    expect(scroller.view.highlighted).toBe(5);
    vi.advanceTimersByTime(2000);
    expect(scroller.view.highlighted).toBeNull();
    scroller.scrollToMessage(5, 'auto');
    expect(log.scrollTop).toBe(400);
    expect(scroller.scrollToMessage(99)).toBe(false);
  });

  it('should open another conversation at its end', () => {
    const { log, scroller, scroll, update } = openLog(messages(1, 9));
    scroll(100);
    update(messages(100, 119));
    expect(log.scrollTop).toBe(1800);
    expect(scroller.view).toMatchObject({ atEnd: true, unseen: 0 });
  });

  it('should reach the end also when messages arrive on the way', () => {
    const { log, scroller, scroll, scrollTo, update } = openLog(
      messages(1, 19),
    );
    scroll(100);
    scroller.scrollToEnd('smooth');
    expect(scrollTo).toHaveBeenCalledWith({ top: 2000, behavior: 'smooth' });
    update(messages(1, 20));
    expect(log.scrollTop).toBe(1800);
    // A user who scrolls stops it.
    scroll(100);
    scroller.scrollToEnd('smooth');
    log.dispatchEvent(new Event('wheel'));
    update(messages(1, 21));
    expect(log.scrollTop).toBe(100);
    expect(scroller.view.unseen).toBe(1);
  });

  it('should wait while the log is hidden', () => {
    const { log, scroller, show, scroll, update } = openLog(messages(1, 9));
    scroll(400);
    show(false);
    expect(scroller.view.atEnd).toBe(false);
    update(messages(1, 10));
    expect(scroller.view).toMatchObject({ atEnd: false, unseen: 1 });
    show(true);
    expect(log.scrollTop).toBe(400);
  });

  it('should stop following the log', () => {
    const { log, scroller, scroll, detach } = openLog(messages(1, 9));
    detach();
    scroll(100);
    expect(log.scrollTop).toBe(100);
    expect(scroller.view.atEnd).toBe(true);
  });
});
