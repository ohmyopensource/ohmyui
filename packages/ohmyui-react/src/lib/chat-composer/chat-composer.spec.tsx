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
 * @file chat-composer.spec.tsx
 * @description Unit tests of ChatComposer: the field and its descriptions, the
 * text that the field keeps or the application controls, sending with the keys
 * and with the button, the count of the characters, the attachments with their
 * upload, the files chosen, pasted and dropped, the bar of the reply and of the
 * edit, the user who writes, the classes, the texts in Italian and the ref.
 */

import { createRef } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render } from '@testing-library/react';
import { OhmyuiI18nProvider } from '../i18n/i18n.js';
import {
  OhmyuiChatComposer,
  type OhmyuiChatComposerProps,
} from './chat-composer.js';

const file = (name: string, type: string) => new File(['x'], name, { type });

/** Renders a composer and returns functions that read and change it. */
function renderComposer(
  props: OhmyuiChatComposerProps = {},
  locale: 'en' | 'it' = 'en',
) {
  const onSent = vi.fn();
  const ui = (next: OhmyuiChatComposerProps) => (
    <OhmyuiI18nProvider locale={locale}>
      <OhmyuiChatComposer onSent={onSent} {...next} />
    </OhmyuiI18nProvider>
  );
  const { container, rerender } = render(ui(props));
  /** Element of the composer with the end of its class. */
  const part = (name: string) =>
    container.querySelector<HTMLElement>(
      `.ohmyui-chat-composer__${name}`,
    ) as HTMLElement;
  const field = container.querySelector('textarea') as HTMLTextAreaElement;
  /** Text of one of the two descriptions of the field. */
  const description = (index: number) => {
    const ids = field.getAttribute('aria-describedby') ?? '';
    return document.getElementById(ids.split(' ')[index])?.textContent;
  };
  return {
    onSent,
    container,
    field,
    part,
    description,
    root: container.querySelector('.ohmyui-chat-composer') as HTMLElement,
    send: () => part('send') as HTMLButtonElement,
    type: (value: string) => fireEvent.change(field, { target: { value } }),
    /** Presses a key; false when the field does not write it. */
    press: (key: string, init: KeyboardEventInit = {}) =>
      fireEvent.keyDown(field, { key, ...init }),
    update: (next: OhmyuiChatComposerProps) => rerender(ui(next)),
  };
}

describe('ChatComposer', () => {
  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  it('should be a named field described by its keys', () => {
    const { field, description, send } = renderComposer();
    expect(field.getAttribute('aria-label')).toBe('Message');
    expect(field.placeholder).toBe('Write a message');
    expect(field.rows).toBe(1);
    expect(description(0)).toBe('Enter sends, Shift+Enter adds a new line');
    expect(description(1)).toBe('');
    expect(send().getAttribute('aria-label')).toBe('Send');
    expect(send().disabled).toBe(true);
  });

  it('should send with Enter and keep Shift+Enter for a new line', () => {
    const onValueChange = vi.fn();
    const { field, onSent, press, send, type } = renderComposer({
      onValueChange,
    });
    type('  See you at 3\n');
    expect(send().disabled).toBe(false);
    expect(press('Enter', { shiftKey: true })).toBe(true);
    expect(press('Enter', { isComposing: true })).toBe(true);
    expect(onSent).not.toHaveBeenCalled();
    expect(press('Enter')).toBe(false);
    expect(onSent).toHaveBeenCalledWith({
      text: 'See you at 3',
      attachments: [],
    });
    expect(field.value).toBe('');
    expect(onValueChange.mock.calls).toEqual([['  See you at 3\n'], ['']]);
    type('   ');
    press('Enter');
    expect(onSent).toHaveBeenCalledOnce();
  });

  it('should send with Ctrl+Enter when Enter adds a line', () => {
    const { description, onSent, press, type } = renderComposer({
      sendOnEnter: false,
    });
    expect(description(0)).toBe('Ctrl+Enter sends');
    type('Hello');
    expect(press('Enter')).toBe(true);
    press('Enter', { metaKey: true });
    expect(onSent).toHaveBeenCalledOnce();
  });

  it('should go back to the field after the send button', () => {
    const { field, onSent, send, type } = renderComposer();
    type('Hello');
    act(() => send().focus());
    fireEvent.click(send());
    expect(onSent).toHaveBeenCalledOnce();
    expect(document.activeElement).toBe(field);
  });

  it('should leave the text to the application or start from one', () => {
    const { field, type, update } = renderComposer({ value: 'Draft' });
    type('Draft, longer');
    expect(field.value).toBe('Draft');
    update({ value: 'Draft, longer' });
    expect(field.value).toBe('Draft, longer');
    cleanup();
    const own = renderComposer({ defaultValue: 'Hello' });
    expect(own.field.value).toBe('Hello');
    own.type('Hello Anna');
    expect(own.field.value).toBe('Hello Anna');
  });

  it('should count the characters near the limit and stop past it', () => {
    const { description, field, onSent, part, press, send, type } =
      renderComposer({ maxLength: 10 });
    type('Hello');
    expect(part('count').childNodes.length).toBe(0);
    type('Hello you');
    expect(part('count').textContent).toBe('1');
    expect(description(1)).toBe('1 character left');
    type('Hello you!');
    expect(part('count').textContent).toBe('0');
    type('Hello you all');
    expect(part('count').textContent).toBe('-3');
    expect(description(1)).toBe('3 characters too many');
    expect(field.getAttribute('aria-invalid')).toBe('true');
    expect(send().disabled).toBe(true);
    press('Enter');
    expect(onSent).not.toHaveBeenCalled();
  });

  it('should show the attachments with their upload', () => {
    const onAttachmentRemoved = vi.fn();
    const notes = { name: 'notes.pdf', type: 'application/pdf', size: 1200000 };
    const { container, field, onSent, send, update } = renderComposer({
      attachments: [
        notes,
        { name: 'board.png', status: 'uploading', progress: 40 },
        { name: 'video.mp4', status: 'error', error: 'Too large' },
      ],
      onAttachmentRemoved,
    });
    const [first, second, third] = Array.from(
      container.querySelectorAll('.ohmyui-chat-composer__attachment'),
    );
    expect(first.textContent).toBe('notes.pdf 1.2 MB');
    expect(
      second.querySelector('[role="progressbar"]')?.getAttribute('aria-label'),
    ).toBe('Uploading board.png');
    expect(third.classList).toContain(
      'ohmyui-chat-composer__attachment--error',
    );
    expect(third.textContent).toBe('video.mp4 Too large');
    expect(send().disabled).toBe(true);
    const remove = first.querySelector('button') as HTMLButtonElement;
    expect(remove.getAttribute('aria-label')).toBe('Remove notes.pdf');
    fireEvent.click(remove);
    expect(onAttachmentRemoved).toHaveBeenCalledWith({
      attachment: notes,
      index: 0,
    });
    expect(document.activeElement).toBe(field);
    update({ attachments: [notes] });
    fireEvent.click(send());
    expect(onSent).toHaveBeenCalledWith({ text: '', attachments: [notes] });
  });

  it('should take the files chosen, pasted and dropped', () => {
    const onFilesAdded = vi.fn();
    const { container, field, root, update } = renderComposer({
      accept: 'image/*',
      onFilesAdded,
    });
    const names = () =>
      onFilesAdded.mock.calls.map(([files]) =>
        files.map(({ name }: File) => name),
      );
    const picker = container.querySelector(
      'input[type="file"]',
    ) as HTMLInputElement;
    expect(picker.hidden).toBe(true);
    fireEvent.change(picker, {
      target: {
        files: [file('a.png', 'image/png'), file('b.pdf', 'application/pdf')],
      },
    });
    const paste = { files: [file('c.jpg', 'image/jpeg')], types: ['Files'] };
    expect(fireEvent.paste(field, { clipboardData: paste })).toBe(false);
    const dataTransfer = {
      types: ['Files'],
      files: [file('d.gif', 'image/gif'), file('e.gif', 'image/gif')],
    };
    fireEvent.dragEnter(root, { dataTransfer });
    expect(root.classList).toContain('ohmyui-chat-composer--dragging');
    update({ accept: 'image/*', multiple: false, onFilesAdded });
    fireEvent.drop(root, { dataTransfer });
    expect(root.classList).not.toContain('ohmyui-chat-composer--dragging');
    expect(names()).toEqual([['a.png'], ['c.jpg'], ['d.gif']]);
    update({ attachable: false, onFilesAdded });
    fireEvent.drop(root, { dataTransfer });
    expect(onFilesAdded).toHaveBeenCalledTimes(3);
  });

  it('should show the reply and the edit, and cancel them', () => {
    const onCancelled = vi.fn();
    const { field, part, press, send, update } = renderComposer({
      onCancelled,
    });
    expect(part('context')).toBeNull();
    const replyTo = { author: 'Anna', text: 'Where is the lecture?' };
    update({ replyTo, onCancelled });
    expect(part('context-text').textContent).toBe(
      'Reply to Anna Where is the lecture?',
    );
    const close = part('context').querySelector('button') as HTMLButtonElement;
    expect(close.getAttribute('aria-label')).toBe('Cancel the reply');
    fireEvent.click(close);
    expect(document.activeElement).toBe(field);
    press('Escape');
    expect(onCancelled).toHaveBeenCalledTimes(2);
    update({ replyTo, editing: true, onCancelled });
    expect(part('context-title').textContent).toBe('Edit message');
    expect(part('context-quote').childNodes.length).toBe(0);
    expect(send().getAttribute('aria-label')).toBe('Save');
    update({ onCancelled });
    press('Escape');
    expect(onCancelled).toHaveBeenCalledTimes(2);
  });

  it('should tell when the user starts and stops writing', () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    const onTypingChange = vi.fn();
    const { press, type } = renderComposer({ onTypingChange });
    type('H');
    type('He');
    expect(onTypingChange.mock.calls).toEqual([[true]]);
    act(() => vi.advanceTimersByTime(3000));
    expect(onTypingChange.mock.calls).toEqual([[true], [false]]);
    type('Hello');
    press('Enter');
    expect(onTypingChange.mock.calls).toEqual([
      [true],
      [false],
      [true],
      [false],
    ]);
  });

  it('should set the classes and place the actions', () => {
    const { field, part, root } = renderComposer({
      variant: 'success',
      size: 'lg',
      disabled: true,
      actions: <button type="button">Emoji</button>,
    });
    expect(root.className).toBe(
      'ohmyui-chat-composer ohmyui-chat-composer--success ohmyui-chat-composer--lg ohmyui-chat-composer--disabled',
    );
    expect(field.disabled).toBe(true);
    expect((part('attach') as HTMLButtonElement).disabled).toBe(true);
    expect(part('actions').textContent).toBe('Emoji');
  });

  it('should write the texts in Italian', () => {
    const { field, part, send } = renderComposer({}, 'it');
    expect(field.getAttribute('aria-label')).toBe('Messaggio');
    expect(field.placeholder).toBe('Scrivi un messaggio');
    expect(send().getAttribute('aria-label')).toBe('Invia');
    expect(part('attach').getAttribute('aria-label')).toBe('Allega file');
  });

  it('should give the native field to ref', () => {
    const ref = createRef<HTMLTextAreaElement>();
    const { field } = renderComposer({ ref });
    expect(ref.current).toBe(field);
  });
});
