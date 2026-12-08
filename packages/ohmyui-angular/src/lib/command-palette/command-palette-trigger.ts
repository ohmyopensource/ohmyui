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
 * @file command-palette-trigger.ts
 * @description CommandPaletteTriggerDirective
 * (`[ohmyuiCommandPaletteTrigger]`): a button that opens a command palette,
 * with the shortcut of the palette for screen readers.
 */

import { Directive, Input } from '@angular/core';
import { CommandPaletteComponent } from './command-palette';

/**
 * Button that opens a command palette:
 * `<button [ohmyuiCommandPaletteTrigger]="palette">`, where `palette` is a
 * template reference to an `ohmyui-command-palette`. It tells screen
 * readers that the button opens a dialog and the shortcut that opens it
 * too (`aria-keyshortcuts`). Use it on a native `button`.
 */
@Directive({
  selector: '[ohmyuiCommandPaletteTrigger]',
  standalone: true,
  host: {
    'aria-haspopup': 'dialog',
    '[attr.aria-expanded]': 'palette?.isOpen() ?? false',
    '[attr.aria-controls]': 'palette?.isOpen() ? palette.dialogId : null',
    '[attr.aria-keyshortcuts]': 'palette?.keyShortcuts ?? null',
    '(click)': 'palette?.open()',
  },
})
export class CommandPaletteTriggerDirective {
  /** Command palette opened by the button. */
  @Input('ohmyuiCommandPaletteTrigger')
  palette: CommandPaletteComponent | null = null;
}
