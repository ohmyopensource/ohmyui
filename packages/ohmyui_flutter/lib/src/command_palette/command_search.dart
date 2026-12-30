// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file command_search.dart
// @description Search of the command palette: the commands at every level with
// the ones that lead to them, the score of a command for the text that the user
// types, and the part of its label in bold.

import '../listbox/listbox.dart';
import 'command.dart';

/// A command, with the commands that lead to it from the first page.
typedef CommandEntry = ({OhmyuiCommand command, List<OhmyuiCommand> path});

/// Points lost for each level below the page, so that its own commands win.
const int _depthCost = 5;

final RegExp _spaces = RegExp(r'\s+');
final RegExp _separators = RegExp(r'[^\p{L}\p{N}]+', unicode: true);

/// Commands under some [commands], at every level, each after the one that
/// leads to it. The [path] leads to the first ones.
List<CommandEntry> flattenCommands(
  List<OhmyuiCommand> commands, [
  List<OhmyuiCommand> path = const <OhmyuiCommand>[],
]) => <CommandEntry>[
  for (final OhmyuiCommand command in commands) ...<CommandEntry>[
    (command: command, path: path),
    if (command.children case final List<OhmyuiCommand> children)
      ...flattenCommands(children, <OhmyuiCommand>[...path, command]),
  ],
];

/// Score of a [command] for the text that the user typed, higher for a better
/// match, or 0 when it does not match.
///
/// From the best: the whole label, the start of the label, the start of a word,
/// the label that contains the text, a keyword, every word in the label, then
/// every word in the label or at the start of a word of the keywords, of the
/// description or of the [trail], the labels of the commands between the page
/// and this one. Each of them costs some points.
int commandScore(OhmyuiCommand command, List<String> trail, String query) {
  final String text = foldText(query.trim());
  if (text == '') return 1;
  final String label = foldText(command.label);
  final List<String> keywords = <String>[
    for (final String keyword in command.keywords) foldText(keyword),
  ];
  final List<String> words = text.split(_spaces);
  // Outside the label, the words count only at the start of a word.
  late final String context = _spaced(
    <String>[
      label,
      ...keywords,
      foldText(command.description),
      for (final String step in trail) foldText(step),
    ].join(' '),
  );

  final int score;
  if (label == text) {
    score = 100;
  } else if (label.startsWith(text)) {
    score = 90;
  } else if (_spaced(label).contains(_spaced(text))) {
    score = 80;
  } else if (label.contains(text)) {
    score = 70;
  } else if (keywords.any((String keyword) => keyword.startsWith(text))) {
    score = 60;
  } else if (words.every(label.contains)) {
    score = 50;
  } else if (words.every(
    (String word) => label.contains(word) || context.contains(_spaced(word)),
  )) {
    score = 30;
  } else {
    return 0;
  }
  return score - trail.length * _depthCost;
}

/// Parts of a [label] around the text that the user typed, or else around its
/// first word that the label has.
List<LabelPart> highlightLabel(String label, String query) {
  final String text = query.trim();
  for (final String term in <String>[text, ...text.split(_spaces)]) {
    if (matchRange(label, term) != null) return splitMatch(label, term);
  }
  return <LabelPart>[(text: label, isMatch: false)];
}

/// A text with a space before it, and one in place of every other character
/// that is not a letter or a digit.
String _spaced(String text) => ' ${text.replaceAll(_separators, ' ')}';
