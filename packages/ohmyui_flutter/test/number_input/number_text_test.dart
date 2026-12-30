// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file number_text_test.dart
// @description Unit tests of the numbers of the fields: the typed texts, the
// text of a value in each language, the limits and the steps.

import 'package:flutter_test/flutter_test.dart';
import 'package:ohmyui_flutter/src/number_input/number_text.dart';

void main() {
  test('should count the decimals', () {
    expect(decimalsOf(2), 0);
    expect(decimalsOf(2.0), 0);
    expect(decimalsOf(0.25), 2);
  });

  test('should read numbers with a point or a comma', () {
    for (final (String text, num value) in <(String, num)>[
      ('12', 12),
      (' -3,5 ', -3.5),
      ('.5', 0.5),
      ('5.', 5),
      ('1.234,56', 1234.56),
      ('1,234.56', 1234.56),
      ('1 000', 1000),
    ]) {
      expect(parseNumber(text), (isValid: true, value: value));
    }
  });

  test('should tell an empty text from a text that is not a number', () {
    expect(parseNumber('  '), (isValid: true, value: null));
    expect(parseNumber('-'), (isValid: false, value: null));
    expect(parseNumber('1-2'), (isValid: false, value: null));
  });

  test('should show the decimals of the precision, or of the step', () {
    expect(formatNumber(2, language: 'en'), '2');
    expect(formatNumber(2, step: 0.5, language: 'en'), '2.0');
    expect(formatNumber(2.25, step: 0.5, language: 'en'), '2.25');
    expect(formatNumber(2.26, step: 0.5, precision: 1, language: 'en'), '2.3');
    expect(formatNumber(2.5, language: 'it'), '2,5');
    expect(formatNumber(null, language: 'en'), '');
  });

  test('should round the value and keep it inside the limits', () {
    expect(limitNumber(2.46, min: 0, max: 10, precision: 1), 2.5);
    expect(limitNumber(-4, min: 0, max: 10), 0);
    expect(limitNumber(12, min: 0, max: 10), 10);
    expect(limitNumber(12), 12);
  });

  test('should add steps without the errors of the binary decimals', () {
    expect(addSteps(0.1, 2, 0.1), 0.3);
    expect(addSteps(5, -10, 1), -5);
    expect(
      formatNumber(addSteps(0.3, -3, 0.1), step: 0.1, language: 'en'),
      '0.0',
    );
    // An empty field.
    expect(addSteps(null, 1, 5), 0);
  });
}
