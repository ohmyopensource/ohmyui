// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file time_parts_test.dart
// @description Unit tests of the columns of a time: the options with their
// state, the time that an option gives, the keys and the typed characters.

import 'package:flutter/services.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';
import 'package:ohmyui_flutter/src/time_picker/clock.dart';
import 'package:ohmyui_flutter/src/time_picker/time_parts.dart';

int _at(int hour, [int minute = 0, int second = 0]) =>
    clockOf(OhmyuiTime(hour, minute, second));

/// Time that the columns show. Without a chosen one they start from 12:07.
TimeState _state({
  int? chosen,
  OhmyuiHourCycle cycle = OhmyuiHourCycle.h24,
  int minuteStep = 1,
  int secondStep = 1,
  bool hasSeconds = false,
  int min = 0,
  int max = daySeconds - 1,
}) => (
  chosen: chosen,
  reference: _at(12, 7),
  cycle: cycle,
  rules: (
    minuteStep: minuteStep,
    secondStep: secondStep,
    hasSeconds: hasSeconds,
    min: min,
    max: max,
  ),
);

void main() {
  final OhmyuiTimePickerMessages texts = OhmyuiMessages.en.timePicker;

  List<String> textsOf(TimeColumn column) => <String>[
    for (final TimeOption option in column.options) option.text,
  ];
  List<String> disabledOf(TimeColumn column) => <String>[
    for (final TimeOption option in column.options)
      if (option.isDisabled) option.text,
  ];

  test('should have the parts of a time with 12 hours', () {
    final List<TimeColumn> columns = timeColumns(
      _state(chosen: _at(14, 5), cycle: OhmyuiHourCycle.h12),
      texts,
    );
    final [TimeColumn hours, TimeColumn minutes, TimeColumn period] = columns;
    expect(hours.label, 'Hours');
    expect(textsOf(hours).take(3), <String>['12', '1', '2']);
    expect(hours.options.first.value, 12);
    expect(hours.current, 2);
    expect(hours.options[2].isChosen, isTrue);
    expect(minutes.options, hasLength(60));
    expect(minutes.current, 5);
    expect(textsOf(period), <String>['AM', 'PM']);
    expect(period.current, 1);
  });

  test('should start from the reference without a chosen time', () {
    final List<TimeColumn> columns = timeColumns(_state(), texts);
    expect(columns.map((TimeColumn column) => column.current), <int>[12, 7]);
    expect(
      columns.expand((TimeColumn column) => column.options),
      everyElement(
        predicate((TimeOption option) => !option.isChosen, 'is not chosen'),
      ),
    );
  });

  test('should follow the steps and the limits', () {
    final [
      TimeColumn hours,
      TimeColumn minutes,
      TimeColumn seconds,
    ] = timeColumns(
      _state(
        chosen: _at(17, 30),
        minuteStep: 15,
        secondStep: 20,
        hasSeconds: true,
        min: _at(9),
        max: _at(17, 30),
      ),
      texts,
    );
    expect(disabledOf(hours).take(9).last, '08');
    expect(disabledOf(hours)[9], '18');
    expect(textsOf(minutes), <String>['00', '15', '30', '45']);
    expect(disabledOf(minutes), <String>['45']);
    expect(textsOf(seconds), <String>['00', '20', '40']);
    expect(disabledOf(seconds), <String>['20', '40']);
  });

  test('should change a part of the time', () {
    final TimeState chosen = _state(chosen: _at(9, 15, 30), hasSeconds: true);
    expect(pickTimePart(chosen, TimePart.hours, 14), _at(14, 15, 30));
    expect(pickTimePart(chosen, TimePart.minutes, 40), _at(9, 40, 30));
    expect(pickTimePart(chosen, TimePart.seconds, 5), _at(9, 15, 5));
    expect(pickTimePart(chosen, TimePart.period, 1), _at(21, 15, 30));
    expect(pickTimePart(_state(), TimePart.minutes, 30), _at(12, 30));

    final TimeState office = _state(
      chosen: _at(12, 45),
      minuteStep: 15,
      min: _at(9, 30),
      max: _at(17, 30),
    );
    expect(pickTimePart(office, TimePart.hours, 17), _at(17, 30));
    expect(pickTimePart(office, TimePart.hours, 9), _at(9, 45));
    expect(pickTimePart(office, TimePart.period, 0), _at(9, 30));
    expect(pickTimePart(office, TimePart.hours, 8), isNull);
  });

  group('minutes up to 50', () {
    final List<TimeOption> minutes = timeColumns(
      _state(max: _at(12, 50)),
      texts,
    )[1].options;

    test('should move with the keys', () {
      int? move(int index, LogicalKeyboardKey key) =>
          timeKeyIndex(minutes, index, key);

      expect(move(7, LogicalKeyboardKey.arrowDown), 8);
      expect(move(7, LogicalKeyboardKey.arrowUp), 6);
      expect(move(0, LogicalKeyboardKey.arrowUp), 0);
      expect(move(7, LogicalKeyboardKey.pageDown), 12);
      expect(move(7, LogicalKeyboardKey.pageUp), 2);
      expect(move(2, LogicalKeyboardKey.pageUp), 0);
      expect(move(7, LogicalKeyboardKey.home), 0);
      expect(move(7, LogicalKeyboardKey.end), 50);
      expect(move(48, LogicalKeyboardKey.pageDown), 50);
      expect(move(50, LogicalKeyboardKey.arrowDown), 50);
      expect(move(7, LogicalKeyboardKey.keyA), isNull);
    });

    test('should find an option by its first characters', () {
      expect(findTimeOption(minutes, '', '4'), (index: 4, typed: '4'));
      expect(findTimeOption(minutes, '4', '2'), (index: 42, typed: '42'));
      expect(findTimeOption(minutes, '42', '3'), (index: 3, typed: '3'));
      expect(findTimeOption(minutes, '', 'x'), (index: null, typed: 'x'));
    });
  });
}
