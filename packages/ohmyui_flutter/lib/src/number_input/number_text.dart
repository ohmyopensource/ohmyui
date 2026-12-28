// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file number_text.dart
// @description Numbers of the fields: the reading of a typed text, the text of
// a value in a language, the limits and the steps.

import 'dart:math' as math;

/// Number of decimals of a value.
int decimalsOf(num value) {
  final String text = value.toString();
  final int point = text.indexOf('.');
  // On a phone a double without decimals ends with ".0", in a browser it does
  // not.
  if (point < 0 || text.endsWith('.0')) return 0;
  // The most that a number can show.
  return math.min(text.length - point - 1, 20);
}

/// A value rounded to a number of decimals, without the errors of the binary
/// ones: 0.1 + 0.2 is 0.3. Without decimals it is an [int].
num roundNumber(num value, int decimals) {
  final num rounded = num.parse(value.toStringAsFixed(decimals));
  // Not "-0".
  return rounded == 0 ? 0 : rounded;
}

/// Number that the user typed. An empty text is valid, and has no value.
typedef TypedNumber = ({bool isValid, num? value});

final RegExp _number = RegExp(r'^[-+]?(?:\d+(?:\.\d*)?|\.\d+)$');

/// Reads the number in a typed text. The last point or comma is the decimal
/// separator.
TypedNumber parseNumber(String text) {
  final String compact = text.replaceAll(RegExp(r'\s'), '');
  if (compact == '') return (isValid: true, value: null);
  final int last = math.max(compact.lastIndexOf('.'), compact.lastIndexOf(','));
  final String digits = last < 0
      ? compact
      : '${compact.substring(0, last).replaceAll(RegExp('[.,]'), '')}'
            '.${compact.substring(last + 1)}';
  if (!_number.hasMatch(digits)) return (isValid: false, value: null);
  final num? value = num.tryParse(
    digits.endsWith('.') ? digits.substring(0, digits.length - 1) : digits,
  );
  final bool isValid = value != null && value.isFinite;
  return (isValid: isValid, value: isValid ? value : null);
}

/// Text of a value in a language, empty without a value.
///
/// Without a [precision] it has the decimals of the value, and at least the
/// ones of the [step].
String formatNumber(
  num? value, {
  num step = 1,
  int? precision,
  required String language,
}) {
  if (value == null) return '';
  final int decimals =
      precision ?? math.max(decimalsOf(value), decimalsOf(step));
  final String text = value.toStringAsFixed(decimals);
  return language == 'it' ? text.replaceFirst('.', ',') : text;
}

/// A value rounded to the [precision] and moved to the nearest limit when it is
/// outside of them.
num limitNumber(num value, {num? min, num? max, int? precision}) {
  num limited = precision == null ? value : roundNumber(value, precision);
  if (min != null && limited < min) limited = min;
  if (max != null && limited > max) limited = max;
  return limited;
}

/// A value after a number of steps, negative to go down. An empty field starts
/// from 0.
num addSteps(num? value, int steps, num step) => value == null
    ? 0
    : roundNumber(
        value + steps * step,
        math.max(decimalsOf(value), decimalsOf(step)),
      );
