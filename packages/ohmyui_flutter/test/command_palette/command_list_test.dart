// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file command_list_test.dart
// @description Unit tests of the list of the command palette: the groups, the
// recent commands, the ones that the search finds, the open pages, the
// highlighted command and its moves, and the number of commands.

import 'package:flutter_test/flutter_test.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';
import 'package:ohmyui_flutter/src/command_palette/command_list.dart';
import 'package:ohmyui_flutter/src/listbox/listbox.dart';

const OhmyuiCommand _theme = OhmyuiCommand(
  id: 'theme',
  label: 'Change theme',
  group: 'Settings',
  children: <OhmyuiCommand>[
    OhmyuiCommand(id: 'light', label: 'Light'),
    OhmyuiCommand(id: 'dark', label: 'Dark'),
  ],
);

const List<OhmyuiCommand> _commands = <OhmyuiCommand>[
  OhmyuiCommand(id: 'exams', label: 'Exams', group: 'Pages'),
  OhmyuiCommand(
    id: 'export',
    label: 'Export exams',
    group: 'Actions',
    disabled: true,
  ),
  OhmyuiCommand(id: 'dashboard', label: 'Dashboard', group: 'Pages'),
  _theme,
];

/// Commands of some groups, in the order of the list.
List<CommandOption> _optionsOf(List<CommandGroup> groups) => <CommandOption>[
  for (final CommandGroup group in groups) ...group.options,
];

/// A command as a short text, with the ones that lead to it.
String _nameOf(CommandOption option) =>
    <String>[...option.trail, option.command.label].join(' / ');

/// The groups as short texts: the name and the commands.
List<String> _shapeOf(List<CommandGroup> groups) => <String>[
  for (final CommandGroup group in groups)
    '${group.isRecent ? 'Recent' : group.label}: '
        '${group.options.map(_nameOf).join(', ')}',
];

void main() {
  group('commandGroups', () {
    test('should group the commands and number them in order', () {
      final List<CommandGroup> groups = commandGroups(commands: _commands);
      expect(_shapeOf(groups), <String>[
        'Pages: Exams, Dashboard',
        'Actions: Export exams',
        'Settings: Change theme',
      ]);
      expect(
        <int>[
          for (final CommandOption option in _optionsOf(groups)) option.index,
        ],
        <int>[0, 1, 2, 3],
      );
    });

    test('should put the recent commands first, on the first page only', () {
      const List<Object> recent = <Object>[
        'dark',
        'gone',
        'exams',
        'dark',
        'dashboard',
      ];
      final List<CommandGroup> groups = commandGroups(
        commands: _commands,
        recent: recent,
        recentLimit: 2,
      );
      expect(_shapeOf(groups).first, 'Recent: Change theme / Dark, Exams');
      expect(_optionsOf(groups).first.path, <OhmyuiCommand>[_theme]);
      expect(
        _shapeOf(
          commandGroups(commands: _commands, recent: recent, recentLimit: 0),
        ),
        hasLength(3),
      );
      expect(
        _shapeOf(
          commandGroups(commands: _commands, recent: recent, query: 'dash'),
        ),
        <String>['Pages: Dashboard'],
      );
      expect(
        _shapeOf(
          commandGroups(
            commands: _commands,
            recent: recent,
            pages: const <OhmyuiCommand>[_theme],
          ),
        ),
        <String>[': Light, Dark'],
      );
    });

    test('should find the commands at every level, the best first', () {
      List<CommandGroup> find(
        String query, {
        List<OhmyuiCommand> pages = const <OhmyuiCommand>[],
      }) => commandGroups(commands: _commands, query: query, pages: pages);
      expect(_shapeOf(find(' exam ')), <String>[
        'Pages: Exams',
        'Actions: Export exams',
      ]);
      expect(_shapeOf(find('dark')), <String>['Settings: Change theme / Dark']);
      expect(
        _shapeOf(find('dark', pages: const <OhmyuiCommand>[_theme])),
        <String>[': Dark'],
      );
      expect(find('xyz'), isEmpty);
      expect(_optionsOf(find('exam')).first.parts, <LabelPart>[
        (text: 'Exam', isMatch: true),
        (text: 's', isMatch: false),
      ]);
    });

    test('should leave the filter to the application', () {
      final List<CommandOption> options = _optionsOf(
        commandGroups(commands: _commands, query: 'dash', searches: false),
      );
      expect(options, hasLength(4));
      expect(options[1].parts.first, (text: 'Dash', isMatch: true));
    });
  });

  test('should follow the pages that change and keep the ones that go', () {
    const OhmyuiCommand changed = OhmyuiCommand(
      id: 'theme',
      label: 'Theme',
      children: <OhmyuiCommand>[],
    );
    expect(
      currentPages(
        const <OhmyuiCommand>[changed],
        const <OhmyuiCommand>[_theme],
      ),
      <OhmyuiCommand>[changed],
    );
    expect(
      currentPages(const <OhmyuiCommand>[], const <OhmyuiCommand>[_theme]),
      <OhmyuiCommand>[_theme],
    );
  });

  group('the highlighted command', () {
    List<CommandOption> list(
      List<OhmyuiCommand> commands, {
      List<Object> recent = const <Object>[],
    }) => _optionsOf(commandGroups(commands: commands, recent: recent));

    test('should be the first one that can be chosen without a choice', () {
      expect(highlightedIndex(list(_commands), null), 0);
      expect(highlightedIndex(list(<OhmyuiCommand>[_commands[1]]), null), -1);
      expect(highlightedIndex(const <CommandOption>[], null), -1);
    });

    test('should stay the same when the list changes', () {
      final List<CommandOption> before = list(_commands);
      expect(
        highlightedIndex(
          list(_commands, recent: const <Object>['theme']),
          before[1],
        ),
        2,
      );
      // It is gone: the command in its place, or the first one.
      final List<CommandOption> without = list(_commands.sublist(2));
      expect(highlightedIndex(without, before[0]), 0);
      expect(highlightedIndex(without, before[3]), 1);
      expect(highlightedIndex(without, before[2]), 0);
      // Two commands with the same key.
      final List<CommandOption> twins = list(const <OhmyuiCommand>[
        OhmyuiCommand(label: 'Same'),
        OhmyuiCommand(label: 'Same'),
      ]);
      expect(highlightedIndex(twins, twins[1]), 1);
    });

    test('should move between the commands that can be chosen', () {
      final List<CommandOption> options = list(_commands);
      expect(moveHighlight(options, 0, 1), 1);
      // The third command is disabled.
      expect(moveHighlight(options, 1, 1), 3);
      expect(moveHighlight(options, 3, 1), 0);
      expect(moveHighlight(options, 0, -1), 3);
      expect(moveHighlight(options, 0, 5), 3);
      expect(moveHighlight(options, 3, 5), 3);
      expect(moveHighlight(options, 3, -5), 0);
      expect(moveHighlight(const <CommandOption>[], -1, 1), -1);
    });
  });

  test('should count the commands', () {
    final OhmyuiCommandPaletteMessages texts = OhmyuiMessages.en.commandPalette;
    expect(commandCountText(3, 'a', texts), '3 results');
    expect(commandCountText(1, 'a', texts), '1 result');
    expect(commandCountText(0, ' a ', texts), 'No results for “a”');
    expect(commandCountText(0, '', texts), 'No commands');
  });
}
