// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file color_format.dart
// @description Colors as the user types them, in hex, rgb() and hsl() form: the
// text of a color, the color of a text, and the one that the dialog shows.

import 'package:flutter/painting.dart';

import '../number_input/number_text.dart';

/// Form of a written color.
enum OhmyuiColorFormat {
  /// `#3b82f6`, or `#3b82f680` with an opacity.
  hex('#rrggbb'),

  /// `rgb(59, 130, 246)`, or `rgba(59, 130, 246, 0.5)` with an opacity.
  rgb('rgb(r, g, b)'),

  /// `hsl(217, 91%, 60%)`, or `hsla(217, 91%, 60%, 0.5)` with an opacity.
  hsl('hsl(h, s%, l%)');

  const OhmyuiColorFormat(this.example);

  /// Example of the form, which an empty field shows.
  final String example;
}

final RegExp _hex = RegExp(
  r'^#?([0-9a-f]{3}|[0-9a-f]{4}|[0-9a-f]{6}|[0-9a-f]{8})$',
);
final RegExp _function = RegExp(r'^(rgb|hsl)a?\(([^)]*)\)$');
final RegExp _separators = RegExp(r'[\s,/]+');
final RegExp _degrees = RegExp(r'deg$');

/// Color of a typed [text], or null when it is not one: hex with 3, 4, 6 or 8
/// digits, with or without `#`, `rgb()` with numbers or percentages, and
/// `hsl()`. The opacity is at the end.
///
/// While the user [isTyping], 3 or 4 digits can become 6.
Color? parseColor(String text, {bool isTyping = false}) {
  final String typed = text.trim().toLowerCase();
  if (_hex.firstMatch(typed)?[1] case final String digits) {
    if (digits.length > 4) return _hexColor(digits);
    return isTyping
        ? null
        : _hexColor(
            <String>[for (final String digit in digits.split('')) digit * 2]
                .join(),
          );
  }
  final RegExpMatch? function = _function.firstMatch(typed);
  if (function == null) return null;
  final List<String> parts = function[2]!
      .split(_separators)
      .where((String part) => part != '')
      .toList();
  if (parts.length != 3 && parts.length != 4) return null;
  final double? alpha = parts.length == 4 ? _share(parts[3], 1) : 1;
  if (alpha == null) return null;

  if (function[1] == 'rgb') {
    final List<int> channels = <int>[
      for (final String part in parts.take(3))
        if (_share(part, 0xFF) case final double share) (share * 0xFF).round(),
    ];
    if (channels.length != 3) return null;
    final [int red, int green, int blue] = channels;
    return Color.fromARGB((alpha * 0xFF).round(), red, green, blue);
  }
  final double? hue = double.tryParse(parts[0].replaceFirst(_degrees, ''));
  final double? saturation = _share(parts[1], 100);
  final double? lightness = _share(parts[2], 100);
  if (hue == null || !hue.isFinite || saturation == null || lightness == null) {
    return null;
  }
  return HSLColor.fromAHSL(alpha, hue % 360, saturation, lightness).toColor();
}

/// Color of 6 digits, or of 8 with the opacity at the end.
Color _hexColor(String digits) {
  final String alpha = digits.length == 8 ? digits.substring(6) : 'ff';
  return Color(int.parse('$alpha${digits.substring(0, 6)}', radix: 16));
}

/// A number up to [full], or a percentage, as a part from 0 to 1. Null when it
/// is not one of them.
double? _share(String text, double full) {
  final bool isPercentage = text.endsWith('%');
  final double? number = double.tryParse(
    isPercentage ? text.substring(0, text.length - 1) : text,
  );
  if (number == null) return null;
  final double share = number / (isPercentage ? 100 : full);
  return share >= 0 && share <= 1 ? share : null;
}

/// Text of a [color], with its opacity when it is not opaque. In `hsl()` a gray
/// has the given [hue].
String formatColor(Color color, OhmyuiColorFormat format, {double hue = 0}) {
  final num opacity = roundNumber(color.a, 2);
  String write(List<String> parts) => opacity < 1
      ? '${format.name}a(${<String>[...parts, '$opacity'].join(', ')})'
      : '${format.name}(${parts.join(', ')})';
  String hex(double channel) =>
      (channel * 0xFF).round().toRadixString(16).padLeft(2, '0');

  switch (format) {
    case OhmyuiColorFormat.hex:
      return <String>[
        '#',
        hex(color.r),
        hex(color.g),
        hex(color.b),
        if (hex(color.a) != 'ff') hex(color.a),
      ].join();
    case OhmyuiColorFormat.rgb:
      return write(<String>[
        for (final double channel in <double>[color.r, color.g, color.b])
          '${(channel * 0xFF).round()}',
      ]);
    case OhmyuiColorFormat.hsl:
      final HSLColor hsl = HSLColor.fromColor(color);
      final int degrees = (hsl.saturation == 0 ? hue : hsl.hue).round() % 360;
      return write(<String>[
        '$degrees',
        '${(100 * hsl.saturation).round()}%',
        '${(100 * hsl.lightness).round()}%',
      ]);
  }
}

/// A [color] of 8 bits for each channel, as the ones that the field writes. It
/// is opaque without an opacity.
Color fieldColorOf(Color color, {required bool hasOpacity}) {
  final Color exact = Color(color.toARGB32());
  return hasOpacity ? exact : exact.withAlpha(0xFF);
}

/// Color that the dialog shows for a chosen one, or black without it.
///
/// It stays the [last] one when that already gives the chosen color, which is
/// rounded: the arrows could not move it otherwise. A gray, which has no hue,
/// keeps the last one.
HSVColor dialogColorOf(Color? color, HSVColor last) {
  if (color == null) return HSVColor.fromAHSV(1, last.hue, 0, 0);
  if (last.toColor() == color) return last;
  final HSVColor shown = HSVColor.fromColor(color);
  return shown.saturation == 0 ? shown.withHue(last.hue) : shown;
}
