// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file date_text_test.dart
// @description Unit tests of the text of a date field: a typed day and a typed
// range, within the limits.

import 'package:flutter_test/flutter_test.dart';
import 'package:ohmyui_flutter/src/calendar/calendar_dates.dart';
import 'package:ohmyui_flutter/src/calendar/date_language.dart';
import 'package:ohmyui_flutter/src/date_picker/date_text.dart';

void main() {
  final DateLanguage language = DateLanguage.of('en');
  final DateLimits limits = DateLimits(min: DateTime(2026, 12, 2));
  final OhmyuiDateRange range = (
    start: DateTime(2026, 12, 3),
    end: DateTime(2026, 12, 10),
  );

  test('should read a day that can be chosen', () {
    DateTime? read(String text) =>
        parseDay(text, language, limits, isTyping: false);

    expect(read('12/3/26'), range.start);
    expect(read('12/01/2026'), isNull);
    expect(read('soon'), isNull);
  });

  test('should read a range with any separator and in any order', () {
    OhmyuiDateRange? read(String text, {bool isTyping = false}) =>
        parseDays(text, language, limits, isTyping: isTyping);

    for (final String text in <String>[
      joinDays('12/03/2026', '12/10/2026'),
      '12/10/2026 - 12/03/2026',
      '12-3-26 12-10-26',
      '2026-12-03 – 2026-12-10',
    ]) {
      expect(read(text), range, reason: text);
    }
    expect(read('12/03/2026'), isNull);
    expect(read('12/01/2026 – 12/10/2026'), isNull);
    expect(read('12/03/2026 – 12/10/20', isTyping: true), isNull);
  });
}
