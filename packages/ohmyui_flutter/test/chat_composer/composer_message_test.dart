// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file composer_message_test.dart
// @description Unit tests of the message being written: the count of its
// characters and whether it can be sent.

import 'package:flutter_test/flutter_test.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';
import 'package:ohmyui_flutter/src/chat_composer/composer_message.dart';

void main() {
  test('should count from 80% of the limit', () {
    expect(composerCount('Hello', 10).isVisible, isFalse);
    expect(composerCount('Hello yo', 10), (
      isVisible: true,
      remaining: 2,
      isTooLong: false,
    ));
    expect(composerCount('Hello you all', 10).isTooLong, isTrue);
    // An emoji is one character.
    expect(composerCount('🙂🙂🙂🙂🙂🙂🙂👍🏽', 10).remaining, 2);
    expect(composerCount('Hello', null).isVisible, isFalse);
  });

  test('should say how many characters are left or too many', () {
    String textOf(String text) => composerCountText(
      composerCount(text, 10),
      OhmyuiMessages.en.chatComposer,
    );
    expect(textOf('Hello'), '');
    expect(textOf('Hello yo'), '2 characters left');
    expect(textOf('Hello you'), '1 character left');
    expect(textOf('Hello you a'), '1 character too many');
    expect(textOf('Hello you all'), '3 characters too many');
  });

  test('should send a text or a file, within the limit', () {
    OhmyuiChatComposerAttachment file(OhmyuiFileUploadStatus status) =>
        OhmyuiChatComposerAttachment(
          file: const OhmyuiFile(name: 'notes.pdf', size: 1000),
          status: status,
        );
    const List<OhmyuiChatComposerAttachment> none =
        <OhmyuiChatComposerAttachment>[];
    expect(canSendMessage('Hello', none, null), isTrue);
    expect(canSendMessage(' \n', none, null), isFalse);
    expect(canSendMessage('Hello', none, 4), isFalse);
    expect(
      canSendMessage('', <OhmyuiChatComposerAttachment>[file(.done)], null),
      isTrue,
    );
    expect(
      canSendMessage('Hello', <OhmyuiChatComposerAttachment>[
        file(.uploading),
      ], null),
      isFalse,
    );
  });
}
