// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file dial_keys_test.dart
// @description Unit tests of the keys of a speed dial: the arrows on each side
// of the button, the disabled actions, the button, Home and End.

import 'package:flutter/services.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:ohmyui_flutter/src/speed_dial/dial_keys.dart';
import 'package:ohmyui_flutter/src/utils/overlay_fit.dart';

/// Move of a key, in a speed dial that opens up with the second action
/// disabled.
int? _move(
  LogicalKeyboardKey key, {
  OverlaySide side = OverlaySide.top,
  List<bool> disabled = const <bool>[false, true, false],
  int current = 0,
}) => dialKeyMove(key, side: side, disabled: disabled, current: current);

void main() {
  test('should start from the first action that can be chosen', () {
    expect(firstDialAction(<bool>[true, false, false]), 1);
    expect(firstDialAction(<bool>[true, true]), -1);
    expect(firstDialAction(<bool>[]), -1);
  });

  test('should move away from the button and stop at the last action', () {
    expect(_move(LogicalKeyboardKey.arrowUp, current: -1), 0);
    expect(_move(LogicalKeyboardKey.arrowUp), 2);
    expect(_move(LogicalKeyboardKey.arrowUp, current: 2), 2);
  });

  test('should move back up to the button', () {
    expect(_move(LogicalKeyboardKey.arrowDown, current: 2), 0);
    expect(_move(LogicalKeyboardKey.arrowDown), -1);
  });

  test('should go to the first and to the last action', () {
    expect(_move(LogicalKeyboardKey.home, current: 2), 0);
    expect(_move(LogicalKeyboardKey.end), 2);
    expect(
      _move(LogicalKeyboardKey.end, disabled: <bool>[false, false, true]),
      1,
    );
  });

  test('should only open from the button', () {
    for (final LogicalKeyboardKey key in <LogicalKeyboardKey>[
      LogicalKeyboardKey.arrowDown,
      LogicalKeyboardKey.arrowLeft,
      LogicalKeyboardKey.home,
      LogicalKeyboardKey.end,
      LogicalKeyboardKey.keyA,
    ]) {
      expect(_move(key, current: -1), isNull);
    }
  });

  test('should ignore the other keys', () {
    expect(_move(LogicalKeyboardKey.arrowLeft), isNull);
    expect(_move(LogicalKeyboardKey.enter), isNull);
  });

  test('should follow the side of the actions', () {
    expect(_move(LogicalKeyboardKey.arrowDown, side: OverlaySide.bottom), 2);
    expect(_move(LogicalKeyboardKey.arrowLeft, side: OverlaySide.left), 2);
    expect(_move(LogicalKeyboardKey.arrowRight, side: OverlaySide.left), -1);
    expect(_move(LogicalKeyboardKey.arrowRight, side: OverlaySide.right), 2);
  });
}
