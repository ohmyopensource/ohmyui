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
 * @file date-fields.tsx
 * @description Hidden fields that send the chosen days with a form, for
 * Calendar and DatePicker: one for a day, two for a range. They are not part
 * of the public API.
 */

import type { CalendarRange } from '@ohmyopensource/ohmyui-core-js';

/** Props of DateFields. */
export interface DateFieldsProps {
  /** Key of the day in the form data; empty for no field. */
  name: string;
  /** Chosen day, or first and last day of the range. */
  selection: CalendarRange;
  /** Whether the value is a range: `<name>-start` and `<name>-end`. */
  range: boolean;
}

/** Hidden fields with the chosen days as `YYYY-MM-DD`, none when missing. */
export function DateFields({ name, selection, range }: DateFieldsProps) {
  const { start, end } = selection;
  if (!name || !start) return null;
  if (!range) return <input type="hidden" name={name} value={start} />;
  return (
    <>
      <input type="hidden" name={`${name}-start`} value={start} />
      {end ? <input type="hidden" name={`${name}-end`} value={end} /> : null}
    </>
  );
}
