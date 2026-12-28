// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file clock_test.dart
// @description Unit tests of the times of the day: the comparison, the steps
// and the limits, the written time and the typed one.

import 'package:flutter_test/flutter_test.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';
import 'package:ohmyui_flutter/src/time_picker/clock.dart';

int _at(int hour, [int minute = 0, int second = 0]) =>
    clockOf(OhmyuiTime(hour, minute, second));

ClockRules _rules({
  int minuteStep = 1,
  int secondStep = 1,
  bool hasSeconds = false,
  int min = 0,
  int max = daySeconds - 1,
}) => (
  minuteStep: minuteStep,
  secondStep: secondStep,
  hasSeconds: hasSeconds,
  min: min,
  max: max,
);

void main() {
  final OhmyuiTimePickerMessages texts = OhmyuiMessages.en.timePicker;

  test('should compare and write a time', () {
    const OhmyuiTime time = OhmyuiTime(9, 5);
    expect(time, OhmyuiTime.fromDateTime(DateTime(2026, 12, 3, 9, 5)));
    expect(time.compareTo(const OhmyuiTime(9, 5, 1)), lessThan(0));
    expect('$time', '09:05');
    expect('${const OhmyuiTime(14, 30, 5)}', '14:30:05');
    expect(timeOf(_at(23, 59, 59)), const OhmyuiTime(23, 59, 59));
  });

  test('should find the times on the steps', () {
    final ClockRules quarter = _rules(minuteStep: 15);
    expect(firstAllowed(_at(9, 1), quarter), _at(9, 15));
    expect(firstAllowed(_at(9, 50), quarter), _at(10));
    expect(firstAllowed(_at(23, 50), quarter), isNull);
    expect(lastAllowed(_at(9, 14, 59), quarter), _at(9));
    final ClockRules tens = _rules(hasSeconds: true, secondStep: 10);
    expect(firstAllowed(_at(9, 0, 55), tens), _at(9, 1));
    expect(lastAllowed(_at(9, 0, 59), tens), _at(9, 0, 50));
  });

  test('should keep the times within the limits', () {
    final ClockRules office = _rules(
      minuteStep: 30,
      min: _at(9, 10),
      max: _at(17),
    );
    expect(firstAllowed(0, office), _at(9, 30));
    expect(lastAllowed(_at(23), office), _at(17));
    expect(lastAllowed(_at(9, 20), office), isNull);
    expect(isAnyAllowed(_at(8), _at(8, 59, 59), office), isFalse);
    expect(isAnyAllowed(_at(9), _at(9, 59, 59), office), isTrue);
    expect(nearestAllowed(_at(12, 14), office), _at(12));
    expect(nearestAllowed(_at(12, 15), office), _at(12, 30));
    expect(nearestAllowed(_at(20), office), _at(17));
    final ClockRules none = _rules(min: _at(10), max: _at(9));
    expect(nearestAllowed(_at(9), none), isNull);
    expect(startClock(const OhmyuiTime(8, 0), office), _at(9, 30));
    expect(startClock(const OhmyuiTime(8, 0), none), _at(8));
  });

  test('should write the time with 12 and with 24 hours', () {
    String write(int seconds, OhmyuiHourCycle cycle) =>
        formatClock(seconds, texts, cycle, hasSeconds: false);

    expect(write(_at(14, 5), OhmyuiHourCycle.h12), '2:05 PM');
    expect(write(_at(0, 5), OhmyuiHourCycle.h12), '12:05 AM');
    expect(write(_at(12), OhmyuiHourCycle.h12), '12:00 PM');
    expect(write(_at(9, 5), OhmyuiHourCycle.h24), '09:05');
    expect(
      clockFormat(texts, OhmyuiHourCycle.h12, hasSeconds: true),
      'hh:mm:ss AM/PM',
    );
  });

  test('should read a typed time', () {
    int? read(String text) =>
        parseClock(text, texts, OhmyuiHourCycle.h12, _rules(hasSeconds: true));

    for (final MapEntry<String, int>(key: String text, value: int time)
        in <String, int>{
          '14:30': _at(14, 30),
          ' 9.05 ': _at(9, 5),
          '9 05': _at(9, 5),
          '930': _at(9, 30),
          '1430': _at(14, 30),
          '143005': _at(14, 30, 5),
          '7': _at(7),
          '2:30 pm': _at(14, 30),
          '2p': _at(14),
          '12:15 a.m.': _at(0, 15),
          '12 PM': _at(12),
        }.entries) {
      expect(read(text), time, reason: text);
    }
    for (final String text in <String>[
      '',
      'later',
      '13 pm',
      '25:00',
      '9:5',
      '9:60',
      '1:02:03:04',
    ]) {
      expect(read(text), isNull, reason: text);
    }
  });

  test('should move a typed time to the steps, within the limits', () {
    final ClockRules rules = _rules(minuteStep: 15, min: _at(9));
    int? read(String text) =>
        parseClock(text, texts, OhmyuiHourCycle.h24, rules);

    expect(read('9:20'), _at(9, 15));
    expect(read('8:59'), isNull);
  });

  test('should wait for the whole time while the user types', () {
    int? read(String text, OhmyuiHourCycle cycle) =>
        parseClock(text, texts, cycle, _rules(), isTyping: true);

    expect(read('14', OhmyuiHourCycle.h24), isNull);
    expect(read('143', OhmyuiHourCycle.h24), isNull);
    expect(read('2:30', OhmyuiHourCycle.h24), _at(2, 30));
    expect(read('2:30', OhmyuiHourCycle.h12), isNull);
    expect(read('2:30 pm', OhmyuiHourCycle.h12), _at(14, 30));
    expect(read('14:30', OhmyuiHourCycle.h12), _at(14, 30));
  });
}
