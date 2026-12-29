// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file conversation_text_test.dart
// @description Unit tests of the texts of a conversation in a list of chats: the
// time of the last message and the number of the unread messages.

import 'package:flutter_test/flutter_test.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';
import 'package:ohmyui_flutter/src/conversation_item/conversation_text.dart';

void main() {
  test('should write a time shorter as it gets older', () {
    String textOf(int daysAgo, {int hour = 15, String language = 'en'}) =>
        conversationTime(
          DateTime(2026, 12, 5 - daysAgo, hour),
          DateTime(2026, 12, 5, 15),
          clock: 'clock',
          texts: (language == 'it' ? OhmyuiMessages.it : OhmyuiMessages.en)
              .conversationItem,
          language: language,
        );
    expect(textOf(0, hour: 13), 'clock');
    expect(textOf(0, hour: 18), 'clock');
    expect(textOf(1, hour: 23), 'Yesterday');
    expect(textOf(2, hour: 1), 'Thu');
    expect(textOf(6, hour: 1), 'Sun');
    expect(textOf(7, hour: 23), 'Nov 28');
    expect(textOf(400), 'Oct 31, 2025');
    expect(textOf(1, language: 'it'), 'Ieri');
    expect(textOf(2, language: 'it'), 'Gio');
    expect(textOf(7, language: 'it'), '28 nov');
  });

  test('should count the unread messages', () {
    final OhmyuiConversationItemMessages texts =
        OhmyuiMessages.en.conversationItem;
    expect(unreadText(0, texts), '');
    expect(unreadText(1, texts), '1 unread message');
    expect(unreadText(12, texts), '12 unread messages');
  });
}
