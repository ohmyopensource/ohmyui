// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file composer_message.dart
// @description Message being written: the count of its characters near the
// limit, whether it can be sent, and the keys that send it or cancel the reply.

import 'dart:math' as math;

import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';

import '../file_upload/upload_file.dart';
import '../i18n/interpolate.dart';
import '../i18n/messages.dart';
import 'composer_data.dart';

/// Characters of a message against its limit.
typedef ComposerCount = ({bool isVisible, int remaining, bool isTooLong});

/// What a key does in the field of a message.
enum ComposerKey {
  /// Sends the message.
  send,

  /// Cancels the reply or the edit.
  cancel,
}

/// Part of the limit after which the count shows.
const double _countFrom = 0.8;

/// Counts the characters of a [text] against its limit, or against none when
/// [maxLength] is null.
ComposerCount composerCount(String text, int? maxLength) {
  if (maxLength == null) {
    return (isVisible: false, remaining: 0, isTooLong: false);
  }
  final int length = text.characters.length;
  return (
    isVisible: length >= math.max(1, maxLength * _countFrom),
    remaining: maxLength - length,
    isTooLong: length > maxLength,
  );
}

/// Words of a [count] for screen readers, empty while it does not show.
String composerCountText(
  ComposerCount count,
  OhmyuiChatComposerMessages texts,
) {
  if (!count.isVisible) return '';
  final int number = count.remaining.abs();
  if (number == 1) {
    return count.isTooLong ? texts.charactersOverOne : texts.charactersLeftOne;
  }
  return interpolate(
    count.isTooLong ? texts.charactersOver : texts.charactersLeft,
    <String, Object>{'count': number},
  );
}

/// Whether a message can be sent: it has a [text] or a file, it is within its
/// limit and no file is uploading.
bool canSendMessage(
  String text,
  List<OhmyuiChatComposerAttachment> attachments,
  int? maxLength,
) =>
    (text.trim() != '' || attachments.isNotEmpty) &&
    !composerCount(text, maxLength).isTooLong &&
    attachments.every(
      (OhmyuiChatComposerAttachment attachment) =>
          attachment.status != OhmyuiFileUploadStatus.uploading,
    );

/// What a key does, or null when it writes. Enter sends with [sendsOnEnter], and
/// Ctrl or Command with Enter always.
ComposerKey? composerKeyOf(KeyEvent event, {required bool sendsOnEnter}) {
  final HardwareKeyboard keyboard = HardwareKeyboard.instance;
  switch (event.logicalKey) {
    case LogicalKeyboardKey.escape:
      return ComposerKey.cancel;
    case LogicalKeyboardKey.enter || LogicalKeyboardKey.numpadEnter:
      final bool sends =
          keyboard.isControlPressed ||
          keyboard.isMetaPressed ||
          (sendsOnEnter && !keyboard.isShiftPressed && !keyboard.isAltPressed);
      return sends ? ComposerKey.send : null;
    default:
      return null;
  }
}
