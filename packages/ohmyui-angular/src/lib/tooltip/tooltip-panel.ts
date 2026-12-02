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
 * @file tooltip-panel.ts
 * @description TooltipPanelComponent (`ohmyui-tooltip-panel`): the text box
 * that TooltipDirective creates next to its element, in the top layer of the
 * page, in eight colors. Not part of the public API.
 */

import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  EventEmitter,
  Input,
  Output,
  ViewChild,
} from '@angular/core';
import { CommonModule } from '@angular/common';

/** Color of the tooltip. */
export type TooltipVariant =
  | 'primary'
  | 'secondary'
  | 'tertiary'
  | 'success'
  | 'warning'
  | 'error'
  | 'info'
  | 'neutral';

let nextTooltipId = 0;

/** Text box of a tooltip, shown and placed by TooltipDirective. */
@Component({
  selector: 'ohmyui-tooltip-panel',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div
      #panel
      class="ohmyui-tooltip"
      [ngClass]="'ohmyui-tooltip--' + variant"
      popover="manual"
      role="tooltip"
      [id]="id"
      (pointerenter)="hovered.emit(true)"
      (pointerleave)="hovered.emit(false)"
    >
      {{ text }}
    </div>
  `,
  styleUrl: './tooltip-panel.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TooltipPanelComponent {
  /** Id of the tooltip, referenced by `aria-describedby`. */
  readonly id = `ohmyui-tooltip-${nextTooltipId++}`;

  /** Text of the tooltip. */
  @Input() text = '';
  /** Color of the tooltip. */
  @Input() variant: TooltipVariant = 'neutral';

  /** Emitted when the pointer enters or leaves the tooltip. */
  @Output() hovered = new EventEmitter<boolean>();

  @ViewChild('panel', { static: true }) panel?: ElementRef<HTMLElement>;
}
