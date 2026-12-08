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
 * @file command-search.spec.ts
 * @description Unit tests of the search of the command palette: the
 * commands at every level with their path, the commands found by key, the
 * score of a command and the part of its label shown in bold.
 */

import { describe, it, expect } from 'vitest';
import type { CommandPaletteItem } from './command-palette';
import {
  commandScore,
  findCommand,
  flattenCommands,
  highlightLabel,
} from './command-search';

const theme: CommandPaletteItem = {
  id: 'theme',
  label: 'Change theme',
  children: [{ id: 'dark', label: 'Dark' }, { label: 'Light' }],
};
const items: CommandPaletteItem[] = [{ label: 'Dashboard' }, theme];

/** Score of a label with some changes. */
function score(
  label: string,
  query: string,
  extra: Partial<CommandPaletteItem> = {},
  trail: string[] = [],
): number {
  return commandScore({ label, ...extra }, trail, query);
}

describe('command search', () => {
  it('should list the commands at every level with their path', () => {
    const entries = flattenCommands(items);
    expect(entries.map((entry) => entry.item.label)).toEqual([
      'Dashboard',
      'Change theme',
      'Dark',
      'Light',
    ]);
    expect(entries[2].path).toEqual([theme]);
    expect(findCommand(items, 'dark')?.path).toEqual([theme]);
    expect(findCommand(items, 'Light')?.item.label).toBe('Light');
    expect(findCommand(items, 'nope')).toBeNull();
  });

  it('should score the better matches higher', () => {
    const scores = [
      score('Exams', 'exams'),
      score('Exams booked', 'exam'),
      score('Book an exam', 'exam'),
      score('Reexamine', 'exam'),
      score('Exams', 'grad', { keywords: ['grades'] }),
      score('Upload a file', 'file upload'),
      score('Exams', 'passed', { description: 'Passed exams' }),
    ];
    expect(scores).toEqual([100, 90, 80, 70, 60, 50, 30]);
    expect(score('Città', 'citta')).toBe(100);
    expect(score('Exams', 'math')).toBe(0);
    expect(score('Exams', 'ourse', { description: 'Choose the course' })).toBe(
      0,
    );
  });

  it('should cost each level below the page', () => {
    expect(score('Dark', 'dark', {}, ['Change theme'])).toBe(95);
    expect(score('Dark', 'theme dark', {}, ['Change theme'])).toBe(25);
  });

  it('should show the typed text or its first word found in bold', () => {
    expect(highlightLabel('Change theme', 'the')).toEqual([
      { text: 'Change ', match: false },
      { text: 'the', match: true },
      { text: 'me', match: false },
    ]);
    expect(highlightLabel('Upload a file', 'file upload')).toEqual([
      { text: 'Upload a ', match: false },
      { text: 'file', match: true },
    ]);
    expect(highlightLabel('Exams', '')).toEqual([
      { text: 'Exams', match: false },
    ]);
  });
});
