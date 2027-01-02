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
 * @file hotkey-keys.ts
 * @description useOhmyuiHotkeyKeys: the keys of a shortcut as the device names
 * them, to show in a button that opens a CommandPalette.
 */

'use client';

import { useMemo, useSyncExternalStore } from 'react';
import {
  hotkeyKeys,
  isApplePlatform,
  parseHotkey,
} from '@ohmyopensource/ohmyui-core-js';
import { noChanges } from '../utils/in-browser.js';

/**
 * Keys of a shortcut, for the `keys` of a Kbd: `['⌘', 'K']` on Apple devices
 * and `['Ctrl', 'K']` elsewhere and on a server, which does not know the
 * device.
 *
 * @param hotkey The shortcut, as the `hotkey` of the CommandPalette; null for
 * no keys.
 */
export function useOhmyuiHotkeyKeys(hotkey: string | null = 'mod+k'): string[] {
  const apple = useSyncExternalStore(
    noChanges,
    () => isApplePlatform(window),
    () => false,
  );
  return useMemo(() => {
    const shortcut = parseHotkey(hotkey, apple);
    return shortcut ? hotkeyKeys(shortcut, apple) : [];
  }, [hotkey, apple]);
}
