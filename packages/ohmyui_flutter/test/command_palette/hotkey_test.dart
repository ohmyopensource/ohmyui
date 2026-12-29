// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file hotkey_test.dart
// @description Unit tests of the shortcut of the command palette: its text, the
// key presses that match it on every keyboard, the ones that a field keeps, and
// the names of the keys.

import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';
import 'package:ohmyui_flutter/src/command_palette/hotkey.dart';

import '../harness.dart';

const TargetPlatformVariant _windows = TargetPlatformVariant(<TargetPlatform>{
  TargetPlatform.windows,
});

const TargetPlatformVariant _macOS = TargetPlatformVariant(<TargetPlatform>{
  TargetPlatform.macOS,
});

/// Press of a key, by its place on the keyboard and by what it writes.
KeyDownEvent _press(
  LogicalKeyboardKey key,
  PhysicalKeyboardKey place, {
  String? character,
}) => KeyDownEvent(
  logicalKey: key,
  physicalKey: place,
  character: character,
  timeStamp: Duration.zero,
);

/// Whether a key press is a shortcut, while some keys are [held].
Future<bool> _matches(
  WidgetTester tester,
  String shortcut,
  KeyDownEvent event, {
  List<LogicalKeyboardKey> held = const <LogicalKeyboardKey>[],
}) async {
  for (final LogicalKeyboardKey key in held) {
    await tester.sendKeyDownEvent(key);
  }
  final bool result = Hotkey.parse(shortcut)!.matches(event);
  for (final LogicalKeyboardKey key in held) {
    await tester.sendKeyUpEvent(key);
  }
  return result;
}

void main() {
  const List<LogicalKeyboardKey> ctrl = <LogicalKeyboardKey>[
    LogicalKeyboardKey.controlLeft,
  ];
  const List<LogicalKeyboardKey> shift = <LogicalKeyboardKey>[
    LogicalKeyboardKey.shiftLeft,
  ];
  final KeyDownEvent k = _press(.keyK, .keyK, character: 'k');

  test('should split the keys of a text', () {
    expect(splitKeys('Ctrl+Shift+P'), <String>['Ctrl', 'Shift', 'P']);
    expect(splitKeys('Ctrl++'), <String>['Ctrl', '+']);
    expect(splitKeys(''), isEmpty);
  });

  testWidgets('should name the keys as the device does', (
    WidgetTester tester,
  ) async {
    expect(OhmyuiCommandPalette.hotkeyKeys(), <String>['Ctrl', 'K']);
    expect(OhmyuiCommandPalette.hotkeyKeys('Mod+Shift+F2'), <String>[
      'Ctrl',
      'Shift',
      'F2',
    ]);
    expect(OhmyuiCommandPalette.hotkeyKeys('ctrl+space'), <String>[
      'Ctrl',
      'Space',
    ]);
    expect(OhmyuiCommandPalette.hotkeyKeys(''), isEmpty);
    expect(Hotkey.parse(null), isNull);
  }, variant: _windows);

  testWidgets('should use the keys of Apple devices', (
    WidgetTester tester,
  ) async {
    expect(OhmyuiCommandPalette.hotkeyKeys('mod+shift+k'), <String>[
      '⇧',
      '⌘',
      'K',
    ]);
    expect(
      await _matches(
        tester,
        'mod+k',
        k,
        held: <LogicalKeyboardKey>[LogicalKeyboardKey.metaLeft],
      ),
      isTrue,
    );
    expect(await _matches(tester, 'mod+k', k, held: ctrl), isFalse);
  }, variant: _macOS);

  testWidgets('should match a key press with exactly its keys', (
    WidgetTester tester,
  ) async {
    expect(await _matches(tester, 'mod+k', k, held: ctrl), isTrue);
    expect(await _matches(tester, 'mod+k', k), isFalse);
    expect(
      await _matches(
        tester,
        'mod+k',
        k,
        held: <LogicalKeyboardKey>[...ctrl, ...shift],
      ),
      isFalse,
    );
    expect(
      await _matches(
        tester,
        'ctrl+space',
        _press(.space, .space, character: ' '),
        held: ctrl,
      ),
      isTrue,
    );
    expect(await _matches(tester, 'f2', _press(.f2, .f2)), isTrue);
  }, variant: _windows);

  testWidgets('should match on every keyboard', (WidgetTester tester) async {
    // Another alphabet: the letter counts by its place.
    const LogicalKeyboardKey cyrillic = LogicalKeyboardKey(0x43B);
    expect(
      await _matches(tester, 'mod+k', _press(cyrillic, .keyK), held: ctrl),
      isTrue,
    );
    // Another place for the same letters: the place does not count.
    expect(
      await _matches(tester, 'mod+z', _press(.keyZ, .keyY), held: ctrl),
      isTrue,
    );
    expect(
      await _matches(tester, 'mod+z', _press(.keyY, .keyZ), held: ctrl),
      isFalse,
    );
    // A symbol that needs Shift on some keyboards.
    final KeyDownEvent slash = _press(.digit7, .digit7, character: '/');
    expect(await _matches(tester, '/', slash, held: shift), isTrue);
    expect(await _matches(tester, '/', slash, held: ctrl), isFalse);
  }, variant: _windows);

  testWidgets('should leave the characters to the fields', (
    WidgetTester tester,
  ) async {
    final KeyDownEvent slash = _press(.slash, .slash, character: '/');
    expect(Hotkey.parse('/')!.follows(slash), isTrue);
    await pumpInApp(tester, const OhmyuiInput(label: 'Name'));
    await tester.showKeyboard(find.byType(EditableText));
    await tester.pump();
    expect(Hotkey.parse('/')!.follows(slash), isFalse);
    expect(Hotkey.parse('f2')!.follows(_press(.f2, .f2)), isTrue);
    await tester.sendKeyDownEvent(.controlLeft);
    expect(Hotkey.parse('mod+k')!.follows(k), isTrue);
    expect(
      Hotkey.parse('mod+k')!.follows(
        const KeyRepeatEvent(
          logicalKey: LogicalKeyboardKey.keyK,
          physicalKey: PhysicalKeyboardKey.keyK,
          timeStamp: Duration.zero,
        ),
      ),
      isFalse,
    );
    await tester.sendKeyUpEvent(.controlLeft);
  }, variant: _windows);
}
