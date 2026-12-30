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
 * @file table-rows.spec.ts
 * @description Unit tests of the rows of a table: the text of a cell, the
 * next sort of a header, and the order of text, numbers, dates, missing values
 * and compared rows.
 */

import { describe, expect, it } from 'vitest';
import {
  cellText,
  cellValue,
  nextTableSort,
  sortRows,
  type TableColumnData,
  type TableSortDirection,
} from './table-rows.js';

interface Course {
  name: string;
  credits: number | null;
  exam: Date;
}

const courses: Course[] = [
  { name: 'Room 10', credits: 6, exam: new Date(2026, 5, 1) },
  { name: 'room 9', credits: null, exam: new Date(2026, 0, 20) },
  { name: 'École', credits: 12, exam: new Date(2026, 1, 3) },
  { name: 'Economics', credits: 9, exam: new Date(2025, 11, 9) },
];

const columns: TableColumnData<Course>[] = [
  { key: 'name' },
  { key: 'credits' },
  { key: 'exam' },
  { key: 'length', compare: (a, b) => a.name.length - b.name.length },
];

/** Names of the courses in the order of a sort. */
function names(key: string, direction: TableSortDirection = 'asc'): string[] {
  return sortRows(courses, columns, { key, direction }, 'en').map(
    ({ name }) => name,
  );
}

describe('cellValue', () => {
  it('should read the property of the column', () => {
    expect(cellValue(courses[0], 'credits')).toBe(6);
    expect(cellValue(courses[0], 'missing')).toBeUndefined();
  });
});

describe('cellText', () => {
  it('should write the value of the cell', () => {
    expect(cellText(courses[0], { key: 'credits' })).toBe('6');
    expect(cellText(courses[1], { key: 'credits' })).toBe('');
    expect(cellText(courses[0], { key: 'missing' })).toBe('');
  });

  it('should use the format of the column', () => {
    const column: TableColumnData<Course> = {
      key: 'credits',
      format: (value, { name }) => `${name}: ${value ?? 'none'}`,
    };
    expect(cellText(courses[1], column)).toBe('room 9: none');
  });
});

describe('nextTableSort', () => {
  it('should go from ascending to descending to no sort', () => {
    const ascending = nextTableSort(null, 'name');
    const descending = nextTableSort(ascending, 'name');
    expect(ascending).toEqual({ key: 'name', direction: 'asc' });
    expect(descending).toEqual({ key: 'name', direction: 'desc' });
    expect(nextTableSort(descending, 'name')).toBeNull();
  });

  it('should start again on another column', () => {
    expect(
      nextTableSort({ key: 'name', direction: 'desc' }, 'credits'),
    ).toEqual({ key: 'credits', direction: 'asc' });
  });
});

describe('sortRows', () => {
  it('should sort text without case and with its numbers by value', () => {
    expect(names('name')).toEqual(['École', 'Economics', 'room 9', 'Room 10']);
    expect(names('name', 'desc')[0]).toBe('Room 10');
  });

  it('should keep the rows without a value at the end', () => {
    expect(names('credits')).toEqual([
      'Room 10',
      'Economics',
      'École',
      'room 9',
    ]);
    expect(names('credits', 'desc')).toEqual([
      'École',
      'Economics',
      'Room 10',
      'room 9',
    ]);
  });

  it('should sort dates by time', () => {
    expect(names('exam')).toEqual(['Economics', 'room 9', 'École', 'Room 10']);
  });

  it('should use the comparison of the column', () => {
    expect(names('length')).toEqual([
      'École',
      'room 9',
      'Room 10',
      'Economics',
    ]);
  });

  it('should give a copy in the same order without a sort', () => {
    const rows = sortRows(courses, columns, null, 'en');
    expect(rows).toEqual(courses);
    expect(rows).not.toBe(courses);
    expect(names('missing')).toEqual(courses.map(({ name }) => name));
  });
});
