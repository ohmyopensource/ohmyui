// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file typed_letters.dart
// @description Letters that the user types to go to the item of a list that
// starts with them.

import 'package:flutter/services.dart';

/// Letters typed one after the other, without a pause.
class TypedLetters {
  /// Pause after which the letters start again.
  static const Duration _pause = Duration(milliseconds: 500);

  String _letters = '';
  Duration _lastAt = Duration.zero;

  /// The letters with the one of [event], or null when its key does not write a
  /// letter. A space is a letter only after another one: alone it presses the
  /// item.
  String? add(KeyEvent event) {
    final HardwareKeyboard keyboard = HardwareKeyboard.instance;
    final String letter = event.character ?? '';
    final bool goesOn = _letters != '' && event.timeStamp - _lastAt < _pause;
    if (event is KeyUpEvent ||
        letter == '' ||
        letter.codeUnitAt(0) < 0x20 ||
        letter.codeUnitAt(0) == 0x7F ||
        (letter == ' ' && !goesOn) ||
        keyboard.isControlPressed ||
        keyboard.isMetaPressed ||
        keyboard.isAltPressed) {
      return null;
    }
    _lastAt = event.timeStamp;
    return _letters = goesOn ? _letters + letter : letter;
  }
}
