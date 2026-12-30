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
 * @file field.ts
 * @description Value of the form fields: useFieldValue, the value of a field
 * that the application controls or leaves to the field; useFormReset, which
 * follows the reset of the form around the field; and keepChecked and
 * keepSelected, which leave a controlled field as it is on that reset.
 */

import { useEffect, useRef, useState, type RefObject } from 'react';

/** Native element of a form field. */
export type FieldElement =
  HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;

/**
 * Value of a field: `controlled` when the application sets it, otherwise the
 * value that the field keeps, which starts from `initial`.
 *
 * @param controlled Value set by the application, or `undefined` to leave it
 * to the field.
 * @param initial Starting value of the field when it keeps its own value.
 * @returns The value to show and the function that changes the value kept by
 * the field. The function has no effect on what is shown while the
 * application controls the value.
 */
export function useFieldValue<T>(
  controlled: T | undefined,
  initial: T,
): [T, (value: T) => void] {
  const [own, setOwn] = useState(initial);
  return [controlled === undefined ? own : controlled, setOwn];
}

/**
 * Calls `onReset` when the form of `field` is reset. The browser gives the
 * native field back its default value; a field that also keeps the value in
 * a state sets it back to the default in `onReset`.
 *
 * @param field Native element of the field, the fieldset of a group or the
 * button of a select.
 * @param onReset Function called on the reset of the form.
 */
export function useFormReset(
  field: RefObject<
    FieldElement | HTMLFieldSetElement | HTMLButtonElement | null
  >,
  onReset: () => void,
): void {
  const handler = useRef(onReset);
  useEffect(() => {
    handler.current = onReset;
  });
  useEffect(() => {
    const form = field.current?.form;
    if (!form) return undefined;
    const reset = () => handler.current();
    form.addEventListener('reset', reset);
    return () => form.removeEventListener('reset', reset);
  }, [field]);
}

/**
 * Sets the state of a checkbox or of a radio button, also as the one that the
 * reset of its form gives back. React resets a form after its action, and the
 * browser would then bring a controlled input back to its first state, while
 * the application still shows the current one. Call it in a layout effect
 * after each render when the application controls the state; for the text of
 * the fields, React does the same.
 *
 * @param input Native input.
 * @param checked State set by the application.
 */
export function keepChecked(input: HTMLInputElement, checked: boolean): void {
  input.defaultChecked = checked;
  input.checked = checked;
}

/**
 * Sets the chosen option of a select, also as the one that the reset of its
 * form gives back, for the same reason as `keepChecked`.
 *
 * @param select Native select.
 * @param value Value set by the application.
 */
export function keepSelected(select: HTMLSelectElement, value: string): void {
  const options = Array.from(select.options);
  const chosen = options.find((option) => option.value === value);
  for (const option of options) option.defaultSelected = option === chosen;
  if (chosen) chosen.selected = true;
}
