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
 * @file virtual-item.ts
 * @description VirtualItemDirective (`ng-template[ohmyuiVirtualItem]`): the
 * template of the rows of VirtualListComponent, with the item, its index and
 * the number of items.
 */

import { Directive, TemplateRef, inject } from '@angular/core';

/** Context of the template of a row. */
export interface VirtualItemContext<T = unknown> {
  /** Item of the row. */
  $implicit: T;
  /** Position of the item, from 0. */
  index: number;
  /** Number of items. */
  count: number;
}

/**
 * Template of the rows of a virtual list:
 * `<ng-template ohmyuiVirtualItem let-item let-index="index">`.
 */
@Directive({
  selector: 'ng-template[ohmyuiVirtualItem]',
  standalone: true,
})
export class VirtualItemDirective {
  /** Template of the rows. */
  readonly template = inject<TemplateRef<VirtualItemContext>>(TemplateRef);
}
