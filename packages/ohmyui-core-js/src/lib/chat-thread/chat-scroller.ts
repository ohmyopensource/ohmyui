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
 * @file chat-scroller.ts
 * @description ChatScroller: the scroll of a conversation. It opens at the new
 * messages or at the end, stays at the end as messages arrive, keeps its place
 * when messages are added above, counts the messages not seen yet, goes to a
 * message and highlights it, and says when the log is near the start. The
 * component libraries draw its view and follow it with `subscribe()`.
 */

import {
  chatRowKey,
  type ChatThreadKey,
  type ChatThreadMessage,
} from './chat-rows.js';

/** What a conversation shows. */
export interface ChatScrollerOptions {
  /** Messages from the oldest to the newest. */
  messages: readonly ChatThreadMessage[];
  /** Key of the first message not read yet, or null. */
  unreadFrom: ChatThreadKey | null;
  /** Whether older messages are loading: more are not asked. */
  loading: boolean;
}

/** Functions called as the log scrolls. */
export interface ChatScrollerEvents {
  /** Called when the log reaches the end or leaves it. */
  atEndChange?: (atEnd: boolean) => void;
  /** Called near the start, to load older messages. */
  startReached?: () => void;
}

/** What a conversation shows about its scroll. */
export interface ChatScrollerView {
  /** Whether the log is at the end. */
  atEnd: boolean;
  /** Messages arrived since the user left the end. */
  unseen: number;
  /** Key of the highlighted message, or null. */
  highlighted: ChatThreadKey | null;
}

/** Row of a message in view and its distance from the top of the log. */
interface ScrollAnchor {
  key: string;
  offset: number;
}

/** Distance from the end, in pixels, within which the log is at the end. */
const END_MARGIN = 48;

/** Distance from the start, in pixels, that asks for older messages. */
const START_MARGIN = 200;

/** Time during which a message reached from a quote is highlighted. */
const HIGHLIGHT_MS = 2000;

/** Events of a user who takes over the scroll to the end. */
const USER_EVENTS = ['wheel', 'touchstart', 'pointerdown', 'keydown'];

/** Number of messages of a list written by the others. */
function countIncoming(messages: readonly ChatThreadMessage[]): number {
  return messages.filter(({ direction }) => direction !== 'outgoing').length;
}

/** Key of a row, in its `data-key` attribute. */
function keyOf(row: Element | undefined): string {
  return row?.getAttribute('data-key') ?? '';
}

/**
 * Scroll of a conversation. `attach()` gives it the log, which scrolls, and its
 * content, whose children are the rows with their key in `data-key`;
 * `update()` tells it the messages once their rows are on the page. A change of
 * `view` calls the functions of `subscribe()`. While the log is hidden, it
 * waits.
 */
export class ChatScroller {
  private options: ChatScrollerOptions = {
    messages: [],
    unreadFrom: null,
    loading: false,
  };
  private events: ChatScrollerEvents = {};
  private state: ChatScrollerView = {
    atEnd: true,
    unseen: 0,
    highlighted: null,
  };
  private readonly listeners = new Set<() => void>();
  private log: HTMLElement | null = null;
  private content: HTMLElement | null = null;
  /** Whether the log was put at its first place. */
  private opened = false;
  /** Whether the log is on its way to the end, also with a smooth scroll. */
  private goingToEnd = false;
  /** Whether the next arrival near the start asks for older messages. */
  private startArmed = true;
  private anchor: ScrollAnchor | null = null;
  private highlightTimer: ReturnType<typeof setTimeout> | undefined;

  /** What the conversation shows. Every change makes a new object. */
  get view(): ChatScrollerView {
    return this.state;
  }

  /**
   * Calls a function after every change of the view.
   *
   * @param listener The function.
   * @returns A function that ends the calls.
   */
  readonly subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };

  /**
   * Sets the functions called as the log scrolls.
   *
   * @param events The functions.
   */
  listen(events: ChatScrollerEvents): void {
    this.events = events;
  }

  /**
   * Follows the log, and puts it at the new messages or at the end.
   *
   * @param log Element that scrolls.
   * @param content Element inside it whose children are the rows.
   * @returns A function that stops following it.
   */
  attach(log: HTMLElement, content: HTMLElement): () => void {
    const onScroll = () => this.follow();
    const onUser = () => {
      this.goingToEnd = false;
    };
    log.addEventListener('scroll', onScroll, { passive: true });
    for (const type of USER_EVENTS) {
      log.addEventListener(type, onUser, { passive: true });
    }
    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(() => this.settle());
      observer.observe(log);
      observer.observe(content);
    }
    this.log = log;
    this.content = content;
    this.settle();

    return () => {
      log.removeEventListener('scroll', onScroll);
      for (const type of USER_EVENTS) log.removeEventListener(type, onUser);
      observer?.disconnect();
      clearTimeout(this.highlightTimer);
      this.set({ highlighted: null });
      this.log = null;
      this.content = null;
    };
  }

  /**
   * Changes the messages and the options, once the rows are on the page: the
   * log goes to the end when it was there or the user sent a message, or else
   * the messages in view stay where they are.
   *
   * @param options The messages and the options.
   */
  update(options: ChatScrollerOptions): void {
    const { messages: previous, unreadFrom } = this.options;
    const { messages } = options;
    this.options = options;
    if (messages !== previous) {
      this.receive(previous, messages);
    } else if (options.unreadFrom === unreadFrom) {
      // The rows are the same: only `loading` can change, which shows above
      // them and moves them.
      this.follow();
      return;
    }
    this.settle();
  }

  /**
   * Scrolls to the end.
   *
   * @param behavior `smooth` to animate the scroll.
   */
  scrollToEnd(behavior: ScrollBehavior = 'auto'): void {
    this.goingToEnd = true;
    this.set({ unseen: 0 });
    if (this.log) this.scrollTo(this.log.scrollHeight, behavior);
  }

  /**
   * Scrolls to a message, in the middle of the log, and highlights it.
   *
   * @param id Key of the message.
   * @param behavior `smooth` to animate the scroll.
   * @returns Whether the message is in the thread.
   */
  scrollToMessage(
    id: ChatThreadKey,
    behavior: ScrollBehavior = 'smooth',
  ): boolean {
    const { log } = this;
    const row = this.rows().find((other) => keyOf(other) === chatRowKey(id));
    if (!log || !row) return false;
    const { height } = row.getBoundingClientRect();
    // A message higher than the log shows its start.
    const margin = Math.max((log.clientHeight - height) / 2, 0);
    this.goingToEnd = false;
    this.scrollTo(log.scrollTop + this.offsetOf(row) - margin, behavior);
    this.highlight(id);
    return true;
  }

  /** Changes the view and tells the functions of `subscribe()`. */
  private set(change: Partial<ChatScrollerView>): void {
    const next = { ...this.state, ...change };
    const { atEnd, unseen, highlighted } = this.state;
    const same =
      next.atEnd === atEnd &&
      next.unseen === unseen &&
      next.highlighted === highlighted;
    if (same) return;
    this.state = next;
    for (const listener of this.listeners) listener();
  }

  /** Rows on the page, from the first to the last. */
  private rows(): Element[] {
    return Array.from(this.content?.children ?? []);
  }

  /** Distance of a row from the top of the log. */
  private offsetOf(row: Element): number {
    const top = this.log?.getBoundingClientRect().top ?? 0;
    return row.getBoundingClientRect().top - top;
  }

  /** Scrolls the log, without the animation when the user asks for less. */
  private scrollTo(top: number, behavior: ScrollBehavior): void {
    const { log } = this;
    if (!log) return;
    const query = '(prefers-reduced-motion: reduce)';
    const view = log.ownerDocument.defaultView;
    const still = view?.matchMedia?.(query).matches ?? false;
    if (behavior === 'smooth' && !still && 'scrollTo' in log) {
      log.scrollTo({ top, behavior });
      return;
    }
    log.scrollTop = top;
    this.follow();
  }

  /** Decides what to do with new messages, before the log is put in place. */
  private receive(
    previous: readonly ChatThreadMessage[],
    next: readonly ChatThreadMessage[],
  ): void {
    const ids = new Set(next.map(({ id }) => id));
    // The first messages, or the ones of another conversation.
    if (!previous.some(({ id }) => ids.has(id))) {
      this.opened = false;
      return;
    }
    if (next[0].id !== previous[0].id) this.startArmed = true;
    const lastId = previous[previous.length - 1].id;
    const last = next.findIndex(({ id }) => id === lastId);
    const added = last === -1 ? [] : next.slice(last + 1);
    const incoming = countIncoming(added);
    if (incoming < added.length) this.goingToEnd = true;
    if (this.state.atEnd || this.goingToEnd) this.set({ unseen: 0 });
    else this.set({ unseen: this.state.unseen + incoming });
  }

  /** Puts the log back in its place after its content or its size changed. */
  private settle(): void {
    const { log } = this;
    if (!log?.clientHeight) return;
    if (!this.opened) {
      this.open(log);
    } else if (this.state.atEnd || this.goingToEnd) {
      log.scrollTop = log.scrollHeight;
    } else if (this.anchor) {
      const { key, offset } = this.anchor;
      const row = this.rows().find((other) => keyOf(other) === key);
      const moved = row ? this.offsetOf(row) - offset : 0;
      // Setting the position stops a scroll of the user: only when it changes.
      if (Math.abs(moved) >= 1) log.scrollTop += moved;
    }
    this.follow();
  }

  /** Puts the separator of the new messages at the top, or goes to the end. */
  private open(log: HTMLElement): void {
    const { messages, unreadFrom } = this.options;
    this.opened = true;
    this.goingToEnd = false;
    this.startArmed = true;
    const separator = this.rows().find((row) => keyOf(row) === 'unread');
    if (!separator) {
      this.set({ unseen: 0 });
      log.scrollTop = log.scrollHeight;
      return;
    }
    const start = messages.findIndex(({ id }) => id === unreadFrom);
    this.set({ unseen: countIncoming(messages.slice(Math.max(start, 0))) });
    log.scrollTop += this.offsetOf(separator) - END_MARGIN / 2;
  }

  /** Reads the place of the log: the end, the messages seen and the start. */
  private follow(): void {
    const { log } = this;
    if (!log?.clientHeight || !this.opened) return;
    const left = log.scrollHeight - log.scrollTop - log.clientHeight;
    const atEnd = left <= END_MARGIN;
    const changed = atEnd !== this.state.atEnd;
    if (atEnd) this.goingToEnd = false;
    this.anchor = atEnd ? null : this.findAnchor();
    this.set({ atEnd, unseen: atEnd ? 0 : this.state.unseen });
    if (changed) this.events.atEndChange?.(atEnd);
    if (log.scrollTop > START_MARGIN) {
      this.startArmed = true;
      return;
    }
    const { loading, messages } = this.options;
    if (this.startArmed && !loading && messages.length > 0) {
      this.startArmed = false;
      this.events.startReached?.();
    }
  }

  /**
   * First message in view. The separators do not count: the one of a day goes
   * above the older messages of the same day.
   */
  private findAnchor(): ScrollAnchor | null {
    const rows = this.rows().filter((row) => keyOf(row).startsWith('message-'));
    let first = 0;
    let end = rows.length;
    while (first < end) {
      const middle = Math.floor((first + end) / 2);
      const row = rows[middle];
      const bottom = this.offsetOf(row) + row.getBoundingClientRect().height;
      if (bottom > 0) end = middle;
      else first = middle + 1;
    }
    const row = rows[first];
    return row ? { key: keyOf(row), offset: this.offsetOf(row) } : null;
  }

  /** Highlights a message for a moment. */
  private highlight(id: ChatThreadKey): void {
    clearTimeout(this.highlightTimer);
    this.set({ highlighted: id });
    this.highlightTimer = setTimeout(
      () => this.set({ highlighted: null }),
      HIGHLIGHT_MS,
    );
  }
}
