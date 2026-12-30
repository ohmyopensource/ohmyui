// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file time_parts.dart
// @description Columns of a time: the options of the hours, of the minutes, of
// the seconds and of the halves of the day with their state, the time that an
// option gives, and the option that a key or a typed number finds.

import 'package:flutter/services.dart';

import '../i18n/messages.dart';
import 'clock.dart';
import 'time.dart';

/// Part of a time, which has its own column.
enum TimePart {
  /// Hours.
  hours,

  /// Minutes.
  minutes,

  /// Seconds.
  seconds,

  /// AM or PM.
  period,
}

/// Option of a column.
typedef TimeOption = ({int value, String text, bool isChosen, bool isDisabled});

/// Column of options. The keyboard is on the option at the index `current`.
typedef TimeColumn = ({
  TimePart part,
  String label,
  List<TimeOption> options,
  int current,
});

/// Time that the columns show, in seconds of the day. The `reference` gives the
/// parts when no time is chosen.
typedef TimeState = ({
  int? chosen,
  int reference,
  ClockRules rules,
  OhmyuiHourCycle cycle,
});

/// Seconds of half a day.
const int _halfDay = daySeconds ~/ 2;

/// Options that Page Up and Page Down move by.
const int _page = 5;

/// Parts of the times that can be chosen.
List<TimePart> timeParts(ClockRules rules, OhmyuiHourCycle cycle) => <TimePart>[
  TimePart.hours,
  TimePart.minutes,
  if (rules.hasSeconds) TimePart.seconds,
  if (cycle == OhmyuiHourCycle.h12) TimePart.period,
];

/// Columns of a time.
List<TimeColumn> timeColumns(TimeState state, OhmyuiTimePickerMessages texts) =>
    <TimeColumn>[
      for (final TimePart part in timeParts(state.rules, state.cycle))
        _columnOf(part, state, texts),
    ];

TimeColumn _columnOf(
  TimePart part,
  TimeState state,
  OhmyuiTimePickerMessages texts,
) {
  final ClockRules rules = state.rules;
  final bool isH12 = state.cycle == OhmyuiHourCycle.h12;
  final int seconds = state.chosen ?? state.reference;
  final int hour = seconds ~/ 3600;
  final int half = hour ~/ 12;
  final int current = switch (part) {
    TimePart.hours => hour,
    TimePart.minutes => seconds ~/ 60 % 60,
    TimePart.seconds => seconds % 60,
    TimePart.period => half,
  };

  TimeOption option(int value) {
    final (:int from, :int to) = _spanOf(part, value, seconds);
    return (
      value: value,
      text: switch (part) {
        TimePart.hours when isH12 => '${hourOf12(value)}',
        TimePart.period => value == 0 ? texts.am : texts.pm,
        _ => '$value'.padLeft(2, '0'),
      },
      isChosen: state.chosen != null && value == current,
      isDisabled: !isAnyAllowed(from, to, rules),
    );
  }

  final List<TimeOption> options = switch (part) {
    TimePart.hours => <TimeOption>[
      for (int index = 0; index < (isH12 ? 12 : 24); index++)
        option(index + (isH12 ? 12 * half : 0)),
    ],
    TimePart.minutes => <TimeOption>[
      for (int value = 0; value < 60; value += rules.minuteStep) option(value),
    ],
    TimePart.seconds => <TimeOption>[
      for (int value = 0; value < 60; value += rules.secondStep) option(value),
    ],
    TimePart.period => <TimeOption>[option(0), option(1)],
  };
  final int index = options.indexWhere(
    (TimeOption option) =>
        option.isChosen || (option.value == current && !option.isDisabled),
  );
  final int enabled = options.indexWhere(
    (TimeOption option) => !option.isDisabled,
  );
  return (
    part: part,
    label: switch (part) {
      TimePart.hours => texts.hours,
      TimePart.minutes => texts.minutes,
      TimePart.seconds => texts.seconds,
      TimePart.period => texts.period,
    },
    options: options,
    current: index >= 0
        ? index
        : enabled >= 0
        ? enabled
        : 0,
  );
}

/// First and last second with an option, when the parts before it are the ones
/// of another time.
({int from, int to}) _spanOf(TimePart part, int value, int seconds) {
  final (int from, int length) = switch (part) {
    TimePart.hours => (value * 3600, 3600),
    TimePart.minutes => (seconds - seconds % 3600 + value * 60, 60),
    TimePart.seconds => (seconds - seconds % 60 + value, 1),
    TimePart.period => (value * _halfDay, _halfDay),
  };
  return (from: from, to: from + length - 1);
}

/// Time that an option gives: the nearest one to the chosen one that has the
/// option and can be chosen, or null when there is none.
int? pickTimePart(TimeState state, TimePart part, int value) {
  final int seconds = state.chosen ?? state.reference;
  final (:int from, :int to) = _spanOf(part, value, seconds);
  // The parts after the option stay the same.
  final int rest = seconds % (to - from + 1);
  return nearestAllowed(from + rest, state.rules, from: from, to: to);
}

/// Index of the option where a key moves from the one at [index], or null for a
/// key that does not move: the arrows, Home, End, Page Up and Page Down. The
/// options that cannot be chosen are skipped.
int? timeKeyIndex(List<TimeOption> options, int index, LogicalKeyboardKey key) {
  final int last = options.length - 1;

  /// First option to choose from an index in a direction, before [stop].
  int? find(int from, int direction, {int? stop}) {
    for (
      int position = from.clamp(0, last);
      position >= 0 && position <= last && position != stop;
      position += direction
    ) {
      if (!options[position].isDisabled) return position;
    }
    return null;
  }

  return switch (key) {
    LogicalKeyboardKey.arrowDown => find(index + 1, 1) ?? index,
    LogicalKeyboardKey.arrowUp => find(index - 1, -1) ?? index,
    LogicalKeyboardKey.pageDown =>
      find(index + _page, -1, stop: index) ?? find(index + 1, 1) ?? index,
    LogicalKeyboardKey.pageUp =>
      find(index - _page, 1, stop: index) ?? find(index - 1, -1) ?? index,
    LogicalKeyboardKey.home => find(0, 1) ?? index,
    LogicalKeyboardKey.end => find(last, -1) ?? index,
    _ => null,
  };
}

/// First option that starts with the typed characters, with or without the 0
/// before it. When none starts with all of them, the last character starts a
/// new search.
///
/// It also gives the characters to keep for the next one.
({int? index, String typed}) findTimeOption(
  List<TimeOption> options,
  String typed,
  String character,
) {
  final String last = character.toLowerCase();
  for (final String search in <String>[typed + last, last]) {
    final int index = options.indexWhere(
      (TimeOption option) =>
          !option.isDisabled &&
          (option.text.toLowerCase().startsWith(search) ||
              '${int.tryParse(option.text) ?? ''}'.startsWith(search)),
    );
    if (index >= 0) return (index: index, typed: search);
  }
  return (index: null, typed: last);
}
