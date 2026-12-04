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
 * @file field-value.ts
 * @description FieldValueDirective (`[ohmyuiFieldValue]`): writes a value
 * in a text input or a textarea only when it differs from the text in the
 * field, so that the caret stays where the user types. It is not part of
 * the public API.
 */

import { Directive, ElementRef, Input, inject } from '@angular/core';

/**
 * Value of a text input or a textarea, written only when it differs from
 * the text in the field. A `[value]` binding writes the value back after
 * every key, and Chrome then moves the caret to the end of the text: a
 * character typed in the middle of a word sends the next one to the end.
 */
@Directive({
  selector: 'input[ohmyuiFieldValue], textarea[ohmyuiFieldValue]',
  standalone: true,
})
export class FieldValueDirective {
  private readonly element: ElementRef<HTMLInputElement | HTMLTextAreaElement> =
    inject(ElementRef);

  /** Text of the field; null and undefined clear it. */
  @Input({ required: true })
  set ohmyuiFieldValue(value: string | number | null | undefined) {
    const text = value === null || value === undefined ? '' : String(value);
    const field = this.element.nativeElement;
    if (field.value !== text) field.value = text;
  }
}
