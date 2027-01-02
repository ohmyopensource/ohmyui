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
 * @file relative-time.tsx
 * @description RelativeTime (`ohmyui-relative-time`): the time passed since an
 * instant, or left until it, in the language of the page ("5 minutes ago", "in
 * 2 days"), which updates itself, with the full date on hover and the date
 * written instead after a number of days. It renders the same HTML as
 * RelativeTimeComponent of the Angular library.
 */

'use client';

import { createElement, useMemo, useSyncExternalStore, type Ref } from 'react';
import {
  RelativeClock,
  formatInstant,
  parseTime,
  relativeText,
  type RelativeTimeFormat,
  type RelativeTimeValue,
} from '@ohmyopensource/ohmyui-core-js';
import { useOhmyuiI18n } from '../i18n/i18n.js';
import { noChanges } from '../utils/in-browser.js';

export type {
  RelativeTimeFormat as OhmyuiRelativeTimeFormat,
  RelativeTimeValue as OhmyuiRelativeTimeValue,
} from '@ohmyopensource/ohmyui-core-js';

/** Props of RelativeTime. */
export interface OhmyuiRelativeTimeProps {
  /** The instant: an ISO 8601 text, milliseconds or a `Date`. */
  datetime?: RelativeTimeValue | null;
  /** Length of the text: "5 minutes ago", "5 min. ago" or "5m ago". */
  format?: RelativeTimeFormat;
  /**
   * Days after which the date is written instead of the time passed or left;
   * null to always write the time.
   */
  threshold?: number | null;
  /** Whether the text updates itself as time passes. */
  live?: boolean;
  /** Native `time` element. */
  ref?: Ref<HTMLTimeElement>;
}

/** Clock of all the times of the page, which has one timer. */
const clock = new RelativeClock();

/** Text on a server, which does not know the time zone of the reader. */
const noText = () => '';

/**
 * A `time` element with the time passed since `datetime`, or left until it:
 * "now" under 45 seconds, then minutes, hours, days, months and years. It
 * updates itself with one clock shared by the page; after `threshold` days it
 * writes the date instead. The full date and time are its `title`, and its
 * `datetime` is the instant in ISO 8601. A server writes only the instant: the
 * text comes in the browser.
 */
export function OhmyuiRelativeTime({
  datetime = null,
  format = 'long',
  threshold = 30,
  live = true,
  ref,
}: OhmyuiRelativeTimeProps) {
  const { locale } = useOhmyuiI18n();
  const time = parseTime(datetime);
  // The text of a time that is not live, kept until its props change.
  const still = useMemo(
    () =>
      live || time === null
        ? ''
        : relativeText(time, Date.now(), { locale, format, threshold }),
    [live, time, locale, format, threshold],
  );
  // The text is the value of the store: a tick that leaves it as it is does not
  // render the component again.
  const text = useSyncExternalStore(
    live ? clock.subscribe : noChanges,
    () =>
      live && time !== null
        ? relativeText(time, clock.now, { locale, format, threshold })
        : still,
    noText,
  );
  const fullText =
    time !== null && text
      ? formatInstant(time, locale, { dateStyle: 'long', timeStyle: 'short' })
      : undefined;

  return createElement(
    'ohmyui-relative-time',
    null,
    <time
      ref={ref}
      className="ohmyui-relative-time"
      dateTime={time === null ? undefined : new Date(time).toISOString()}
      title={fullText}
    >
      {text}
    </time>,
  );
}
