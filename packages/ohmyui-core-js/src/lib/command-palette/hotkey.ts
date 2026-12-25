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
 * @file hotkey.ts
 * @description Keyboard shortcut of the CommandPalette components: the text
 * of a shortcut such as `mod+k`, the check of a key press, also while the user
 * writes, the keys shown on the screen and the value of `aria-keyshortcuts`,
 * with `mod` as Cmd on Apple devices and Ctrl elsewhere. The component
 * packages do not export them.
 */

/** A keyboard shortcut read from its text. */
export interface Hotkey {
  ctrl: boolean;
  meta: boolean;
  alt: boolean;
  shift: boolean;
  /** Key in lower case, such as `k` or `/`. */
  key: string;
}

/** Names of the keys in `aria-keyshortcuts`, by their name in lower case. */
const ARIA_KEYS: Record<string, string> = {
  ' ': 'Space',
  space: 'Space',
  enter: 'Enter',
  escape: 'Escape',
  esc: 'Escape',
  tab: 'Tab',
};

/** Elements where the user writes, or chooses by typing. */
const TEXT_FIELDS =
  'input, textarea, select, [contenteditable]:not([contenteditable="false"])';

/** Types of the inputs where the user does not write. */
const OTHER_INPUTS = [
  'button',
  'checkbox',
  'color',
  'file',
  'image',
  'radio',
  'range',
  'reset',
  'submit',
];

/**
 * Whether the device is an Apple one, where `mod` is the Command key.
 *
 * @param view Window of the page, or null on the server.
 */
export function isApplePlatform(view: Window | null): boolean {
  const navigator = view?.navigator as
    (Navigator & { userAgentData?: { platform?: string } }) | undefined;
  const platform =
    navigator?.userAgentData?.platform || navigator?.platform || '';
  return /mac|iphone|ipad|ipod/i.test(platform);
}

/**
 * Shortcut of a text such as `mod+k`, `ctrl+shift+p` or `/`, or null for an
 * empty text. `mod` is Cmd on Apple devices and Ctrl elsewhere.
 *
 * @param text The text of the shortcut.
 * @param apple Whether the device is an Apple one.
 */
export function parseHotkey(
  text: string | null | undefined,
  apple: boolean,
): Hotkey | null {
  const value = (text ?? '').trim().toLowerCase();
  if (!value) return null;
  // A final `+` is the plus key, not a separator.
  const parts = value.split(/\+(?!$)/).map((part) => part.trim());
  const key = parts.pop() ?? '';
  const hotkey: Hotkey = {
    ctrl: false,
    meta: false,
    alt: false,
    shift: false,
    key,
  };
  for (const part of parts) {
    if (part === 'mod') {
      if (apple) hotkey.meta = true;
      else hotkey.ctrl = true;
    } else if (part === 'ctrl' || part === 'control') hotkey.ctrl = true;
    else if (part === 'meta' || part === 'cmd') hotkey.meta = true;
    else if (part === 'alt' || part === 'option') hotkey.alt = true;
    else if (part === 'shift') hotkey.shift = true;
  }
  return key ? hotkey : null;
}

/**
 * Whether a key press is a shortcut, with exactly its modifier keys. A symbol
 * such as `/` matches with or without Shift, which some keyboards need to write
 * it. A letter or a digit also matches by its place on the keyboard when the
 * key writes another character, as with Alt or Option or in another alphabet.
 *
 * @param event The key press.
 * @param hotkey The shortcut.
 */
export function matchesHotkey(event: KeyboardEvent, hotkey: Hotkey): boolean {
  if (
    event.ctrlKey !== hotkey.ctrl ||
    event.metaKey !== hotkey.meta ||
    event.altKey !== hotkey.alt
  ) {
    return false;
  }
  const key = event.key === ' ' ? 'space' : (event.key ?? '').toLowerCase();
  if (key === hotkey.key && /^[^\p{L}\p{N}\s]$/u.test(key)) return true;
  if (event.shiftKey !== hotkey.shift) return false;
  if (key === hotkey.key) return true;
  // Another letter is another shortcut: Ctrl+Z is not Ctrl+Y on a German
  // keyboard, where the two keys change places.
  if (/^[a-z0-9]$/.test(key)) return false;
  const code = (event.code ?? '').toLowerCase();
  return code === `key${hotkey.key}` || code === `digit${hotkey.key}`;
}

/**
 * Whether a key press in the page is a shortcut to follow: nothing has handled
 * it, the key is not held down, and a shortcut without Ctrl, Cmd or Alt, such
 * as `/`, is not a character that the user writes in a field. The function keys
 * write nothing, so they work there too.
 *
 * @param event The key press.
 * @param hotkey The shortcut, or null for none.
 */
export function followsHotkey(
  event: KeyboardEvent,
  hotkey: Hotkey | null,
): boolean {
  if (!hotkey || event.defaultPrevented || event.repeat) return false;
  if (!matchesHotkey(event, hotkey)) return false;
  if (hotkey.ctrl || hotkey.meta || hotkey.alt) return true;
  return /^f\d+$/.test(hotkey.key) || !isWriting(event);
}

/** Whether a key press happens where the user writes. */
function isWriting(event: KeyboardEvent): boolean {
  const target = event.composedPath()[0];
  const field = target instanceof Element ? target.closest(TEXT_FIELDS) : null;
  if (!field) return false;
  return !OTHER_INPUTS.includes((field as HTMLInputElement).type);
}

/**
 * Keys of a shortcut as the device names them: `['⌘', 'K']` on Apple
 * devices, `['Ctrl', 'K']` elsewhere.
 *
 * @param hotkey The shortcut.
 * @param apple Whether the device is an Apple one.
 */
export function hotkeyKeys(hotkey: Hotkey, apple: boolean): string[] {
  const keys: string[] = [];
  if (hotkey.ctrl) keys.push(apple ? '⌃' : 'Ctrl');
  if (hotkey.alt) keys.push(apple ? '⌥' : 'Alt');
  if (hotkey.shift) keys.push(apple ? '⇧' : 'Shift');
  if (hotkey.meta) keys.push(apple ? '⌘' : 'Meta');
  keys.push(keyName(hotkey.key));
  return keys;
}

/**
 * Value of `aria-keyshortcuts` for a shortcut, such as `Control+K`.
 *
 * @param hotkey The shortcut.
 */
export function hotkeyAria(hotkey: Hotkey): string {
  const keys: string[] = [];
  if (hotkey.ctrl) keys.push('Control');
  if (hotkey.alt) keys.push('Alt');
  if (hotkey.shift) keys.push('Shift');
  if (hotkey.meta) keys.push('Meta');
  keys.push(ARIA_KEYS[hotkey.key] ?? keyName(hotkey.key));
  return keys.join('+');
}

/** Name of a key: a capital letter, or the name with a capital first. */
function keyName(key: string): string {
  if (key === ' ') return 'Space';
  return key.length === 1
    ? key.toUpperCase()
    : key.charAt(0).toUpperCase() + key.slice(1);
}
