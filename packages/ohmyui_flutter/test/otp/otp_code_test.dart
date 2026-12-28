// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file otp_code_test.dart
// @description Unit tests of the code of a field for a one-time code: the
// accepted characters, the changes of the platform and the box under a pointer.

import 'package:flutter_test/flutter_test.dart';
import 'package:ohmyui_flutter/src/otp/otp_code.dart';

void main() {
  /// Change of the text of a code of six digits, with the box at [at] selected.
  OtpEdit change(String code, int at, String text, int caret) => changeOtp(
    code,
    start: at,
    end: at < code.length ? at + 1 : at,
    text: text,
    caret: caret,
    length: 6,
    allowLetters: false,
  );

  test('should keep the accepted characters', () {
    expect(cleanOtp('12-3a 4567', length: 6, allowLetters: false), '123456');
    expect(cleanOtp('a-B 1', length: 6, allowLetters: true), 'aB1');
  });

  test('should write a character in the box with the caret', () {
    expect(change('', 0, '1', 1), (code: '1', caret: 1));
    expect(change('12', 2, '123', 3), (code: '123', caret: 3));
    expect(change('1234', 1, '1934', 2), (code: '1934', caret: 2));
    // A full code.
    expect(change('123456', 6, '1234567', 7), (code: '123456', caret: 6));
  });

  test('should change nothing with another character', () {
    expect(change('12', 2, '12a', 3), (code: '12', caret: 2));
    expect(change('1234', 1, '1a34', 2), (code: '1234', caret: 1));
  });

  test('should clear a box and go back', () {
    expect(change('123', 3, '12', 2), (code: '12', caret: 2));
    expect(change('1234', 2, '124', 2), (code: '124', caret: 1));
    expect(change('1234', 0, '234', 0), (code: '234', caret: 0));
    expect(deleteOtpBackward((code: '', caret: 0)), (code: '', caret: 0));
    expect(deleteOtpForward((code: '1234', caret: 1)), (code: '134', caret: 1));
    expect(deleteOtpForward((code: '12', caret: 2)), (code: '12', caret: 2));
  });

  test('should paste a whole code or a part of it', () {
    expect(change('12', 2, '12654-321', 9), (code: '654321', caret: 6));
    expect(change('123456', 2, '1298456', 4), (code: '129856', caret: 4));
    expect(change('1', 1, '99 88', 5), (code: '9988', caret: 4));
  });

  test('should find the box under a pointer', () {
    int at(double x) =>
        otpBoxAt(x, size: 40, gap: 10, separator: 5, length: 4, groupSize: 2);

    expect(at(-3), 0);
    expect(at(40), 0);
    expect(at(45), 1);
    expect(at(95), 2);
    expect(at(140), 2);
    expect(at(500), 3);
    expect(hasOtpSeparator(1, length: 4, groupSize: 2), isTrue);
    expect(hasOtpSeparator(3, length: 4, groupSize: 2), isFalse);
    expect(hasOtpSeparator(1, length: 4, groupSize: 0), isFalse);
  });
}
