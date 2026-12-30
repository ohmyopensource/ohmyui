// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file hotkey.dart
// @description Keyboard shortcut of the command palette: the text of a shortcut
// such as `mod+k`, the check of a key press, also while the user writes, and
// the keys shown on the screen, with `mod` as Cmd on Apple devices and Ctrl
// elsewhere.

import 'package:flutter/foundation.dart';
import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';

/// Keys of a text such as `Ctrl+Shift+P`. A final `+` is the plus key.
List<String> splitKeys(String text) => <String>[
  for (final String key in text.split(RegExp(r'\+(?!$)')))
    if (key.trim() != '') key.trim(),
];

/// A keyboard shortcut.
@immutable
class Hotkey {
  const Hotkey._({
    required this.ctrl,
    required this.meta,
    required this.alt,
    required this.shift,
    required this.key,
  });

  /// A letter or a digit without accents.
  static final RegExp _plainKey = RegExp(r'^[a-z0-9]$');

  /// A character that is not a letter or a digit.
  static final RegExp _symbol = RegExp(r'^[^\p{L}\p{N}\s]$', unicode: true);

  static final RegExp _functionKey = RegExp(r'^f\d+$');

  static bool get _isApple => switch (defaultTargetPlatform) {
    TargetPlatform.iOS || TargetPlatform.macOS => true,
    _ => false,
  };

  /// Whether Ctrl is held.
  final bool ctrl;

  /// Whether Cmd, or the Windows key, is held.
  final bool meta;

  /// Whether Alt, or Option, is held.
  final bool alt;

  /// Whether Shift is held.
  final bool shift;

  /// The key in lower case, such as `k`, `/` or `f2`.
  final String key;

  /// The shortcut of a [text] such as `mod+k`, `ctrl+shift+p` or `/`, or null
  /// for an empty one.
  static Hotkey? parse(String? text) {
    final List<String> parts = splitKeys((text ?? '').toLowerCase());
    if (parts.isEmpty) return null;
    final Set<String> held = <String>{
      for (final String part in parts.take(parts.length - 1))
        switch (part) {
          'mod' => _isApple ? 'meta' : 'ctrl',
          'control' => 'ctrl',
          'cmd' => 'meta',
          'option' => 'alt',
          _ => part,
        },
    };
    return Hotkey._(
      ctrl: held.contains('ctrl'),
      meta: held.contains('meta'),
      alt: held.contains('alt'),
      shift: held.contains('shift'),
      key: parts.last,
    );
  }

  /// Whether a key press is the shortcut to follow: the key is not held down,
  /// and a shortcut without Ctrl, Cmd or Alt, such as `/`, is not a character
  /// that the user writes in a field.
  bool follows(KeyEvent event) {
    if (event is! KeyDownEvent || !matches(event)) return false;
    return ctrl || meta || alt || _functionKey.hasMatch(key) || !_isWriting;
  }

  /// Whether a key press is the shortcut, with exactly its modifier keys.
  ///
  /// A symbol such as `/` matches with or without Shift, which some keyboards
  /// need to write it. A letter or a digit also matches by its place on the
  /// keyboard when the key writes another character, as in another alphabet.
  bool matches(KeyEvent event) {
    final HardwareKeyboard keyboard = HardwareKeyboard.instance;
    if (keyboard.isControlPressed != ctrl ||
        keyboard.isMetaPressed != meta ||
        keyboard.isAltPressed != alt) {
      return false;
    }
    final String pressed = event.logicalKey == LogicalKeyboardKey.space
        ? 'space'
        : event.logicalKey.keyLabel.toLowerCase().replaceAll(' ', '');
    if (_symbol.hasMatch(key)) return event.character == key || pressed == key;
    if (keyboard.isShiftPressed != shift) return false;
    if (pressed == key) return true;
    // Another letter is another shortcut: Ctrl+Z is not Ctrl+Y on a German
    // keyboard, where the two keys change places.
    if (_plainKey.hasMatch(pressed)) return false;
    return event.physicalKey.usbHidUsage == _placeOf(key);
  }

  /// Keys as the device names them: `⌘` and `K` on Apple devices, `Ctrl` and
  /// `K` elsewhere.
  List<String> get names => <String>[
    if (ctrl) _isApple ? '⌃' : 'Ctrl',
    if (alt) _isApple ? '⌥' : 'Alt',
    if (shift) _isApple ? '⇧' : 'Shift',
    if (meta) _isApple ? '⌘' : 'Meta',
    key[0].toUpperCase() + key.substring(1),
  ];

  /// Place of a letter or of a digit on the keyboard.
  static int? _placeOf(String key) {
    if (!_plainKey.hasMatch(key)) return null;
    if (key == '0') return PhysicalKeyboardKey.digit0.usbHidUsage;
    final int code = key.codeUnitAt(0);
    final int a = 'a'.codeUnitAt(0);
    return code >= a
        ? PhysicalKeyboardKey.keyA.usbHidUsage + code - a
        : PhysicalKeyboardKey.digit1.usbHidUsage + code - '1'.codeUnitAt(0);
  }

  static bool get _isWriting =>
      FocusManager.instance.primaryFocus?.context
          ?.findAncestorWidgetOfExactType<EditableText>() !=
      null;
}
