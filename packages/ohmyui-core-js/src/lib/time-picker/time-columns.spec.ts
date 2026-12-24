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
 * @file time-columns.spec.ts
 * @description Unit tests of the columns of a time picker: the options of
 * each clock with their state, the time that an option gives within the steps
 * and the limits, the keys and the typed characters.
 */

import { describe, expect, it } from 'vitest';
import { OHMYUI_TRANSLATIONS } from '../i18n/messages.js';
import {
  findTimeOption,
  pickTimePart,
  timeColumns,
  timeOptionKey,
  type TimeColumnOption,
  type TimeColumnsState,
} from './time-columns.js';

const texts = OHMYUI_TRANSLATIONS.en.timePicker;

/** Seconds of the day of a time. */
function at(hours: number, minutes = 0, seconds = 0): number {
  return hours * 3600 + minutes * 60 + seconds;
}

/** Columns at 12:07 without a chosen time, with some options changed. */
function state(
  changes: Partial<TimeColumnsState> = {},
  options: Partial<TimeColumnsState['options']> = {},
): TimeColumnsState {
  return {
    value: null,
    reference: at(12, 7),
    cycle: 24,
    ...changes,
    options: {
      minuteStep: 1,
      secondStep: 1,
      seconds: false,
      min: null,
      max: null,
      ...options,
    },
  };
}

/** Texts of some options. */
function textsOf(options: TimeColumnOption[]): string[] {
  return options.map((option) => option.text);
}

describe('timeColumns', () => {
  it('should list the parts of a time in the 12-hour clock', () => {
    const [hours, minutes, period] = timeColumns(
      state({ value: at(14, 5), cycle: 12 }),
      texts,
    );
    expect(hours.label).toBe('Hours');
    expect(textsOf(hours.options).slice(0, 3)).toEqual(['12', '1', '2']);
    expect(hours.options.map((option) => option.value)).toEqual([
      12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23,
    ]);
    expect(hours.tabStop).toBe(14);
    expect(hours.options[2].selected).toBe(true);
    expect(minutes.options).toHaveLength(60);
    expect(minutes.tabStop).toBe(5);
    expect(textsOf(period.options)).toEqual(['AM', 'PM']);
    expect(period.tabStop).toBe(1);
  });

  it('should start from the reference without a chosen time', () => {
    const columns = timeColumns(state(), texts);
    expect(columns.map((column) => column.kind)).toEqual(['hours', 'minutes']);
    expect(columns.map((column) => column.tabStop)).toEqual([12, 7]);
    expect(
      columns.some((column) => column.options.some((o) => o.selected)),
    ).toBe(false);
  });

  it('should follow the steps and the limits', () => {
    const [hours, minutes, seconds] = timeColumns(
      state(
        { value: at(17, 30) },
        {
          minuteStep: 15,
          secondStep: 20,
          seconds: true,
          min: at(9),
          max: at(17, 30),
        },
      ),
      texts,
    );
    expect(hours.options[8].disabled).toBe(true);
    expect(hours.options[9].disabled).toBe(false);
    expect(textsOf(minutes.options)).toEqual(['00', '15', '30', '45']);
    expect(minutes.options[3].disabled).toBe(true);
    expect(textsOf(seconds.options)).toEqual(['00', '20', '40']);
    expect(seconds.options.map((option) => option.disabled)).toEqual([
      false,
      true,
      true,
    ]);
  });
});

describe('pickTimePart', () => {
  it('should change one part of the time', () => {
    const chosen = state({ value: at(9, 15, 30) }, { seconds: true });
    expect(pickTimePart(chosen, 'hours', 14)).toBe(at(14, 15, 30));
    expect(pickTimePart(chosen, 'minutes', 40)).toBe(at(9, 40, 30));
    expect(pickTimePart(chosen, 'seconds', 5)).toBe(at(9, 15, 5));
    expect(pickTimePart(chosen, 'period', 1)).toBe(at(21, 15, 30));
    expect(pickTimePart(state(), 'minutes', 30)).toBe(at(12, 30));
  });

  it('should move to the nearest time that can be chosen', () => {
    const office = state(
      { value: at(12, 45) },
      { minuteStep: 15, min: at(9, 30), max: at(17, 30) },
    );
    expect(pickTimePart(office, 'hours', 17)).toBe(at(17, 30));
    expect(pickTimePart(office, 'hours', 9)).toBe(at(9, 45));
    expect(pickTimePart(office, 'period', 0)).toBe(at(9, 30));
    expect(pickTimePart(office, 'hours', 8)).toBeNull();
  });
});

describe('keys of a column', () => {
  const [, minutes] = timeColumns(state({}, { max: at(12, 50) }), texts);
  const { options } = minutes;

  it('should move by one, by five and to the ends', () => {
    expect(timeOptionKey(options, 7, 'ArrowDown')).toBe(8);
    expect(timeOptionKey(options, 7, 'ArrowUp')).toBe(6);
    expect(timeOptionKey(options, 7, 'PageDown')).toBe(12);
    expect(timeOptionKey(options, 7, 'PageUp')).toBe(2);
    expect(timeOptionKey(options, 2, 'PageUp')).toBe(0);
    expect(timeOptionKey(options, 7, 'Home')).toBe(0);
    expect(timeOptionKey(options, 7, 'a')).toBeUndefined();
  });

  it('should skip the disabled options', () => {
    expect(timeOptionKey(options, 7, 'End')).toBe(50);
    expect(timeOptionKey(options, 48, 'PageDown')).toBe(50);
    expect(timeOptionKey(options, 50, 'ArrowDown')).toBeNull();
  });

  it('should find an option by its first characters', () => {
    expect(findTimeOption(options, '', '4')).toEqual({ index: 4, typed: '4' });
    expect(findTimeOption(options, '4', '2')).toEqual({
      index: 42,
      typed: '42',
    });
    expect(findTimeOption(options, '42', '3')).toEqual({
      index: 3,
      typed: '3',
    });
    expect(findTimeOption(options, '', 'x')).toEqual({
      index: null,
      typed: 'x',
    });
  });
});
