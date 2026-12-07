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
 * @file conversation-item.spec.ts
 * @description Unit tests of ConversationItemComponent: the button and its
 * text, the time as it gets older, the last message with its author, who
 * is writing, the unread count, the muted state, the router and plain
 * links, the open conversation, the classes and the texts in Italian.
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { OhmyuiI18n } from '../i18n/i18n';
import { ConversationItemComponent } from './conversation-item';

describe('ConversationItemComponent', () => {
  const NOW = new Date(2026, 11, 5, 15, 0).getTime();
  const HOUR = 60 * 60 * 1000;
  let fixture: ComponentFixture<ConversationItemComponent>;

  function row(): HTMLElement {
    return fixture.nativeElement.querySelector('.ohmyui-conversation-item');
  }

  function text(selector = '.ohmyui-conversation-item'): string {
    const element = fixture.nativeElement.querySelector(selector);
    return element?.textContent?.replace(/\s+/g, ' ').trim() ?? '';
  }

  function set(inputs: Record<string, unknown>): void {
    for (const [name, value] of Object.entries(inputs)) {
      fixture.componentRef.setInput(name, value);
    }
    fixture.detectChanges();
  }

  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(NOW);
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    fixture = TestBed.createComponent(ConversationItemComponent);
    set({
      name: 'Anna Bianchi',
      preview: 'See you at the library',
      time: NOW - 2 * HOUR,
    });
  });

  afterEach(() => {
    vi.useRealTimers();
    TestBed.inject(OhmyuiI18n).setLocale('en');
  });

  it('should be a button read as one text', () => {
    const clicks: MouseEvent[] = [];
    fixture.componentInstance.clicked.subscribe((e) => clicks.push(e));
    set({ presence: 'online' });
    expect(row().tagName).toBe('BUTTON');
    expect(row().getAttribute('type')).toBe('button');
    expect(text()).toMatch(
      /^Anna Bianchi online 1:00\s?PM See you at the library$/,
    );
    const avatar = fixture.nativeElement.querySelector(
      '.ohmyui-conversation-item__avatar',
    );
    expect(avatar.getAttribute('aria-hidden')).toBe('true');
    expect(avatar.querySelector('.ohmyui-avatar__dot--online')).not.toBeNull();
    row().click();
    expect(clicks.length).toBe(1);
  });

  it('should write the time shorter as it gets older', () => {
    const time = () => fixture.nativeElement.querySelector('time');
    expect(time().getAttribute('datetime')).toBe(
      new Date(NOW - 2 * HOUR).toISOString(),
    );
    expect(time().getAttribute('title')).toMatch(/^Saturday, December 5, 2026/);
    set({ time: NOW - 20 * HOUR });
    expect(time().textContent.trim()).toBe('Yesterday');
    set({ time: NOW - 3 * 24 * HOUR });
    expect(time().textContent.trim()).toBe('Wed');
    set({ time: NOW - 40 * 24 * HOUR });
    expect(time().textContent.trim()).toBe('Oct 26');
    set({ time: null });
    expect(time().textContent.trim()).toBe('');
  });

  it('should write the author of the last message or who is writing', () => {
    set({ previewAuthor: 'Marco' });
    expect(text('.ohmyui-conversation-item__line')).toBe(
      'Marco: See you at the library',
    );
    set({ outgoing: true });
    expect(text('.ohmyui-conversation-item__line')).toBe(
      'You: See you at the library',
    );
    set({ typing: true });
    expect(text('.ohmyui-conversation-item__line')).toBe('typing…');
    expect(row().classList).toContain('ohmyui-conversation-item--typing');
    set({ typing: false, preview: '', outgoing: false, previewAuthor: '' });
    expect(text('.ohmyui-conversation-item__line')).toBe('No messages yet');
  });

  it('should count the unread messages', () => {
    const count = () => text('.ohmyui-conversation-item__count');
    expect(count()).toBe('');
    expect(row().classList).not.toContain('ohmyui-conversation-item--unread');
    set({ unread: 3 });
    expect(count()).toBe('3');
    expect(text()).toMatch(/3 unread messages$/);
    expect(row().classList).toContain('ohmyui-conversation-item--unread');
    set({ unread: 1 });
    expect(text()).toMatch(/1 1 unread message$/);
    set({ unread: 250 });
    expect(count()).toBe('99+');
  });

  it('should show a muted conversation', () => {
    set({ muted: true, unread: 2 });
    expect(
      fixture.nativeElement.querySelector(
        '.ohmyui-conversation-item__muted svg',
      ),
    ).not.toBeNull();
    expect(text()).toContain('library muted 2 2 unread messages');
    expect(row().classList).toContain('ohmyui-conversation-item--muted');
  });

  it('should be a router link or a plain link, and mark the open one', () => {
    set({ href: '/chats/anna?tab=files#last', active: true });
    expect(row().tagName).toBe('A');
    expect(row().getAttribute('href')).toBe('/chats/anna?tab=files#last');
    expect(row().getAttribute('aria-current')).toBe('page');
    expect(row().classList).toContain('ohmyui-conversation-item--active');
    set({ href: 'https://chat.example.org/anna', external: true });
    expect(row().getAttribute('href')).toBe('https://chat.example.org/anna');
    set({ href: '', external: false });
    expect(row().tagName).toBe('BUTTON');
    expect(row().getAttribute('aria-current')).toBe('true');
  });

  it('should set the classes and write the texts in Italian', () => {
    set({ variant: 'tertiary', size: 'lg' });
    expect(row().classList).toContain('ohmyui-conversation-item--tertiary');
    expect(row().classList).toContain('ohmyui-conversation-item--lg');
    TestBed.inject(OhmyuiI18n).setLocale('it');
    set({ outgoing: true, unread: 4, presence: 'busy', muted: true });
    expect(text()).toBe(
      'Anna Bianchi occupato 13:00 Tu: See you at the library silenziata 4 4 messaggi non letti',
    );
    set({ time: NOW - 20 * HOUR, typing: true });
    expect(text('time')).toBe('Ieri');
    expect(text('.ohmyui-conversation-item__line')).toBe('sta scrivendo…');
  });
});
