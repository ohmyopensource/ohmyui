// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file chat_rows_test.dart
// @description Unit tests of the rows of a conversation: the groups of an
// author, the separators of the days and of the new messages, and the texts.

import 'package:flutter_test/flutter_test.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';
import 'package:ohmyui_flutter/src/chat_thread/chat_rows.dart';

final DateTime _now = DateTime(2026, 12, 5, 12);

/// A message some [minutes] before now.
OhmyuiChatThreadMessage _message(
  int id,
  int minutes, {
  String author = 'Anna',
  Object? authorId,
  OhmyuiChatMessageDirection direction = .incoming,
}) => OhmyuiChatThreadMessage(
  id: id,
  time: _now.subtract(Duration(minutes: minutes)),
  author: author,
  authorId: authorId,
  direction: direction,
);

/// The place of each message, and the kind of each separator.
List<String> _shapeOf(
  List<OhmyuiChatThreadMessage> messages, {
  Object? unreadFrom,
}) => <String>[
  for (final ChatRow row in chatRows(
    messages,
    unreadFrom: unreadFrom,
    groupWithin: const Duration(minutes: 5),
  ))
    ?switch (row) {
      StartRow() || EndRow() => null,
      DayRow() => 'day',
      UnreadRow() => 'unread',
      MessageRow(:final OhmyuiChatGroupPosition position) => position.name,
    },
];

void main() {
  group('chatRows', () {
    test('should group the messages of an author close in time', () {
      expect(
        _shapeOf(<OhmyuiChatThreadMessage>[
          _message(1, 30),
          _message(2, 29),
          _message(3, 28),
          _message(4, 10),
          _message(5, 9, author: 'Luca'),
          _message(6, 8, direction: .outgoing),
          _message(7, 7, author: 'Me', direction: .outgoing),
        ]),
        <String>[
          'day',
          'first',
          'middle',
          'last',
          'single',
          'single',
          'first',
          'last',
        ],
      );
    });

    test('should tell apart two people with the same name', () {
      expect(
        _shapeOf(<OhmyuiChatThreadMessage>[
          _message(1, 3, authorId: 1),
          _message(2, 2, authorId: 2),
        ]),
        <String>['day', 'single', 'single'],
      );
    });

    test('should separate the days and the first message not read', () {
      expect(
        _shapeOf(<OhmyuiChatThreadMessage>[
          _message(1, 26 * 60),
          _message(2, 25 * 60),
          _message(3, 2),
          _message(4, 1),
        ], unreadFrom: 4),
        <String>[
          'day',
          'single',
          'single',
          'day',
          'single',
          'unread',
          'single',
        ],
      );
    });

    test('should have different keys also when the times go back', () {
      final List<ChatRow> rows = chatRows(
        <OhmyuiChatThreadMessage>[
          _message(1, 26 * 60),
          _message(2, 2),
          _message(3, 25 * 60),
        ],
        unreadFrom: null,
        groupWithin: Duration.zero,
      );
      expect(rows, hasLength(8));
      expect(<Object>{for (final ChatRow row in rows) row.key}, hasLength(8));
    });
  });

  test('should write the day, then the weekday, then the date', () {
    String textOf(int daysAgo, {String language = 'en'}) => dayText(
      DateTime(2026, 12, 5 - daysAgo),
      _now,
      (language == 'it' ? OhmyuiMessages.it : OhmyuiMessages.en).chatThread,
      language,
    );
    expect(textOf(0), 'Today');
    expect(textOf(1), 'Yesterday');
    expect(textOf(3), 'Wednesday');
    expect(textOf(6), 'Sunday');
    expect(textOf(7), 'November 28');
    expect(textOf(400), 'October 31, 2025');
    expect(textOf(-1), 'December 6');
    expect(textOf(3, language: 'it'), 'Mercoledì');
    expect(textOf(7, language: 'it'), '28 novembre');
  });

  test('should count the messages not seen yet', () {
    final OhmyuiChatThreadMessages texts = OhmyuiMessages.en.chatThread;
    expect(endText(0, texts), 'Go to the latest message');
    expect(endText(1, texts), 'Go to the latest messages, 1 new');
    expect(endText(4, texts), 'Go to the latest messages, 4 new');
  });

  test('should write the messages that arrive', () {
    expect(
      arrivalText(<OhmyuiChatThreadMessage>[
        OhmyuiChatThreadMessage(id: 1, time: _now, author: 'Anna', text: 'Hi'),
        OhmyuiChatThreadMessage(
          id: 2,
          time: _now,
          author: 'Luca',
          attachments: const <OhmyuiChatAttachment>[
            OhmyuiChatAttachment(name: 'notes.pdf'),
          ],
        ),
      ]),
      'Anna: Hi\nLuca: notes.pdf',
    );
  });
}
