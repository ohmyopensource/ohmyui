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
 * @file chat-message.spec.ts
 * @description Unit tests of ChatMessageComponent: the incoming and the
 * outgoing message, the name and the avatar in a group, the time, the
 * states of delivery and the failure, the edited and deleted message, the
 * quote, the attachments, the projected reactions and actions, the classes
 * and the texts in Italian.
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OhmyuiI18n } from '../i18n/i18n';
import { ReactionsComponent } from '../reactions/reactions';
import { ChatMessageComponent } from './chat-message';
import type { ChatAttachmentEvent } from './chat-message';

@Component({
  standalone: true,
  imports: [ChatMessageComponent, ReactionsComponent],
  template: `
    <ohmyui-chat-message text="Hello">
      <button ohmyuiChatMessageActions type="button">Reply</button>
      <ohmyui-reactions [reactions]="[{ emoji: '👍', count: 2 }]" />
    </ohmyui-chat-message>
  `,
})
class HostComponent {}

describe('ChatMessageComponent', () => {
  let fixture: ComponentFixture<ChatMessageComponent>;

  function query<T extends Element = HTMLElement>(selector: string): T {
    return fixture.nativeElement.querySelector(selector);
  }

  function text(selector: string): string {
    return query(selector)?.textContent?.replace(/\s+/g, ' ').trim() ?? '';
  }

  function set(inputs: Record<string, unknown>): void {
    for (const [name, value] of Object.entries(inputs)) {
      fixture.componentRef.setInput(name, value);
    }
    fixture.detectChanges();
  }

  beforeEach(() => {
    fixture = TestBed.createComponent(ChatMessageComponent);
    set({ text: 'Hello\nsee you at 3', author: 'Luca Rossi' });
  });

  afterEach(() => {
    TestBed.inject(OhmyuiI18n).setLocale('en');
  });

  it('should show an incoming message with its author and avatar', () => {
    const root = query('.ohmyui-chat-message');
    expect(root.classList).toContain('ohmyui-chat-message--incoming');
    expect(root.classList).toContain('ohmyui-chat-message--with-avatar');
    expect(text('.ohmyui-chat-message__author')).toBe('Luca Rossi');
    expect(
      query('.ohmyui-chat-message__author').classList.contains(
        'ohmyui-chat-message__author--hidden',
      ),
    ).toBe(false);
    expect(query('.ohmyui-chat-message__words').textContent).toBe(
      'Hello\nsee you at 3',
    );
    set({ time: '2026-12-05T09:30:00Z', edited: true });
    expect(text('.ohmyui-chat-message')).toMatch(
      /^Luca Rossi Hello see you at 3 edited \d{1,2}:30/,
    );
    set({ time: null, edited: false });
    const avatar = query('.ohmyui-chat-message__avatar');
    expect(avatar.getAttribute('aria-hidden')).toBe('true');
    expect(avatar.querySelector('ohmyui-avatar')).not.toBeNull();
  });

  it('should share the name and the avatar in a group', () => {
    const avatar = () => query('.ohmyui-chat-message__avatar ohmyui-avatar');
    const hidden = () =>
      query('.ohmyui-chat-message__author').classList.contains(
        'ohmyui-chat-message__author--hidden',
      );
    set({ groupPosition: 'first' });
    expect(hidden()).toBe(false);
    expect(avatar()).toBeNull();
    set({ groupPosition: 'middle' });
    expect(hidden()).toBe(true);
    expect(text('.ohmyui-chat-message__author')).toBe('Luca Rossi');
    expect(avatar()).toBeNull();
    set({ groupPosition: 'last' });
    expect(hidden()).toBe(true);
    expect(avatar()).not.toBeNull();
    set({ showAvatar: false });
    expect(query('.ohmyui-chat-message__avatar')).toBeNull();
  });

  it('should read "You" for an outgoing message, without an avatar', () => {
    set({ direction: 'outgoing' });
    expect(query('.ohmyui-chat-message').classList).toContain(
      'ohmyui-chat-message--outgoing',
    );
    expect(text('.ohmyui-chat-message__author')).toBe('You');
    expect(
      query('.ohmyui-chat-message__author').classList.contains(
        'ohmyui-chat-message__author--hidden',
      ),
    ).toBe(true);
    expect(query('.ohmyui-chat-message__avatar')).toBeNull();
  });

  it('should write the time with the instant and the full date', () => {
    set({ time: '2026-12-05T09:30:00Z' });
    const time = query('time');
    expect(time.getAttribute('datetime')).toBe('2026-12-05T09:30:00.000Z');
    expect(time.textContent).toMatch(/^\d{1,2}:30\s?(AM|PM)?$/);
    expect(time.getAttribute('title')).toMatch(/^Saturday, December 5, 2026/);
    set({ time: null });
    expect(query('time').textContent).toBe('');
  });

  it('should say the state of delivery of outgoing messages', () => {
    set({ status: 'read' });
    expect(text('.ohmyui-chat-message__status')).toBe('');
    set({ direction: 'outgoing' });
    expect(text('.ohmyui-chat-message__status')).toBe('Read');
    expect(
      query('.ohmyui-chat-message__status-icon--read').getAttribute(
        'aria-hidden',
      ),
    ).toBe('true');
    set({ status: 'sending' });
    expect(text('.ohmyui-chat-message__status')).toBe('Sending');
    set({ status: 'delivered' });
    expect(text('.ohmyui-chat-message__status')).toBe('Delivered');
  });

  it('should show a failed message with a button to send it again', () => {
    let retried = 0;
    fixture.componentInstance.retried.subscribe(() => retried++);
    set({ direction: 'outgoing', status: 'failed' });
    expect(text('.ohmyui-chat-message__status')).toBe('');
    expect(text('.ohmyui-chat-message__failure')).toBe('Not sent Retry');
    query<HTMLButtonElement>('.ohmyui-chat-message__retry').click();
    expect(retried).toBe(1);
  });

  it('should mark an edited message and keep only a note when deleted', () => {
    set({
      edited: true,
      direction: 'outgoing',
      status: 'sent',
      attachments: [{ name: 'notes.pdf', type: 'application/pdf' }],
    });
    expect(text('.ohmyui-chat-message__edited')).toBe('edited');
    expect(query('.ohmyui-chat-message__file')).not.toBeNull();
    set({ deleted: true });
    expect(text('.ohmyui-chat-message__deleted')).toBe(
      'This message was deleted',
    );
    expect(query('.ohmyui-chat-message__words')).toBeNull();
    expect(query('.ohmyui-chat-message__file')).toBeNull();
    expect(text('.ohmyui-chat-message__edited')).toBe('');
    expect(text('.ohmyui-chat-message__status')).toBe('');
  });

  it('should quote the message it replies to', () => {
    const clicked: (string | number)[] = [];
    fixture.componentInstance.replyClicked.subscribe((id) => clicked.push(id));
    set({ reply: { author: 'Anna', text: 'Where is the lecture?' } });
    expect(query('div.ohmyui-chat-message__reply')).not.toBeNull();
    expect(text('.ohmyui-chat-message__reply')).toBe(
      'In reply to Anna Where is the lecture?',
    );
    set({ reply: { author: 'Anna', text: 'Where?', id: 42 } });
    query<HTMLButtonElement>('button.ohmyui-chat-message__reply').click();
    expect(clicked).toEqual([42]);
  });

  it('should show images as previews and other files with their size', () => {
    const events: ChatAttachmentEvent[] = [];
    fixture.componentInstance.attachmentClicked.subscribe((e) =>
      events.push(e),
    );
    set({
      attachments: [
        { name: 'board.jpg', type: 'image/jpeg', url: '/board.jpg' },
        { name: 'slides.pdf', type: 'application/pdf', size: 2500000 },
        { name: 'map.png', thumbnail: '/map-small.png', alt: 'Campus map' },
      ],
    });
    const images = fixture.nativeElement.querySelectorAll(
      '.ohmyui-chat-message__media',
    );
    expect(images.length).toBe(2);
    expect(images[0].tagName).toBe('A');
    expect(images[0].getAttribute('target')).toBe('_blank');
    expect(images[0].textContent.trim()).toBe('(opens in a new tab)');
    expect(images[0].querySelector('img').getAttribute('alt')).toBe(
      'board.jpg',
    );
    expect(images[1].tagName).toBe('BUTTON');
    expect(images[1].querySelector('img').getAttribute('src')).toBe(
      '/map-small.png',
    );
    expect(images[1].querySelector('img').getAttribute('alt')).toBe(
      'Campus map',
    );
    expect(text('.ohmyui-chat-message__file')).toBe('slides.pdf 2.5 MB');
    query<HTMLButtonElement>('.ohmyui-chat-message__file').click();
    images[1].click();
    expect(events.map((e) => [e.index, e.attachment.name])).toEqual([
      [1, 'slides.pdf'],
      [2, 'map.png'],
    ]);
    set({
      attachments: [{ name: 'notes.txt', type: 'text/plain', url: '/n.txt' }],
    });
    expect(text('.ohmyui-chat-message__file')).toBe(
      'notes.txt (opens in a new tab)',
    );
  });

  it('should place the projected actions and reactions', () => {
    const host = TestBed.createComponent(HostComponent);
    host.detectChanges();
    const element: HTMLElement = host.nativeElement;
    expect(
      element.querySelector('.ohmyui-chat-message__actions button')
        ?.textContent,
    ).toBe('Reply');
    expect(
      element.querySelector('.ohmyui-chat-message__reactions ohmyui-reactions'),
    ).not.toBeNull();
  });

  it('should set the classes and write the texts in Italian', () => {
    set({ variant: 'success', size: 'lg', highlighted: true });
    const root = query('.ohmyui-chat-message');
    expect(root.classList).toContain('ohmyui-chat-message--success');
    expect(root.classList).toContain('ohmyui-chat-message--lg');
    expect(root.classList).toContain('ohmyui-chat-message--highlighted');
    TestBed.inject(OhmyuiI18n).setLocale('it');
    set({ direction: 'outgoing', status: 'read', edited: true });
    expect(text('.ohmyui-chat-message__author')).toBe('Tu');
    expect(text('.ohmyui-chat-message__status')).toBe('Letto');
    expect(text('.ohmyui-chat-message__edited')).toBe('modificato');
  });
});
