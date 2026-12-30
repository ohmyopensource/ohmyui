// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file date_time_test.dart
// @description Unit tests of the days with a time: the times of each day, the
// nearest one that can be chosen and the typed text.

import 'package:flutter_test/flutter_test.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';
import 'package:ohmyui_flutter/src/calendar/date_language.dart';
import 'package:ohmyui_flutter/src/date_time_picker/date_time.dart';
import 'package:ohmyui_flutter/src/time_picker/clock.dart';

DateTime _december(int day, [int hour = 0, int minute = 0]) =>
    DateTime(2026, 12, day, hour, minute);

int _at(int hour, [int minute = 0]) => clockOf(OhmyuiTime(hour, minute));

void main() {
  /// Every 15 minutes, from December 5 at 9:30 to December 20 at 17:00, but not
  /// on December 8.
  final DateTimeRules booking = DateTimeRules(
    min: _december(5, 9, 30),
    max: _december(20, 17),
    isDateDisabled: (DateTime date) => date.day == 8,
    minuteStep: 15,
    secondStep: 1,
    hasSeconds: false,
  );
  final DateTimeRules free = DateTimeRules(
    minuteStep: 1,
    secondStep: 1,
    hasSeconds: false,
  );

  test('should limit the times on the days of the limits', () {
    expect(booking.clockOn(_december(5)).min, _at(9, 30));
    expect(booking.clockOn(_december(6)).min, 0);
    expect(booking.clockOn(_december(20)).max, _at(17));
    expect(booking.nearestOn(_december(5), _at(8)), _december(5, 9, 30));
    expect(booking.nearestOn(_december(12), _at(8, 10)), _december(12, 8, 15));
    for (final int day in <int>[4, 8, 21]) {
      expect(booking.nearestOn(_december(day), _at(10)), isNull);
    }
  });

  test('should show the times of a day within the limits', () {
    expect(booking.dayOf(_december(12, 14, 30)), _december(12));
    final DateTimeRules past = DateTimeRules(
      max: DateTime(2020, 5, 4, 12),
      minuteStep: 1,
      secondStep: 1,
      hasSeconds: false,
    );
    expect(past.dayOf(null), DateTime(2020, 5, 4));
    expect(past.now(), isNull);
  });

  test('should read a typed day and time', () {
    DateTime? read(
      String text, {
      DateTimeRules? rules,
      bool isTyping = false,
    }) => (rules ?? free).parse(
      text,
      DateLanguage.of('en'),
      OhmyuiMessages.en.timePicker,
      OhmyuiHourCycle.h12,
      chosen: _december(10, 19, 15),
      isTyping: isTyping,
    );

    expect(read('12/24/2026, 7:15 pm'), _december(24, 19, 15));
    expect(read('12/26/2026 0830'), _december(26, 8, 30));
    // A day alone keeps the time.
    expect(read('12/25/2026'), _december(25, 19, 15));
    expect(read('12/05/2026 9:40', rules: booking), _december(5, 9, 45));
    for (final String text in <String>['soon', '12/26/2026, later']) {
      expect(read(text), isNull, reason: text);
    }
    for (final String text in <String>[
      '12/05/2026 9:00',
      '12/08/2026 10:00',
      '12/21/2026 10:00',
    ]) {
      expect(read(text, rules: booking), isNull, reason: text);
    }
    // While the user types, the time can still arrive.
    expect(read('12/25/2026', isTyping: true), isNull);
    expect(read('12/25/2026, 7:15 pm', isTyping: true), _december(25, 19, 15));
  });

  test('should give a time to a day typed alone', () {
    expect(
      free.parse(
        '24/12/2026',
        DateLanguage.of('it'),
        OhmyuiMessages.it.timePicker,
        OhmyuiHourCycle.h24,
        initialTime: const OhmyuiTime(9, 0),
        isTyping: false,
      ),
      _december(24, 9),
    );
  });
}
