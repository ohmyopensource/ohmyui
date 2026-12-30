// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file conversation_text.dart
// @description Texts of a conversation in a list of chats: the time of the last
// message, shorter as it gets older, and the number of the unread messages.

import '../calendar/calendar_dates.dart';
import '../calendar/date_language.dart';
import '../i18n/interpolate.dart';
import '../i18n/messages.dart';

/// Time of the last message: its [clock] today, "Yesterday", the day of the
/// week in the last week, then the date, with its year when it is not the one of
/// [now].
String conversationTime(
  DateTime time,
  DateTime now, {
  required String clock,
  required OhmyuiConversationItemMessages texts,
  required String language,
}) {
  final DateTime day = dateOnly(time.toLocal());
  final DateTime today = dateOnly(now.toLocal());
  if (!day.isBefore(today)) return clock;
  if (day == addDays(today, -1)) return texts.yesterday;
  final DateLanguage dates = DateLanguage.of(language);
  return day.isAfter(addDays(today, -7))
      ? dates.shortWeekdayName(day)
      : dates.shortLabel(day, hasYear: day.year != today.year);
}

/// Number of the unread messages for screen readers, empty without any.
String unreadText(int count, OhmyuiConversationItemMessages texts) =>
    switch (count) {
      < 1 => '',
      1 => texts.unreadOne,
      _ => interpolate(texts.unreadMany, <String, Object>{'count': count}),
    };
