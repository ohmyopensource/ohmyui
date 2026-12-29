// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file typed_letters_test.dart
// @description Unit tests of the letters that go to an item of a list.

import 'package:flutter/services.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:ohmyui_flutter/src/listbox/typed_letters.dart';

void main() {
  KeyEvent press(String? character, {int at = 0}) => KeyDownEvent(
    physicalKey: PhysicalKeyboardKey.keyA,
    logicalKey: LogicalKeyboardKey.keyA,
    character: character,
    timeStamp: Duration(milliseconds: at),
  );

  testWidgets('should join the letters without a pause', (
    WidgetTester tester,
  ) async {
    final TypedLetters letters = TypedLetters();
    expect(letters.add(press('r', at: 1000)), 'r');
    expect(letters.add(press('o', at: 1200)), 'ro');
    expect(letters.add(press(' ', at: 1400)), 'ro ');
    expect(letters.add(press('m', at: 2000)), 'm');
  });

  testWidgets('should leave the other keys, and a space alone', (
    WidgetTester tester,
  ) async {
    final TypedLetters letters = TypedLetters();
    expect(letters.add(press(null)), isNull);
    expect(letters.add(press(' ')), isNull);
    expect(letters.add(press('\t')), isNull);
    expect(letters.add(press('a', at: 100)), 'a');
    expect(letters.add(press(' ', at: 900)), isNull);
  });
}
