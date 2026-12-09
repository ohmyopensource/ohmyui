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
 * @file hotkey.spec.ts
 * @description Unit tests of the keyboard shortcut of the command palette:
 * the text of a shortcut, the check of a key press, the keys shown and
 * `aria-keyshortcuts`, on Apple devices and elsewhere.
 */

import { describe, it, expect } from 'vitest';
import {
  hotkeyAria,
  hotkeyKeys,
  isApplePlatform,
  matchesHotkey,
  parseHotkey,
  type Hotkey,
} from './hotkey.js';

/** A shortcut that the test knows to be valid. */
function shortcut(text: string, apple: boolean): Hotkey {
  const hotkey = parseHotkey(text, apple);
  if (!hotkey) throw new Error(`Not a shortcut: ${text}`);
  return hotkey;
}

/** A key press with some keys held. */
function press(key: string, init: KeyboardEventInit = {}): KeyboardEvent {
  return new KeyboardEvent('keydown', { key, ...init });
}

describe('hotkey', () => {
  it('should read the text of a shortcut', () => {
    expect(parseHotkey('mod+k', false)).toEqual({
      ctrl: true,
      meta: false,
      alt: false,
      shift: false,
      key: 'k',
    });
    expect(parseHotkey('Mod+K', true)).toMatchObject({ meta: true, key: 'k' });
    expect(parseHotkey('ctrl+shift+p', false)).toMatchObject({
      ctrl: true,
      shift: true,
      key: 'p',
    });
    expect(parseHotkey('ctrl++', false)).toMatchObject({ key: '+' });
    expect(parseHotkey('/', false)).toMatchObject({ ctrl: false, key: '/' });
    expect(parseHotkey('', false)).toBeNull();
    expect(parseHotkey(null, false)).toBeNull();
  });

  it('should match a key press with exactly its keys', () => {
    const hotkey = shortcut('mod+k', false);
    expect(matchesHotkey(press('k', { ctrlKey: true }), hotkey)).toBe(true);
    expect(matchesHotkey(press('K', { ctrlKey: true }), hotkey)).toBe(true);
    expect(matchesHotkey(press('k'), hotkey)).toBe(false);
    expect(
      matchesHotkey(press('k', { ctrlKey: true, shiftKey: true }), hotkey),
    ).toBe(false);
    const option = shortcut('alt+p', true);
    expect(
      matchesHotkey(press('π', { altKey: true, code: 'KeyP' }), option),
    ).toBe(true);
  });

  it('should name the keys for the device and for screen readers', () => {
    const hotkey = shortcut('mod+shift+k', true);
    expect(hotkeyKeys(hotkey, true)).toEqual(['⇧', '⌘', 'K']);
    expect(hotkeyAria(hotkey)).toBe('Shift+Meta+K');
    const other = shortcut('mod+shift+k', false);
    expect(hotkeyKeys(other, false)).toEqual(['Ctrl', 'Shift', 'K']);
    expect(hotkeyAria(other)).toBe('Control+Shift+K');
    expect(hotkeyAria(shortcut('ctrl+space', false))).toBe('Control+Space');
  });

  it('should tell Apple devices', () => {
    const view = (platform: string) =>
      ({ navigator: { platform } }) as unknown as Window;
    expect(isApplePlatform(view('MacIntel'))).toBe(true);
    expect(isApplePlatform(view('iPhone'))).toBe(true);
    expect(isApplePlatform(view('Win32'))).toBe(false);
    expect(isApplePlatform(null)).toBe(false);
  });
});
