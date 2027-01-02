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
 * @file menu-choices.ts
 * @description useMenuChoices: the state of the checkbox and radio items of
 * DropdownMenu and ContextMenu, and the choice of an item.
 */

import { useState } from 'react';
import {
  chooseMenuItem,
  menuState,
  type MenuState,
} from '@ohmyopensource/ohmyui-core-js';
import type { MenuEntry } from './dropdown-menu-panel.js';
import type {
  OhmyuiDropdownMenuItem,
  OhmyuiDropdownMenuSelectEvent,
} from './dropdown-menu.js';

/** State of the checkbox and radio items after a choice of the user. */
interface ChangedState {
  /** Starting state of the items when the user changed it, as a text. */
  start: string;
  /** State of the items. */
  state: MenuState;
}

/**
 * Keeps the state of the checkbox and radio items of a menu. It starts from
 * the items, known by their state and not by the array, which the application
 * can create again at every render; when the application changes `checked`, it
 * starts again from there.
 *
 * @param items Entries of the menu.
 * @param onSelected Function called with the chosen item.
 * @returns The state of the items, by key, and the function that chooses an
 * item.
 */
export function useMenuChoices(
  items: readonly OhmyuiDropdownMenuItem[],
  onSelected?: (event: OhmyuiDropdownMenuSelectEvent) => void,
): [MenuState, (entry: MenuEntry) => void] {
  const startState = menuState(items);
  const start = JSON.stringify([...startState]);
  const [changed, setChanged] = useState<ChangedState | null>(null);
  if (changed && changed.start !== start) setChanged(null);
  const checked = changed?.start === start ? changed.state : startState;

  /** Updates the state of a checkbox or radio item and calls `onSelected`. */
  function choose(entry: MenuEntry): void {
    const next = chooseMenuItem(checked, entry);
    if (next.checked !== null) setChanged({ start, state: next.state });
    onSelected?.({ item: entry.item, checked: next.checked });
  }

  return [checked, choose];
}
