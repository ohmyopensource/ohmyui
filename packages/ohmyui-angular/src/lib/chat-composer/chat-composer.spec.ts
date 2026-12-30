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
 * @file chat-composer.spec.ts
 * @description Unit tests of ChatComposerComponent: the field and its
 * descriptions, sending with Enter and with Ctrl+Enter, the forms, the
 * count of the characters, the attachments with their upload, the files
 * chosen, pasted and dropped, the bar of the reply and of the edit, the
 * typing events, the classes and the texts in Italian.
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { Component } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OhmyuiI18n } from '../i18n/i18n';
import { ChatComposerComponent } from './chat-composer';
import type { ChatComposerMessage, ChatComposerRemoval } from './chat-composer';

@Component({
  standalone: true,
  imports: [ChatComposerComponent, ReactiveFormsModule],
  template: `<ohmyui-chat-composer [formControl]="control" />`,
})
class FormHostComponent {
  readonly control = new FormControl('Draft', { nonNullable: true });
}

describe('ChatComposerComponent', () => {
  let fixture: ComponentFixture<ChatComposerComponent>;
  let composer: ChatComposerComponent;
  let sent: ChatComposerMessage[];

  function field(): HTMLTextAreaElement {
    return fixture.nativeElement.querySelector('textarea');
  }

  function sendButton(): HTMLButtonElement {
    return fixture.nativeElement.querySelector('.ohmyui-chat-composer__send');
  }

  function query(selector: string): HTMLElement {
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

  function type(value: string): void {
    field().value = value;
    field().dispatchEvent(new Event('input'));
    fixture.detectChanges();
  }

  function press(key: string, init: KeyboardEventInit = {}): KeyboardEvent {
    const event = new KeyboardEvent('keydown', {
      key,
      bubbles: true,
      cancelable: true,
      ...init,
    });
    field().dispatchEvent(event);
    fixture.detectChanges();
    return event;
  }

  function file(name: string, type: string): File {
    return new File(['x'], name, { type });
  }

  beforeEach(() => {
    fixture = TestBed.createComponent(ChatComposerComponent);
    composer = fixture.componentInstance;
    sent = [];
    composer.sent.subscribe((message) => sent.push(message));
    fixture.detectChanges();
  });

  afterEach(() => {
    vi.useRealTimers();
    TestBed.inject(OhmyuiI18n).setLocale('en');
  });

  it('should be a named field described by its keys', () => {
    expect(field().getAttribute('aria-label')).toBe('Message');
    expect(field().getAttribute('placeholder')).toBe('Write a message');
    expect(field().getAttribute('rows')).toBe('1');
    const [hint, count] = (
      field().getAttribute('aria-describedby') ?? ''
    ).split(' ');
    expect(document.getElementById(hint)?.textContent?.trim()).toBe(
      'Enter sends, Shift+Enter adds a new line',
    );
    expect(document.getElementById(count)).not.toBeNull();
    expect(sendButton().getAttribute('aria-label')).toBe('Send');
    expect(sendButton().disabled).toBe(true);
  });

  it('should send with Enter and keep Shift+Enter for a new line', () => {
    const values: string[] = [];
    composer.valueChange.subscribe((value) => values.push(value));
    type('  See you at 3\n');
    expect(sendButton().disabled).toBe(false);
    const shift = press('Enter', { shiftKey: true });
    expect(shift.defaultPrevented).toBe(false);
    const composing = press('Enter', { isComposing: true });
    expect(composing.defaultPrevented).toBe(false);
    expect(sent).toEqual([]);
    const enter = press('Enter');
    expect(enter.defaultPrevented).toBe(true);
    expect(sent).toEqual([{ text: 'See you at 3', attachments: [] }]);
    expect(field().value).toBe('');
    expect(values).toEqual(['  See you at 3\n', '']);
    type('   ');
    press('Enter');
    expect(sent.length).toBe(1);
  });

  it('should go back to the field after the send button', () => {
    type('Hello');
    sendButton().focus();
    sendButton().click();
    expect(sent.length).toBe(1);
    expect(document.activeElement).toBe(field());
  });

  it('should send with Ctrl+Enter when Enter adds a line', () => {
    set({ sendOnEnter: false });
    const hint = field().getAttribute('aria-describedby')?.split(' ')[0] ?? '';
    expect(document.getElementById(hint)?.textContent?.trim()).toBe(
      'Ctrl+Enter sends',
    );
    type('Hello');
    expect(press('Enter').defaultPrevented).toBe(false);
    press('Enter', { metaKey: true });
    expect(sent.map((message) => message.text)).toEqual(['Hello']);
  });

  it('should work with Angular forms', () => {
    const host = TestBed.createComponent(FormHostComponent);
    host.detectChanges();
    const element: HTMLElement = host.nativeElement;
    const area = element.querySelector('textarea') as HTMLTextAreaElement;
    expect(area.value).toBe('Draft');
    area.value = 'Draft, longer';
    area.dispatchEvent(new Event('input'));
    expect(host.componentInstance.control.value).toBe('Draft, longer');
    host.componentInstance.control.disable();
    host.detectChanges();
    expect(area.disabled).toBe(true);
  });

  it('should count the characters near the limit and stop past it', () => {
    set({ maxLength: 10 });
    type('Hello');
    expect(text('.ohmyui-chat-composer__count')).toBe('');
    type('Hello you');
    expect(text('.ohmyui-chat-composer__count')).toBe('1');
    const count = field().getAttribute('aria-describedby')?.split(' ')[1];
    expect(document.getElementById(count ?? '')?.textContent?.trim()).toBe(
      '1 character left',
    );
    type('Hello you all');
    expect(text('.ohmyui-chat-composer__count')).toBe('-3');
    expect(field().getAttribute('aria-invalid')).toBe('true');
    expect(document.getElementById(count ?? '')?.textContent?.trim()).toBe(
      '3 characters too many',
    );
    expect(sendButton().disabled).toBe(true);
    press('Enter');
    expect(sent).toEqual([]);
  });

  it('should show the attachments with their upload', () => {
    const removed: ChatComposerRemoval[] = [];
    composer.attachmentRemoved.subscribe((removal) => removed.push(removal));
    set({
      attachments: [
        { name: 'notes.pdf', type: 'application/pdf', size: 1200000 },
        {
          name: 'board.png',
          type: 'image/png',
          status: 'uploading',
          progress: 40,
        },
        { name: 'video.mp4', status: 'error', error: 'Too large' },
      ],
    });
    const chips = fixture.nativeElement.querySelectorAll(
      '.ohmyui-chat-composer__attachment',
    );
    expect(chips.length).toBe(3);
    expect(chips[0].textContent.replace(/\s+/g, ' ').trim()).toBe(
      'notes.pdf 1.2 MB',
    );
    expect(
      chips[1]
        .querySelector('ohmyui-progress [aria-label]')
        ?.getAttribute('aria-label'),
    ).toBe('Uploading board.png');
    expect(chips[2].classList).toContain(
      'ohmyui-chat-composer__attachment--error',
    );
    expect(chips[2].textContent).toContain('Too large');
    expect(sendButton().disabled).toBe(true);
    const remove = chips[0].querySelector('button') as HTMLButtonElement;
    expect(remove.getAttribute('aria-label')).toBe('Remove notes.pdf');
    remove.click();
    expect(removed.map((r) => [r.index, r.attachment.name])).toEqual([
      [0, 'notes.pdf'],
    ]);
    expect(document.activeElement).toBe(field());
    set({ attachments: [{ name: 'notes.pdf', status: 'done' }] });
    expect(sendButton().disabled).toBe(false);
    sendButton().click();
    expect(sent[0].attachments.map((a) => a.name)).toEqual(['notes.pdf']);
  });

  it('should take the files chosen, pasted and dropped', () => {
    const added: string[][] = [];
    composer.filesAdded.subscribe((files) =>
      added.push(files.map((f) => f.name)),
    );
    set({ accept: 'image/*' });
    const picker = fixture.nativeElement.querySelector('input[type="file"]');
    expect(picker.hasAttribute('hidden')).toBe(true);
    Object.defineProperty(picker, 'files', {
      configurable: true,
      value: [file('a.png', 'image/png'), file('b.pdf', 'application/pdf')],
    });
    picker.dispatchEvent(new Event('change'));
    const paste = new Event('paste', { cancelable: true });
    Object.defineProperty(paste, 'clipboardData', {
      value: { files: [file('c.jpg', 'image/jpeg')] },
    });
    field().dispatchEvent(paste);
    expect(paste.defaultPrevented).toBe(true);
    const root = query('.ohmyui-chat-composer');
    const drag = (name: string) => {
      const event = new Event(name, { cancelable: true });
      Object.defineProperty(event, 'dataTransfer', {
        value: {
          types: ['Files'],
          files: [file('d.gif', 'image/gif'), file('e.gif', 'image/gif')],
        },
      });
      root.dispatchEvent(event);
      fixture.detectChanges();
    };
    drag('dragenter');
    expect(root.classList).toContain('ohmyui-chat-composer--dragging');
    set({ multiple: false });
    drag('drop');
    expect(root.classList).not.toContain('ohmyui-chat-composer--dragging');
    expect(added).toEqual([['a.png'], ['c.jpg'], ['d.gif']]);
  });

  it('should show the reply and the edit, and cancel them', () => {
    let cancelled = 0;
    composer.cancelled.subscribe(() => cancelled++);
    expect(query('.ohmyui-chat-composer__context')).toBeNull();
    set({ replyTo: { author: 'Anna', text: 'Where is the lecture?' } });
    expect(text('.ohmyui-chat-composer__context-text')).toBe(
      'Reply to Anna Where is the lecture?',
    );
    const close = query('.ohmyui-chat-composer__context button');
    expect(close.getAttribute('aria-label')).toBe('Cancel the reply');
    close.click();
    expect(document.activeElement).toBe(field());
    press('Escape');
    expect(cancelled).toBe(2);
    set({ editing: true });
    expect(text('.ohmyui-chat-composer__context-text')).toBe('Edit message');
    expect(sendButton().getAttribute('aria-label')).toBe('Save');
    set({ replyTo: null, editing: false });
    press('Escape');
    expect(cancelled).toBe(2);
  });

  it('should say when the user starts and stops writing', () => {
    vi.useFakeTimers();
    const changes: boolean[] = [];
    composer.typingChange.subscribe((typing) => changes.push(typing));
    type('H');
    type('He');
    expect(changes).toEqual([true]);
    vi.advanceTimersByTime(3000);
    expect(changes).toEqual([true, false]);
    type('Hello');
    press('Enter');
    expect(changes).toEqual([true, false, true, false]);
  });

  it('should set the classes and write the texts in Italian', () => {
    set({ variant: 'success', size: 'lg', disabled: true });
    const root = query('.ohmyui-chat-composer');
    expect(root.classList).toContain('ohmyui-chat-composer--success');
    expect(root.classList).toContain('ohmyui-chat-composer--lg');
    expect(root.classList).toContain('ohmyui-chat-composer--disabled');
    expect(field().disabled).toBe(true);
    TestBed.inject(OhmyuiI18n).setLocale('it');
    set({ disabled: false });
    expect(field().getAttribute('aria-label')).toBe('Messaggio');
    expect(field().getAttribute('placeholder')).toBe('Scrivi un messaggio');
    expect(sendButton().getAttribute('aria-label')).toBe('Invia');
    expect(
      query('.ohmyui-chat-composer__attach').getAttribute('aria-label'),
    ).toBe('Allega file');
  });
});
