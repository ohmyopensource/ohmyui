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
 * @file chat-thread.spec.ts
 * @description Unit tests of ChatThreadComponent and of its rows: the groups
 * and the separators, the log, the messages, the empty thread, the events
 * of the messages, the quote that goes to its message, the place kept at
 * the end, the button that goes to the end with its count, the older
 * messages asked near the start, the templates and the texts in Italian.
 * The size of the log is simulated.
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OhmyuiI18n } from '../i18n/i18n';
import { buildRows } from './chat-rows';
import { ChatThreadComponent } from './chat-thread';
import type { ChatThreadMessage } from './chat-thread';

const NOW = new Date(2026, 11, 5, 12, 0).getTime();
const MINUTE = 60 * 1000;

/** A message `minutes` before now. */
function message(
  id: number,
  minutes: number,
  extra: Partial<ChatThreadMessage> = {},
): ChatThreadMessage {
  return {
    id,
    time: NOW - minutes * MINUTE,
    text: `Message ${id}`,
    author: 'Anna',
    ...extra,
  };
}

@Component({
  standalone: true,
  imports: [ChatThreadComponent],
  template: `
    <ohmyui-chat-thread
      [messages]="messages()"
      [actionsTemplate]="custom() ? null : actions"
      [messageTemplate]="custom() ? row : null"
    />
    <ng-template #actions let-message let-position="position">
      <button type="button" class="action">Reply to {{ message.id }}</button>
    </ng-template>
    <ng-template #row let-message let-index="index">
      <p class="custom">{{ index }}: {{ message.text }}</p>
    </ng-template>
  `,
})
class HostComponent {
  readonly messages = signal<ChatThreadMessage[]>([
    message(1, 3),
    message(2, 2, { direction: 'outgoing' }),
  ]);
  readonly custom = signal(false);
}

describe('buildRows', () => {
  const within = 5 * MINUTE;

  it('should group the messages of an author close in time', () => {
    const rows = buildRows(
      [
        message(1, 30),
        message(2, 29),
        message(3, 28),
        message(4, 10),
        message(5, 9, { author: 'Luca' }),
        message(6, 8, { direction: 'outgoing' }),
        message(7, 7, { direction: 'outgoing' }),
      ],
      { unreadFrom: null, groupWithin: within },
    );
    const positions = rows
      .filter((row) => row.kind === 'message')
      .map((row) => (row.kind === 'message' ? row.position : ''));
    expect(positions).toEqual([
      'first',
      'middle',
      'last',
      'single',
      'single',
      'first',
      'last',
    ]);
    expect(rows[0]).toMatchObject({ kind: 'day', day: '2026-12-05' });
  });

  it('should separate the days and the first message not read', () => {
    const rows = buildRows(
      [message(1, 26 * 60), message(2, 25 * 60), message(3, 2), message(4, 1)],
      { unreadFrom: 4, groupWithin: within },
    );
    expect(rows.map((row) => row.kind)).toEqual([
      'day',
      'message',
      'message',
      'day',
      'message',
      'unread',
      'message',
    ]);
    const last = rows.at(-1);
    expect(last?.kind === 'message' && last.position).toBe('single');
  });
});

describe('ChatThreadComponent', () => {
  let fixture: ComponentFixture<ChatThreadComponent>;
  let thread: ChatThreadComponent;
  let log: HTMLElement;
  let top = 0;
  const view = 300;

  /** Height of the content: 100 pixels for each row. */
  function height(): number {
    return all('.ohmyui-chat-thread__row').length * 100;
  }

  function set(inputs: Record<string, unknown>): void {
    for (const [name, value] of Object.entries(inputs)) {
      fixture.componentRef.setInput(name, value);
    }
    fixture.detectChanges();
  }

  function all(selector: string): HTMLElement[] {
    return Array.from(fixture.nativeElement.querySelectorAll(selector));
  }

  function end(): HTMLButtonElement | null {
    return fixture.nativeElement.querySelector('.ohmyui-chat-thread__end');
  }

  function scroll(to: number): void {
    log.scrollTop = to;
    log.dispatchEvent(new Event('scroll'));
    fixture.detectChanges();
  }

  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(NOW);
    top = 0;
    fixture = TestBed.createComponent(ChatThreadComponent);
    thread = fixture.componentInstance;
    log = fixture.nativeElement.querySelector('.ohmyui-chat-thread__log');
    Object.defineProperty(log, 'scrollHeight', { get: () => height() });
    Object.defineProperty(log, 'clientHeight', { get: () => view });
    Object.defineProperty(log, 'scrollTop', {
      get: () => top,
      set: (value: number) => {
        top = Math.max(0, Math.min(value, height() - view));
      },
    });
    log.scrollTo = ((options: ScrollToOptions) => {
      log.scrollTop = options.top ?? 0;
      log.dispatchEvent(new Event('scroll'));
    }) as typeof log.scrollTo;
    set({
      messages: [
        message(1, 26 * 60),
        message(2, 5),
        message(3, 4),
        message(4, 1, { direction: 'outgoing', status: 'read' }),
      ],
    });
  });

  afterEach(() => {
    vi.useRealTimers();
    TestBed.inject(OhmyuiI18n).setLocale('en');
  });

  it('should be a named log that can take the focus', () => {
    expect(log.getAttribute('role')).toBe('log');
    expect(log.getAttribute('aria-label')).toBe('Messages');
    expect(log.getAttribute('tabindex')).toBe('0');
    expect(log.hasAttribute('aria-busy')).toBe(false);
    set({ loading: true, ariaLabel: 'Chat with Anna' });
    expect(log.getAttribute('aria-busy')).toBe('true');
    expect(log.getAttribute('aria-label')).toBe('Chat with Anna');
    expect(all('.ohmyui-chat-thread__loading ohmyui-spinner').length).toBe(1);
    expect(all('[role="status"]')[0].textContent?.trim()).toBe(
      'Loading earlier messages',
    );
  });

  it('should show the separators and the grouped messages', () => {
    expect(
      all('.ohmyui-chat-thread__separator').map((s) => s.textContent?.trim()),
    ).toEqual(['Yesterday', 'Today']);
    expect(
      all('time.ohmyui-chat-thread__separator-label')[1].getAttribute(
        'datetime',
      ),
    ).toBe('2026-12-05');
    const classes = all('.ohmyui-chat-message').map((m) =>
      ['single', 'first', 'middle', 'last'].find((p) =>
        m.classList.contains(`ohmyui-chat-message--${p}`),
      ),
    );
    expect(classes).toEqual(['single', 'first', 'last', 'single']);
    set({ unreadFrom: 3 });
    expect(
      all('.ohmyui-chat-thread__separator').map((s) => s.textContent?.trim()),
    ).toEqual(['Yesterday', 'Today', 'New messages']);
  });

  it('should write older days with their weekday or their date', () => {
    set({
      messages: [
        message(1, 9 * 24 * 60),
        message(2, 3 * 24 * 60),
        message(3, 400 * 24 * 60),
      ],
    });
    expect(
      all('.ohmyui-chat-thread__separator').map((s) => s.textContent?.trim()),
    ).toEqual(['November 26', 'Wednesday', 'October 31, 2025']);
  });

  it('should show an empty thread, hidden while loading', () => {
    set({ messages: [] });
    const empty = all('.ohmyui-chat-thread__empty')[0];
    expect(empty.textContent).toContain('No messages yet');
    set({ loading: true });
    expect(empty.classList).toContain('ohmyui-chat-thread__empty--hidden');
  });

  it('should emit the events of the messages with the message', () => {
    const events: unknown[] = [];
    thread.retried.subscribe((m) => events.push(['retried', m.id]));
    thread.reactionToggled.subscribe((r) =>
      events.push(['reaction', r.message.id, r.emoji, r.reacted]),
    );
    thread.attachmentClicked.subscribe((a) =>
      events.push(['attachment', a.message.id, a.index]),
    );
    set({
      messages: [
        message(1, 3, {
          reactions: [{ emoji: '👍', count: 1 }],
          attachments: [{ name: 'notes.pdf' }],
        }),
        message(2, 2, { direction: 'outgoing', status: 'failed' }),
      ],
    });
    all('.ohmyui-reactions__item')[0].click();
    all('.ohmyui-chat-message__file')[0].click();
    all('.ohmyui-chat-message__retry')[0].click();
    expect(events).toEqual([
      ['reaction', 1, '👍', true],
      ['attachment', 1, 0],
      ['retried', 2],
    ]);
  });

  it('should go to a quoted message and highlight it', () => {
    const replies: unknown[] = [];
    thread.replyClicked.subscribe((r) => replies.push([r.id, r.found]));
    set({
      messages: [
        message(1, 3),
        message(2, 2, { reply: { author: 'Anna', text: 'Hi', id: 1 } }),
        message(3, 1, { reply: { author: 'Anna', text: 'Old', id: 99 } }),
      ],
    });
    const quotes = all('button.ohmyui-chat-message__reply');
    quotes[0].click();
    fixture.detectChanges();
    expect(all('.ohmyui-chat-message--highlighted').length).toBe(1);
    expect(all('.ohmyui-chat-message')[0].classList).toContain(
      'ohmyui-chat-message--highlighted',
    );
    quotes[1].click();
    expect(replies).toEqual([
      [1, true],
      [99, false],
    ]);
    vi.advanceTimersByTime(2000);
    fixture.detectChanges();
    expect(all('.ohmyui-chat-message--highlighted').length).toBe(0);
  });

  it('should open at the end and stay there as messages arrive', () => {
    expect(top).toBe(300);
    expect(end()).toBeNull();
    set({ messages: [...thread.messages, message(5, 0)] });
    expect(top).toBe(400);
    expect(end()).toBeNull();
  });

  it('should count the messages arrived above the end', () => {
    const changes: boolean[] = [];
    thread.atEndChange.subscribe((value) => changes.push(value));
    scroll(100);
    expect(changes).toEqual([false]);
    expect(end()?.getAttribute('aria-label')).toBe('Go to the latest message');
    set({ messages: [...thread.messages, message(5, 0), message(6, 0)] });
    expect(top).toBe(100);
    expect(end()?.getAttribute('aria-label')).toBe(
      'Go to the latest messages, 2 new',
    );
    expect(end()?.textContent?.trim()).toBe('2');
    end()?.click();
    fixture.detectChanges();
    expect(top).toBe(500);
    expect(end()).toBeNull();
    expect(changes).toEqual([false, true]);
    expect(document.activeElement).toBe(log);
  });

  it('should go to the end after a message of the user', () => {
    scroll(100);
    set({
      messages: [...thread.messages, message(5, 0, { direction: 'outgoing' })],
    });
    expect(top).toBe(400);
  });

  it('should ask for older messages once near the start', () => {
    let asked = 0;
    thread.startReached.subscribe(() => asked++);
    scroll(150);
    scroll(100);
    expect(asked).toBe(1);
    scroll(300);
    scroll(50);
    expect(asked).toBe(2);
    set({ loading: true });
    scroll(300);
    scroll(20);
    expect(asked).toBe(2);
  });

  it('should show the templates of the actions and of the messages', () => {
    const host = TestBed.createComponent(HostComponent);
    host.detectChanges();
    const element: HTMLElement = host.nativeElement;
    expect(
      Array.from(element.querySelectorAll('.ohmyui-chat-message__actions')).map(
        (actions) => actions.textContent?.trim(),
      ),
    ).toEqual(['Reply to 1', 'Reply to 2']);
    host.componentInstance.custom.set(true);
    host.detectChanges();
    expect(element.querySelector('ohmyui-chat-message')).toBeNull();
    expect(
      Array.from(element.querySelectorAll('.custom')).map((p) =>
        p.textContent?.trim(),
      ),
    ).toEqual(['0: Message 1', '1: Message 2']);
  });

  it('should write its texts in Italian', () => {
    TestBed.inject(OhmyuiI18n).setLocale('it');
    set({ unreadFrom: 4 });
    expect(log.getAttribute('aria-label')).toBe('Messaggi');
    expect(
      all('.ohmyui-chat-thread__separator').map((s) => s.textContent?.trim()),
    ).toEqual(['Ieri', 'Oggi', 'Nuovi messaggi']);
    scroll(0);
    expect(end()?.getAttribute('aria-label')).toBe("Vai all'ultimo messaggio");
  });
});
