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
 * @file description-value.ts
 * @description DescriptionValueDirective
 * (`ng-template[ohmyuiDescriptionValue]`): the template of the value of the
 * pairs of DescriptionListComponent with the same key, with the pair, its
 * value and its index.
 */

import { Directive, Input, TemplateRef, inject } from '@angular/core';
import type { DescriptionItem } from './description-list';

/** Context of the template of a value. */
export interface DescriptionValueContext {
  /** Pair of the value. */
  $implicit: DescriptionItem;
  /** Value of the pair. */
  value: DescriptionItem['value'];
  /** Position of the pair, from 0. */
  index: number;
}

/**
 * Template of the values of the pairs with a key:
 * `<ng-template ohmyuiDescriptionValue="status" let-value="value">`.
 */
@Directive({
  selector: 'ng-template[ohmyuiDescriptionValue]',
  standalone: true,
})
export class DescriptionValueDirective {
  /** Key of the pairs. */
  @Input({ alias: 'ohmyuiDescriptionValue', required: true }) key = '';

  /** Template of the values. */
  readonly template = inject<TemplateRef<DescriptionValueContext>>(TemplateRef);
}
