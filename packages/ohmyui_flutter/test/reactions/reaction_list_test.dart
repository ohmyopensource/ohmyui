// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file reaction_list_test.dart
// @description Unit tests of the reactions: the ones shown, the counts and the
// button reached with Tab.

import 'package:flutter_test/flutter_test.dart';
import 'package:ohmyui_flutter/src/reactions/reaction_list.dart';

const OhmyuiReaction _thumb = OhmyuiReaction(
  emoji: '👍',
  count: 3,
  reacted: true,
);
const OhmyuiReaction _party = OhmyuiReaction(emoji: '🎉', count: 1);

void main() {
  const List<OhmyuiReaction> reactions = <OhmyuiReaction>[_thumb, _party];

  test('should skip the reactions without people or emoji', () {
    expect(
      shownReactions(const <OhmyuiReaction>[
        _thumb,
        OhmyuiReaction(emoji: '😂', count: 0),
        OhmyuiReaction(emoji: '', count: 2),
        _party,
      ]),
      reactions,
    );
  });

  test('should know the emoji of the user', () {
    expect(hasReacted(reactions, '👍'), isTrue);
    expect(hasReacted(reactions, '🎉'), isFalse);
    expect(hasReacted(reactions, '🚀'), isFalse);
  });

  test('should write large counts short in each language', () {
    expect(reactionCount(999, 'en'), '999');
    expect(reactionCount(1000, 'en'), '1K');
    expect(reactionCount(1240, 'en'), '1.2K');
    expect(reactionCount(123456, 'en'), '123.5K');
    // Not "1000K".
    expect(reactionCount(999999, 'en'), '1M');
    expect(reactionCount(1240, 'it'), '1,2K');
    expect(reactionCount(2500000, 'it'), '2,5 Mln');
  });

  test('should follow the button that had the focus', () {
    int indexOf(
      ActiveReaction active,
      List<OhmyuiReaction> reactions, {
      bool canAdd = true,
    }) => activeReactionIndex(active, reactions, canAdd: canAdd);

    const ActiveReaction party = (index: 1, emoji: '🎉');
    expect(indexOf(party, reactions), 1);
    expect(indexOf(party, <OhmyuiReaction>[_party]), 0);
    // The one in its place when it is gone.
    expect(indexOf(party, <OhmyuiReaction>[_thumb]), 1);
    expect(indexOf(party, <OhmyuiReaction>[_thumb], canAdd: false), 0);
    expect(indexOf(party, <OhmyuiReaction>[], canAdd: false), 0);
    // The button that adds a reaction is always after the others.
    const ActiveReaction add = (index: 1, emoji: null);
    expect(indexOf(add, reactions), 2);
    expect(indexOf(add, reactions, canAdd: false), 1);
  });
}
