// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file command_search_test.dart
// @description Unit tests of the search of the command palette: the commands at
// every level, the scores and the part of a label in bold.

import 'package:flutter_test/flutter_test.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';
import 'package:ohmyui_flutter/src/command_palette/command_search.dart';
import 'package:ohmyui_flutter/src/listbox/listbox.dart';

void main() {
  int scoreOf(
    String label,
    String query, {
    String description = '',
    List<String> keywords = const <String>[],
    List<String> trail = const <String>[],
  }) => commandScore(
    OhmyuiCommand(label: label, description: description, keywords: keywords),
    trail,
    query,
  );

  test('should list the commands at every level with their path', () {
    const OhmyuiCommand theme = OhmyuiCommand(
      id: 'theme',
      label: 'Change theme',
      children: <OhmyuiCommand>[
        OhmyuiCommand(id: 'dark', label: 'Dark'),
        OhmyuiCommand(label: 'Light'),
      ],
    );
    final List<CommandEntry> entries = flattenCommands(const <OhmyuiCommand>[
      OhmyuiCommand(label: 'Dashboard'),
      theme,
    ]);
    expect(
      <Object>[for (final CommandEntry entry in entries) entry.command.key],
      <Object>['Dashboard', 'theme', 'dark', 'Light'],
    );
    expect(entries.first.path, isEmpty);
    expect(entries[2].path, <OhmyuiCommand>[theme]);
  });

  test('should score the better matches higher', () {
    expect(scoreOf('Exams', 'exams'), 100);
    expect(scoreOf('Exams booked', 'exam'), 90);
    expect(scoreOf('Book an exam', 'exam'), 80);
    expect(scoreOf('Reexamine', 'exam'), 70);
    expect(scoreOf('Exams', 'grad', keywords: <String>['grades']), 60);
    expect(scoreOf('Upload a file', 'file upload'), 50);
    expect(scoreOf('Exams', 'passed', description: 'Passed exams'), 30);
    expect(scoreOf('Città', 'citta'), 100);
    expect(scoreOf('Exams', 'math'), 0);
    // Outside the label, only at the start of a word.
    expect(scoreOf('Exams', 'ourse', description: 'Choose the course'), 0);
  });

  test('should cost each level below the page', () {
    const List<String> trail = <String>['Change theme'];
    expect(scoreOf('Dark', 'dark', trail: trail), 95);
    expect(scoreOf('Dark', 'theme dark', trail: trail), 25);
  });

  test('should show the text or its first word found in bold', () {
    expect(highlightLabel('Change theme', 'the'), <LabelPart>[
      (text: 'Change ', isMatch: false),
      (text: 'the', isMatch: true),
      (text: 'me', isMatch: false),
    ]);
    expect(highlightLabel('Upload a file', 'file upload'), <LabelPart>[
      (text: 'Upload a ', isMatch: false),
      (text: 'file', isMatch: true),
    ]);
    expect(highlightLabel('Exams', ''), <LabelPart>[
      (text: 'Exams', isMatch: false),
    ]);
  });
}
