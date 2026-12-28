// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file color_format_test.dart
// @description Unit tests of the written colors: the typed text, the text in
// each form and the color that the dialog shows.

import 'package:flutter/painting.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:ohmyui_flutter/src/color_picker/color_format.dart';

void main() {
  const Color blue = Color(0xFF3B82F6);
  const Color halfBlue = Color(0x803B82F6);
  const Color gray = Color(0xFF808080);

  test('should read a typed color', () {
    for (final MapEntry<String, Color>(key: String text, value: Color color)
        in <String, Color>{
          '#3b82f6': blue,
          ' 3B82F6 ': blue,
          '#abc': const Color(0xFFAABBCC),
          '#3b82f680': halfBlue,
          'rgb(59, 130, 246)': blue,
          'rgb(59 130 246 / 50%)': halfBlue,
          'rgba(100%, 0%, 0%, 0.2)': const Color(0x33FF0000),
          'hsl(217, 91%, 60%)': const Color(0xFF3C83F6),
          'hsla(120deg 100% 20% / 0.8)': const Color(0xCC006600),
        }.entries) {
      expect(parseColor(text), color, reason: text);
    }
  });

  test('should not read a text that is not a color', () {
    for (final String text in <String>[
      '',
      '#12',
      'red',
      'rgb(300, 0, 0)',
      'rgb(1, 2)',
      'rgb(1, 2, 3, 4)',
      'hsl(0, 120%, 50%)',
      'hsl(blue, 10%, 50%)',
    ]) {
      expect(parseColor(text), isNull, reason: text);
    }
  });

  test('should wait for six digits while the user types', () {
    expect(parseColor('#3b8', isTyping: true), isNull);
    expect(parseColor('#3b82', isTyping: true), isNull);
    expect(parseColor('#3b82f6', isTyping: true), blue);
  });

  test('should write a color in each form', () {
    List<String> write(Color color) => <String>[
      for (final OhmyuiColorFormat format in OhmyuiColorFormat.values)
        formatColor(color, format, hue: 40),
    ];

    expect(write(blue), <String>[
      '#3b82f6',
      'rgb(59, 130, 246)',
      'hsl(217, 91%, 60%)',
    ]);
    expect(write(halfBlue), <String>[
      '#3b82f680',
      'rgba(59, 130, 246, 0.5)',
      'hsla(217, 91%, 60%, 0.5)',
    ]);
    expect(write(gray).last, 'hsl(40, 0%, 50%)');
  });

  test('should make a color opaque without an opacity', () {
    expect(fieldColorOf(halfBlue, hasOpacity: true), halfBlue);
    expect(fieldColorOf(halfBlue, hasOpacity: false), blue);
  });

  test('should show the exact color, and keep the hue of a gray', () {
    const HSVColor last = HSVColor.fromAHSV(1, 200, 0.503, 0.801);
    expect(dialogColorOf(last.toColor(), last), last);
    expect(dialogColorOf(gray, last).hue, 200);
    expect(dialogColorOf(gray, last).saturation, 0);
    expect(dialogColorOf(blue, last).toColor(), blue);
    expect(dialogColorOf(null, last), const HSVColor.fromAHSV(1, 200, 0, 0));
  });
}
