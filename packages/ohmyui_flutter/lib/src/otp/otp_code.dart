// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file otp_code.dart
// @description Code of a field for a one-time code: the characters that it
// accepts, what each change of the text does to the code and to the caret, and
// the box under a pointer.

import 'dart:math' as math;

/// A code and the position of the caret in it, from 0 to its length.
///
/// The box at the caret takes the next character: a code has no gaps.
typedef OtpEdit = ({String code, int caret});

/// Characters of a [text] that the code accepts, up to its [length]: digits, or
/// also letters with [allowLetters].
String cleanOtp(
  String text, {
  required int length,
  required bool allowLetters,
}) {
  final String clean = text.replaceAll(
    RegExp(allowLetters ? '[^0-9A-Za-z]' : '[^0-9]'),
    '',
  );
  return clean.length > length ? clean.substring(0, length) : clean;
}

/// Code after Backspace: it clears the box at the caret, or the one before an
/// empty box, and goes back.
OtpEdit deleteOtpBackward(OtpEdit old) {
  final (:String code, :int caret) = old;
  final bool isEmptyBox = caret >= code.length;
  final int index = isEmptyBox ? caret - 1 : caret;
  if (index < 0) return old;
  return (
    code: code.replaceRange(index, index + 1, ''),
    caret: math.max(0, caret - 1),
  );
}

/// Code after Delete: it clears the box at the caret.
OtpEdit deleteOtpForward(OtpEdit old) {
  final (:String code, :int caret) = old;
  if (caret >= code.length) return old;
  return (code: code.replaceRange(caret, caret + 1, ''), caret: caret);
}

/// Code after some characters: a whole code replaces every box, a part fills
/// them from the caret.
OtpEdit writeOtp(OtpEdit old, String characters, {required int length}) {
  final (:String code, :int caret) = old;
  final int start = characters.length >= length ? 0 : caret;
  final int end = math.min(start + characters.length, length);
  final String rest = end < code.length ? code.substring(end) : '';
  final String next = '${code.substring(0, start)}$characters$rest';
  return (
    code: next.length > length ? next.substring(0, length) : next,
    caret: end,
  );
}

/// Code after the platform changes the text of the field to [text], with the
/// caret at [caret].
///
/// The box at the caret is selected from [start] to [end], so that the platform
/// replaces its character. A character that the code does not accept changes
/// nothing.
OtpEdit changeOtp(
  String code, {
  required int start,
  required int end,
  required String text,
  required int caret,
  required int length,
  required bool allowLetters,
}) {
  String clean(String text) =>
      cleanOtp(text, length: length, allowLetters: allowLetters);
  final OtpEdit old = (code: code, caret: start);
  final int written = text.length - (code.length - (end - start));
  final bool isOneBox =
      end - start <= 1 &&
      written >= 0 &&
      text != code &&
      text.startsWith(code.substring(0, start)) &&
      text.endsWith(code.substring(end));
  if (isOneBox) {
    if (written == 0) return deleteOtpBackward(old);
    final String characters = clean(text.substring(start, start + written));
    return characters == '' ? old : writeOtp(old, characters, length: length);
  }
  // The platform changed another part, or filled the whole code.
  return (
    code: clean(text),
    caret: clean(text.substring(0, caret.clamp(0, text.length))).length,
  );
}

/// Whether a separator follows the box at an index, at the end of a group.
bool hasOtpSeparator(int index, {required int length, required int groupSize}) {
  return groupSize > 0 && (index + 1) % groupSize == 0 && index < length - 1;
}

/// Index of the box at a distance [x] from the start of the field.
int otpBoxAt(
  double x, {
  required double size,
  required double gap,
  required double separator,
  required int length,
  required int groupSize,
}) {
  double end = 0;
  for (int index = 0; index < length - 1; index++) {
    end += size;
    if (x <= end) return index;
    end += gap;
    if (hasOtpSeparator(index, length: length, groupSize: groupSize)) {
      end += separator + gap;
    }
  }
  return length - 1;
}
