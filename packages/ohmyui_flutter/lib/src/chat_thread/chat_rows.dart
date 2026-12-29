// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file chat_rows.dart
// @description Rows of a conversation: the messages with their place in the
// group of their author, the separators of the days and of the new messages, and
// the texts of the separators, of the button that goes to the end and of the
// messages that arrive.

import 'package:flutter/foundation.dart';

import '../calendar/calendar_dates.dart';
import '../calendar/date_language.dart';
import '../chat_message/message_data.dart';
import '../i18n/interpolate.dart';
import '../i18n/messages.dart';
import 'thread_message.dart';

/// Key of the row of a message.
typedef MessageKey = ({Object message});

/// Row of a thread.
@immutable
sealed class ChatRow {
  const ChatRow(this.key);

  /// Key of the row, different for each one.
  final Object key;
}

/// Space before the first message, with the spinner of the older ones.
class StartRow extends ChatRow {
  /// Creates the space.
  const StartRow() : super(StartRow);
}

/// Space after the last message.
class EndRow extends ChatRow {
  /// Creates the space.
  const EndRow() : super(EndRow);
}

/// Separator before the messages of a day.
class DayRow extends ChatRow {
  /// Creates the separator before a message.
  const DayRow(this.day, {required Object before}) : super((day: before));

  /// The day, without a time.
  final DateTime day;
}

/// Separator before the messages that the user has not read.
class UnreadRow extends ChatRow {
  /// Creates the separator.
  const UnreadRow() : super(UnreadRow);
}

/// A message.
class MessageRow extends ChatRow {
  /// Creates the row of a message.
  MessageRow(this.message, this.position) : super((message: message.id));

  /// The message.
  final OhmyuiChatThreadMessage message;

  /// Place of the message in the group of its author.
  final OhmyuiChatGroupPosition position;
}

/// Rows of a thread: a separator before the first message of each day and before
/// the one with the key [unreadFrom], and each message with its place in the
/// group of its author.
///
/// The messages of an author join when they follow each other within
/// [groupWithin], without a separator between them.
List<ChatRow> chatRows(
  List<OhmyuiChatThreadMessage> messages, {
  required Object? unreadFrom,
  required Duration groupWithin,
}) {
  final List<DateTime> days = <DateTime>[
    for (final OhmyuiChatThreadMessage message in messages)
      dateOnly(message.time.toLocal()),
  ];
  bool startsDay(int index) => index == 0 || days[index] != days[index - 1];
  bool startsUnread(int index) =>
      unreadFrom != null && messages[index].id == unreadFrom;
  // Whether the message at an index goes on with the group of the one before it.
  bool joins(int index) {
    if (index == 0 || index == messages.length) return false;
    if (startsDay(index) || startsUnread(index)) return false;
    final OhmyuiChatThreadMessage before = messages[index - 1];
    final OhmyuiChatThreadMessage message = messages[index];
    return _authorOf(message) == _authorOf(before) &&
        message.time.difference(before.time) <= groupWithin;
  }

  return <ChatRow>[
    const StartRow(),
    for (final (int index, OhmyuiChatThreadMessage message)
        in messages.indexed) ...<ChatRow>[
      if (startsDay(index)) DayRow(days[index], before: message.id),
      if (startsUnread(index)) const UnreadRow(),
      MessageRow(message, switch ((joins(index), joins(index + 1))) {
        (false, false) => OhmyuiChatGroupPosition.single,
        (false, true) => OhmyuiChatGroupPosition.first,
        (true, true) => OhmyuiChatGroupPosition.middle,
        (true, false) => OhmyuiChatGroupPosition.last,
      }),
    ],
    const EndRow(),
  ];
}

/// Key of the author of a message: all the ones of the user have the same.
Object? _authorOf(OhmyuiChatThreadMessage message) =>
    isIncoming(message) ? (message.authorId ?? message.author,) : null;

/// Whether someone else wrote a message.
bool isIncoming(OhmyuiChatThreadMessage message) =>
    message.direction == OhmyuiChatMessageDirection.incoming;

/// Text of the separator of a [day]: "Today", "Yesterday", the day of the week
/// in the last week, then the date, with its year when it is not the one of
/// [now].
String dayText(
  DateTime day,
  DateTime now,
  OhmyuiChatThreadMessages texts,
  String language,
) {
  final DateTime today = dateOnly(now.toLocal());
  if (day == today) return texts.today;
  if (day == addDays(today, -1)) return texts.yesterday;
  final DateLanguage dates = DateLanguage.of(language);
  return day.isBefore(today) && day.isAfter(addDays(today, -7))
      ? dates.weekdayName(day)
      : dates.longLabel(day, hasYear: day.year != today.year);
}

/// Name of the button that goes to the end, with the number of messages that
/// arrived since the user left it.
String endText(int unseen, OhmyuiChatThreadMessages texts) => switch (unseen) {
  0 => texts.jump,
  1 => texts.jumpOne,
  _ => interpolate(texts.jumpMany, <String, Object>{'count': unseen}),
};

/// Text that screen readers read when some [messages] arrive.
String arrivalText(Iterable<OhmyuiChatThreadMessage> messages) => <String>[
  for (final OhmyuiChatThreadMessage message in messages)
    <String>[
      message.author,
      if (message.text != '')
        message.text
      else
        for (final OhmyuiChatAttachment file in message.attachments) file.name,
    ].where((String part) => part != '').join(': '),
].join('\n');
