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
 * @file composer-message.spec.ts
 * @description Unit tests of the message being written: the count of its
 * characters, whether it can be sent, its keys and its files.
 */

import { describe, expect, it } from 'vitest';
import { OHMYUI_TRANSLATIONS } from '../i18n/messages.js';
import {
  canSendMessage,
  carriesFiles,
  composerCount,
  composerCountText,
  composerFiles,
  composerKey,
  pastedFiles,
} from './composer-message.js';

const file = (name: string, type: string) => new File(['x'], name, { type });
const image = file('board.png', 'image/png');
const notes = file('notes.pdf', 'application/pdf');

/** What a paste or a drag carries. */
const data = (types: string[], files: File[] = []) =>
  ({ types, files }) as unknown as DataTransfer;

describe('composerCount', () => {
  const { chatComposer: texts } = OHMYUI_TRANSLATIONS.en;
  const text = (value: string) =>
    composerCountText(composerCount(value, 10), texts);

  it('should show from 80% of the limit', () => {
    expect(composerCount('Hello', 10).visible).toBe(false);
    expect(composerCount('Hello yo', 10)).toEqual({
      visible: true,
      remaining: 2,
      tooLong: false,
    });
    expect(composerCount('Hello you all', 10).tooLong).toBe(true);
    expect(composerCount('🙂🙂🙂🙂🙂🙂🙂🙂', 10).remaining).toBe(2);
    expect(composerCount('Hello', null).visible).toBe(false);
  });

  it('should say how many characters are left or too many', () => {
    expect(text('Hello')).toBe('');
    expect(text('Hello yo')).toBe('2 characters left');
    expect(text('Hello you')).toBe('1 character left');
    expect(text('Hello you a')).toBe('1 character too many');
    expect(text('Hello you all')).toBe('3 characters too many');
  });
});

describe('canSendMessage', () => {
  it('should need a text or a file, within the limit', () => {
    expect(canSendMessage('Hello', [], null)).toBe(true);
    expect(canSendMessage(' \n', [], null)).toBe(false);
    expect(canSendMessage('', [{ name: 'notes.pdf' }], null)).toBe(true);
    expect(canSendMessage('Hello', [], 4)).toBe(false);
  });

  it('should wait for the uploads', () => {
    const uploading = { name: 'notes.pdf', status: 'uploading' as const };
    expect(canSendMessage('Hello', [uploading], null)).toBe(false);
  });
});

describe('composerKey', () => {
  const press = (key: string, init: KeyboardEventInit = {}) =>
    new KeyboardEvent('keydown', { key, ...init });

  it('should send with Enter and keep Shift+Enter for a new line', () => {
    expect(composerKey(press('Enter'), true, false)).toBe('send');
    const shift = press('Enter', { shiftKey: true });
    expect(composerKey(shift, true, false)).toBeNull();
    const composing = press('Enter', { isComposing: true });
    expect(composerKey(composing, true, false)).toBeNull();
    expect(composerKey(press('a'), true, false)).toBeNull();
  });

  it('should send with Ctrl+Enter or Cmd+Enter when Enter adds a line', () => {
    expect(composerKey(press('Enter'), false, false)).toBeNull();
    const ctrl = press('Enter', { ctrlKey: true });
    expect(composerKey(ctrl, false, false)).toBe('send');
    const cmd = press('Enter', { metaKey: true });
    expect(composerKey(cmd, false, false)).toBe('send');
  });

  it('should cancel with Escape only when there is something to cancel', () => {
    expect(composerKey(press('Escape'), true, true)).toBe('cancel');
    expect(composerKey(press('Escape'), true, false)).toBeNull();
    const composing = press('Escape', { isComposing: true });
    expect(composerKey(composing, true, true)).toBeNull();
  });
});

describe('the files of a message', () => {
  it('should take the accepted ones, or only the first', () => {
    expect(composerFiles([image, notes], '', true)).toEqual([image, notes]);
    expect(composerFiles([image, notes], '.pdf', true)).toEqual([notes]);
    expect(composerFiles([image, notes], '', false)).toEqual([image]);
  });

  it('should paste the files, but not the picture of a copied text', () => {
    expect(pastedFiles(data(['Files'], [image]))).toEqual([image]);
    expect(pastedFiles(data(['text/html', 'Files'], [image]))).toEqual([image]);
    const cells = data(['text/plain', 'text/html', 'Files'], [image]);
    expect(pastedFiles(cells)).toEqual([]);
    expect(pastedFiles(null)).toEqual([]);
  });

  it('should know a drag of files', () => {
    expect(carriesFiles(data(['Files']))).toBe(true);
    expect(carriesFiles(data(['text/plain']))).toBe(false);
    expect(carriesFiles(null)).toBe(false);
  });
});
