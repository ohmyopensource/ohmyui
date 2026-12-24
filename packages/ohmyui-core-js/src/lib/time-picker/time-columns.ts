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
 * @file time-columns.ts
 * @description Columns of a time picker: the options of the hours, the
 * minutes, the seconds and the halves of the day, with the state of each one,
 * the time that an option gives, and the option that a key moves to.
 */

import type { OhmyuiMessages } from '../i18n/messages.js';
import {
  DAY_SECONDS,
  firstAllowed,
  isAllowed,
  lastAllowed,
  spanAllowed,
  type ClockHourCycle,
  type ClockOptions,
} from './clock-time.js';

/** Kind of a column. */
export type TimeColumnKind = 'hours' | 'minutes' | 'seconds' | 'period';

/** An option of a column. */
export interface TimeColumnOption {
  /** Number of the option: the hour, the minute, the second or the half. */
  value: number;
  /** Text of the option. */
  text: string;
  /** Whether the option is part of the chosen time. */
  selected: boolean;
  /** Whether no time with the option can be chosen. */
  disabled: boolean;
}

/** A column of options. */
export interface TimeColumn {
  kind: TimeColumnKind;
  /** Name of the column for screen readers. */
  label: string;
  options: TimeColumnOption[];
  /** Number of the option in the Tab sequence. */
  tabStop: number;
}

/** Time that the columns show, with its steps, limits and hour cycle. */
export interface TimeColumnsState {
  /** Chosen time in seconds of the day, or null. */
  value: number | null;
  /** Time that gives the parts not chosen yet, in seconds of the day. */
  reference: number;
  /** Steps and limits of the times. */
  options: ClockOptions;
  /** Hour cycle of the hours. */
  cycle: ClockHourCycle;
}

/** Seconds of half a day. */
const HALF_DAY = DAY_SECONDS / 2;

/** Options that Page Up and Page Down move by. */
const PAGE = 5;

/**
 * Columns of a time: the hours, the minutes, the seconds when the times have
 * them, and the halves of the day in the 12-hour clock.
 *
 * @param state Time that the columns show.
 * @param texts Texts in the current language.
 */
export function timeColumns(
  state: TimeColumnsState,
  texts: OhmyuiMessages['timePicker'],
): TimeColumn[] {
  const { value, options, cycle } = state;
  const { hour, minute, second, half } = partsOf(value ?? state.reference);
  const chosen = value !== null;

  const firstHour = cycle === 12 ? half * 12 : 0;
  const hours = multiples(cycle, 1).map((number): TimeColumnOption => {
    const h = firstHour + number;
    return {
      value: h,
      text: cycle === 12 ? String(h % 12 || 12) : pad(h),
      selected: chosen && h === hour,
      disabled: !spanAllowed(h * 3600, h * 3600 + 3599, options),
    };
  });
  const minutes = multiples(60, options.minuteStep).map(
    (m): TimeColumnOption => {
      const start = hour * 3600 + m * 60;
      return {
        value: m,
        text: pad(m),
        selected: chosen && m === minute,
        disabled: !spanAllowed(start, start + 59, options),
      };
    },
  );
  const columns = [
    column('hours', texts.hours, hours, hour),
    column('minutes', texts.minutes, minutes, minute),
  ];
  if (options.seconds) {
    const seconds = multiples(60, options.secondStep).map(
      (s): TimeColumnOption => ({
        value: s,
        text: pad(s),
        selected: chosen && s === second,
        disabled: !isAllowed(hour * 3600 + minute * 60 + s, options),
      }),
    );
    columns.push(column('seconds', texts.seconds, seconds, second));
  }
  if (cycle === 12) {
    const halves = [texts.am, texts.pm].map(
      (text, index): TimeColumnOption => ({
        value: index,
        text,
        selected: chosen && index === half,
        disabled: !spanAllowed(
          index * HALF_DAY,
          (index + 1) * HALF_DAY - 1,
          options,
        ),
      }),
    );
    columns.push(column('period', texts.period, halves, half));
  }
  return columns;
}

/**
 * Time that an option gives, in seconds of the day: the time nearest to the
 * chosen one that has the option and can be chosen, or null when there is
 * none.
 *
 * @param state Time that the columns show.
 * @param kind Kind of the column of the option.
 * @param part Number of the option.
 */
export function pickTimePart(
  state: TimeColumnsState,
  kind: TimeColumnKind,
  part: number,
): number | null {
  const base = state.value ?? state.reference;
  const { hour, minute, second } = partsOf(base);
  switch (kind) {
    case 'hours': {
      const from = part * 3600;
      const time = from + minute * 60 + second;
      return nearestWithin(time, from, from + 3599, state.options);
    }
    case 'minutes': {
      const from = hour * 3600 + part * 60;
      return nearestWithin(from + second, from, from + 59, state.options);
    }
    case 'seconds': {
      const time = hour * 3600 + minute * 60 + part;
      return nearestWithin(time, time, time, state.options);
    }
    case 'period': {
      const from = part * HALF_DAY;
      const time = from + (base % HALF_DAY);
      return nearestWithin(time, from, from + HALF_DAY - 1, state.options);
    }
  }
}

/**
 * Index of the option that a key moves to: the arrows, Home, End, Page Up and
 * Page Down skip the disabled options.
 *
 * @param options Options of the column.
 * @param index Index of the option with the focus.
 * @param key Name of the key.
 * @returns The index, null when there is no option to move to, or undefined
 * for a key that does not move.
 */
export function timeOptionKey(
  options: TimeColumnOption[],
  index: number,
  key: string,
): number | null | undefined {
  switch (key) {
    case 'ArrowDown':
      return enabledFrom(options, index + 1, 1);
    case 'ArrowUp':
      return enabledFrom(options, index - 1, -1);
    case 'PageDown':
      return (
        enabledFrom(options, index + PAGE, -1, index) ??
        enabledFrom(options, index + 1, 1)
      );
    case 'PageUp':
      return (
        enabledFrom(options, index - PAGE, 1, index) ??
        enabledFrom(options, index - 1, -1)
      );
    case 'Home':
      return enabledFrom(options, 0, 1);
    case 'End':
      return enabledFrom(options, options.length - 1, -1);
    default:
      return undefined;
  }
}

/**
 * Option that the typed characters find: the first enabled one whose text, or
 * number, starts with them. When no option starts with all of them, the last
 * character starts a new search.
 *
 * @param options Options of the column.
 * @param typed Characters typed before.
 * @param key The new character.
 * @returns The index of the option, or null, and the characters to keep.
 */
export function findTimeOption(
  options: TimeColumnOption[],
  typed: string,
  key: string,
): { index: number | null; typed: string } {
  const last = key.toLowerCase();
  for (const search of [typed + last, last]) {
    const index = options.findIndex(
      ({ text, disabled }) =>
        !disabled &&
        (text.toLowerCase().startsWith(search) ||
          String(Number(text)).startsWith(search)),
    );
    if (index !== -1) return { index, typed: search };
  }
  return { index: null, typed: last };
}

/** Hour, minute, second and half of the day of a time. */
function partsOf(seconds: number) {
  const hour = Math.floor(seconds / 3600);
  return {
    hour,
    minute: Math.floor((seconds % 3600) / 60),
    second: seconds % 60,
    half: hour < 12 ? 0 : 1,
  };
}

/** Numbers from 0 and below an end, at the distance of a step from 1 to 60. */
function multiples(end: number, step: number): number[] {
  const distance = Math.min(Math.max(Math.floor(step) || 1, 1), 60);
  const count = Math.ceil(end / distance);
  return Array.from({ length: count }, (_, index) => index * distance);
}

/** A number with two digits. */
function pad(value: number): string {
  return String(value).padStart(2, '0');
}

/** A column whose option in the Tab sequence is the given or an enabled one. */
function column(
  kind: TimeColumnKind,
  label: string,
  options: TimeColumnOption[],
  current: number,
): TimeColumn {
  const stop =
    options.find((option) => option.selected) ??
    options.find((option) => option.value === current && !option.disabled) ??
    options.find((option) => !option.disabled) ??
    options[0];
  return { kind, label, options, tabStop: stop.value };
}

/** Time that can be chosen nearest to another one within a span, or null. */
function nearestWithin(
  time: number,
  from: number,
  to: number,
  options: ClockOptions,
): number | null {
  let after = firstAllowed(time, options);
  if (after !== null && after > to) after = null;
  let before = lastAllowed(time, options);
  if (before !== null && before < from) before = null;
  if (after === null) return before;
  if (before === null) return after;
  return time - before < after - time ? before : after;
}

/**
 * Index of the first enabled option from an index in a direction, before the
 * index `stop`, or null.
 */
function enabledFrom(
  options: TimeColumnOption[],
  from: number,
  direction: 1 | -1,
  stop?: number,
): number | null {
  let index = Math.min(Math.max(from, 0), options.length - 1);
  while (index >= 0 && index < options.length && index !== stop) {
    if (!options[index].disabled) return index;
    index += direction;
  }
  return null;
}
