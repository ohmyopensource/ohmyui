// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file command_list.dart
// @description List of the command palette: the commands of the open page in
// groups, with the recent ones first or the ones that match the text that the
// user types, the highlighted command, which stays the same when the list
// changes, its moves, and the text with the number of commands.

import 'package:flutter/foundation.dart';

import '../i18n/interpolate.dart';
import '../i18n/messages.dart';
import '../listbox/listbox.dart';
import 'command.dart';
import 'command_search.dart';

/// A command as the list shows it.
@immutable
class CommandOption {
  /// Creates a command of the list.
  const CommandOption({
    required this.index,
    required this.command,
    required this.path,
    required this.trail,
    required this.isRecent,
    required this.parts,
  });

  /// Position in the list.
  final int index;

  /// The command.
  final OhmyuiCommand command;

  /// Commands with children that lead to it, from the first page.
  final List<OhmyuiCommand> path;

  /// Labels of the commands between the open page and this one.
  final List<String> trail;

  /// Whether it is among the recent commands.
  final bool isRecent;

  /// The label, split around the text that the user typed.
  final List<LabelPart> parts;

  List<Object> get _keys => <Object>[
    for (final OhmyuiCommand step in path) step.key,
    command.key,
  ];

  /// Whether it is the same command of another list, also when the application
  /// has created it again.
  bool isSameAs(CommandOption other) =>
      isRecent == other.isRecent && listEquals(_keys, other._keys);
}

/// A group of commands as the list shows it.
@immutable
class CommandGroup {
  /// Creates a group.
  const CommandGroup({
    required this.label,
    required this.isRecent,
    required this.options,
  });

  /// Name of the group, or an empty text.
  final String label;

  /// Whether it has the recent commands.
  final bool isRecent;

  /// The commands.
  final List<CommandOption> options;
}

/// A command, with the group where the list shows it.
typedef _Row = ({CommandEntry entry, String group, bool isRecent});

/// The [pages] that are open as they are in the [commands] of now: the
/// application can change a command while its page is open. A command that is
/// no longer there stays as it was.
List<OhmyuiCommand> currentPages(
  List<OhmyuiCommand> commands,
  List<OhmyuiCommand> pages,
) {
  final List<OhmyuiCommand> result = <OhmyuiCommand>[];
  List<OhmyuiCommand> level = commands;
  for (final OhmyuiCommand page in pages) {
    final OhmyuiCommand current = level.firstWhere(
      (OhmyuiCommand command) =>
          command.children != null && command.key == page.key,
      orElse: () => page,
    );
    result.add(current);
    level = current.children ?? const <OhmyuiCommand>[];
  }
  return result;
}

/// Groups of commands that the list shows.
///
/// With a [query] and when it [searches], they are the ones that match, at
/// every level under the open page and the best first. Without a text they are
/// the [recent] ones, on the first page, and the ones of the page. The groups
/// follow the order of their first command.
List<CommandGroup> commandGroups({
  required List<OhmyuiCommand> commands,
  List<OhmyuiCommand> pages = const <OhmyuiCommand>[],
  String query = '',
  bool searches = true,
  List<Object> recent = const <Object>[],
  int recentLimit = 5,
}) {
  final String text = query.trim();
  final List<OhmyuiCommand> page = pages.isEmpty
      ? commands
      : pages.last.children ?? const <OhmyuiCommand>[];
  final List<_Row> rows = text != '' && searches
      ? _foundRows(page, pages, text)
      : <_Row>[
          if (text == '' && pages.isEmpty)
            ..._recentRows(commands, recent, recentLimit),
          for (final OhmyuiCommand command in page)
            (
              entry: (command: command, path: pages),
              group: command.group,
              isRecent: false,
            ),
        ];

  // The recent commands form a group of their own, also when a group of
  // commands has the same name.
  final Map<(bool, String), List<_Row>> groups = <(bool, String), List<_Row>>{};
  for (final _Row row in rows) {
    (groups[(row.isRecent, row.group)] ??= <_Row>[]).add(row);
  }
  int index = 0;
  return <CommandGroup>[
    for (final MapEntry<(bool, String), List<_Row>>(
          key: (bool isRecent, String label),
          value: List<_Row> members,
        )
        in groups.entries)
      CommandGroup(
        label: label,
        isRecent: isRecent,
        options: <CommandOption>[
          for (final _Row row in members)
            CommandOption(
              index: index++,
              command: row.entry.command,
              path: row.entry.path,
              trail: _trailOf(row.entry.path, pages),
              isRecent: isRecent,
              parts: highlightLabel(row.entry.command.label, text),
            ),
        ],
      ),
  ];
}

/// Labels of the commands of a [path] after the open [pages].
List<String> _trailOf(List<OhmyuiCommand> path, List<OhmyuiCommand> pages) =>
    <String>[
      for (final OhmyuiCommand step in path.skip(pages.length)) step.label,
    ];

/// Commands that match the text that the user typed, the best first.
List<_Row> _foundRows(
  List<OhmyuiCommand> page,
  List<OhmyuiCommand> pages,
  String text,
) {
  final List<({_Row row, int score})> found = <({_Row row, int score})>[
    for (final CommandEntry entry in flattenCommands(page, pages))
      (
        row: (entry: entry, group: _groupOf(entry, pages), isRecent: false),
        score: commandScore(entry.command, _trailOf(entry.path, pages), text),
      ),
  ];
  // The commands with the same score keep their order.
  mergeSort(
    found,
    compare: (({_Row row, int score}) a, ({_Row row, int score}) b) =>
        b.score.compareTo(a.score),
  );
  return <_Row>[
    for (final (:_Row row, :int score) in found)
      if (score > 0) row,
  ];
}

/// Group of a command that the search finds: its own, or the one of the first
/// command that leads to it.
String _groupOf(CommandEntry entry, List<OhmyuiCommand> pages) => <String>[
  entry.command.group,
  for (final OhmyuiCommand step in entry.path.skip(pages.length)) step.group,
].firstWhere((String group) => group != '', orElse: () => '');

/// Recent commands, at any level, without the ones that are gone.
List<_Row> _recentRows(
  List<OhmyuiCommand> commands,
  List<Object> recent,
  int limit,
) {
  if (recent.isEmpty || limit <= 0) return const <_Row>[];
  final Map<Object, CommandEntry> entries = <Object, CommandEntry>{
    // With the same key, the first one stays.
    for (final CommandEntry entry in flattenCommands(commands).reversed)
      entry.command.key: entry,
  };
  return <_Row>[
    for (final Object key in recent.toSet())
      if (entries[key] case final CommandEntry entry)
        (entry: entry, group: '', isRecent: true),
  ].take(limit).toList();
}

/// Position of the highlighted command, or -1 without one to highlight.
///
/// It follows its command when the list changes, and goes to the first one that
/// can be chosen when there is no [highlight].
int highlightedIndex(List<CommandOption> options, CommandOption? highlight) {
  if (highlight != null) {
    // Commands without an id can share a key: the position comes first.
    final int index = highlight.index;
    final bool isInPlace =
        index < options.length && options[index].isSameAs(highlight);
    final int moved = isInPlace
        ? index
        : options.indexWhere(highlight.isSameAs);
    final int place = moved < 0 ? index : moved;
    if (place < options.length && !options[place].command.disabled) {
      return place;
    }
  }
  return options.indexWhere((CommandOption option) => !option.command.disabled);
}

/// Position of the command that a [step] from [index] highlights, among the
/// ones that can be chosen, or -1. A step of one goes around the ends of the
/// list, a larger one stops there.
int moveHighlight(List<CommandOption> options, int index, int step) {
  final List<int> enabled = <int>[
    for (final CommandOption option in options)
      if (!option.command.disabled) option.index,
  ];
  if (enabled.isEmpty) return -1;
  final int place = enabled.indexOf(index);
  if (place < 0) return step > 0 ? enabled.first : enabled.last;
  final int next = place + step;
  return enabled[step.abs() == 1
      ? next % enabled.length
      : next.clamp(0, enabled.length - 1)];
}

/// Text of the list without commands.
String noCommandsText(String query, OhmyuiCommandPaletteMessages texts) {
  final String text = query.trim();
  return text == ''
      ? texts.empty
      : interpolate(texts.noResults, <String, Object>{'query': text});
}

/// Text that says how many commands the list shows, for screen readers.
String commandCountText(
  int count,
  String query,
  OhmyuiCommandPaletteMessages texts,
) => switch (count) {
  0 => noCommandsText(query, texts),
  1 => texts.resultsOne,
  _ => interpolate(texts.results, <String, Object>{'count': count}),
};
