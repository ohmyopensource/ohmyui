// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file reaction_list.dart
// @description Emoji reactions to a message or a post: the ones shown, their
// counts, the button reached with Tab and the moves with the keys.

import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';

import '../number_input/number_text.dart';
import '../utils/wrap_index.dart';

/// Reactions of the people with an emoji.
@immutable
class OhmyuiReaction {
  /// Creates a reaction.
  const OhmyuiReaction({
    required this.emoji,
    required this.count,
    this.reacted = false,
    this.label = '',
  });

  /// The emoji. The ones of a list are all different.
  final String emoji;

  /// Number of people who reacted with it. Under 1 it does not show.
  final int count;

  /// Whether the current user reacted with it.
  final bool reacted;

  /// Who reacted, for the tooltip, such as "Luca, Anna and you".
  final String label;
}

/// Reaction that had the focus last: its position, and its emoji, or null for
/// the button that adds one.
typedef ActiveReaction = ({int index, String? emoji});

/// Reactions to show.
List<OhmyuiReaction> shownReactions(List<OhmyuiReaction> reactions) =>
    <OhmyuiReaction>[
      for (final OhmyuiReaction reaction in reactions)
        if (reaction.emoji != '' && reaction.count >= 1) reaction,
    ];

/// Whether the current user reacted with an [emoji].
bool hasReacted(List<OhmyuiReaction> reactions, String emoji) => reactions.any(
  (OhmyuiReaction reaction) => reaction.emoji == emoji && reaction.reacted,
);

/// Units of the large counts in English and in Italian.
const List<(String, String)> _units = <(String, String)>[
  ('K', 'K'),
  ('M', ' Mln'),
  ('B', ' Mld'),
];

/// A [count] in a language, short when it is large: "1.2K".
String reactionCount(int count, String language) {
  num value = count;
  String unit = '';
  int size = 1;
  for (final (String english, String italian) in _units) {
    // Also what becomes 1000 when it is rounded.
    if (value < 1000) break;
    size *= 1000;
    value = roundNumber(count / size, 1);
    unit = language == 'it' ? italian : english;
  }
  return '${formatNumber(value, language: language)}$unit';
}

/// Position of the button reached with Tab: the one that had the focus last,
/// wherever it is now, or the one in its place when it is gone.
int activeReactionIndex(
  ActiveReaction active,
  List<OhmyuiReaction> reactions, {
  required bool canAdd,
}) {
  final (:int index, :String? emoji) = active;
  if (emoji == null && canAdd) return reactions.length;
  final int found = reactions.indexWhere(
    (OhmyuiReaction reaction) => reaction.emoji == emoji,
  );
  return found >= 0
      ? found
      : wrapIndex(index, reactions.length + (canAdd ? 1 : 0), loops: false);
}

/// Position that a key goes to in a row of emoji, from the last one to the first
/// and back, or null when the key does nothing. Up and Down move too when the
/// row [isOnLines].
int? reactionMove(
  KeyEvent event,
  int current,
  int count, {
  required bool isLtr,
  bool isOnLines = false,
}) {
  final HardwareKeyboard keyboard = HardwareKeyboard.instance;
  // Alt and an arrow go back in the pages of a browser.
  if (event is KeyUpEvent ||
      keyboard.isAltPressed ||
      keyboard.isControlPressed ||
      keyboard.isMetaPressed) {
    return null;
  }
  final int forward = isLtr ? 1 : -1;
  final int? target = switch (event.logicalKey) {
    LogicalKeyboardKey.arrowLeft => current - forward,
    LogicalKeyboardKey.arrowRight => current + forward,
    LogicalKeyboardKey.arrowUp when isOnLines => current - 1,
    LogicalKeyboardKey.arrowDown when isOnLines => current + 1,
    LogicalKeyboardKey.home => 0,
    LogicalKeyboardKey.end => count - 1,
    _ => null,
  };
  return target == null ? null : wrapIndex(target, count, loops: true);
}
