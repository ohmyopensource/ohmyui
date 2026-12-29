// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file clock.dart
// @description Times of the day in seconds, for the time fields: the ones that
// can be chosen by their steps and limits, the hours of the clock in each
// language, and the time as the user types it.

import 'dart:math' as math;

import 'package:flutter/widgets.dart';

import '../i18n/i18n.dart';
import '../i18n/messages.dart';
import 'time.dart';

/// Seconds of a day.
const int daySeconds = 24 * 60 * 60;

/// Times that can be chosen: the minutes between two of them, the seconds
/// between two of them when they have the seconds, and the limits in seconds of
/// the day.
typedef ClockRules = ({
  int minuteStep,
  int secondStep,
  bool hasSeconds,
  int min,
  int max,
});

/// Time that the user typed.
typedef _TypedClock = ({int seconds, int numbers, bool hasPeriod});

final RegExp _separators = RegExp(r'\s*[:.]\s*|\s+');
final RegExp _digits = RegExp(r'^\d+$');
final RegExp _number = RegExp(r'^\d{1,2}$');

/// Hours of the clock: the ones of the field, or else 24 on a phone that is set
/// to them, or else the ones of the language.
OhmyuiHourCycle hourCycleOf(BuildContext context, OhmyuiHourCycle? cycle) =>
    cycle ??
    (MediaQuery.alwaysUse24HourFormatOf(context) ||
            OhmyuiI18n.languageOf(context) == 'it'
        ? OhmyuiHourCycle.h24
        : OhmyuiHourCycle.h12);

/// Seconds of the day of a [time].
int clockOf(OhmyuiTime time) =>
    time.hour * 3600 + time.minute * 60 + time.second;

/// Time of some [seconds] of the day.
OhmyuiTime timeOf(int seconds) =>
    OhmyuiTime(seconds ~/ 3600, seconds ~/ 60 % 60, seconds % 60);

/// First time from some seconds on that can be chosen, or null.
int? firstAllowed(int from, ClockRules rules) {
  final int first = math.max(from, rules.min);
  for (int minute = first ~/ 60; minute < daySeconds ~/ 60; minute++) {
    // The steps start again at every hour.
    if (minute % 60 % rules.minuteStep != 0) continue;
    final int second = math.max(0, first - 60 * minute);
    final int next = rules.hasSeconds
        ? (second / rules.secondStep).ceil() * rules.secondStep
        : second == 0
        ? 0
        : 60;
    if (next >= 60) continue;
    final int time = 60 * minute + next;
    return time <= rules.max ? time : null;
  }
  return null;
}

/// Last time up to some seconds that is on the steps.
int _lastOnSteps(int from, ClockRules rules) {
  int minute = from ~/ 60;
  while (minute % 60 % rules.minuteStep != 0) {
    minute--;
  }
  final int second = math.min(59, from - 60 * minute);
  return 60 * minute +
      (rules.hasSeconds ? second - second % rules.secondStep : 0);
}

/// Last time up to some seconds that can be chosen, or null.
int? lastAllowed(int from, ClockRules rules) {
  final int time = _lastOnSteps(math.min(from, rules.max), rules);
  return time >= rules.min ? time : null;
}

/// Whether there is a time to choose between two others.
bool isAnyAllowed(int from, int to, ClockRules rules) {
  final int? time = firstAllowed(from, rules);
  return time != null && time <= to;
}

/// Time to choose that is the nearest to some [seconds], between two others.
/// Null when there is none.
int? nearestAllowed(
  int seconds,
  ClockRules rules, {
  int from = 0,
  int to = daySeconds - 1,
}) {
  final int? after = firstAllowed(seconds, rules);
  final int? before = lastAllowed(seconds, rules);
  final bool hasAfter = after != null && after <= to;
  if (before == null || before < from) return hasAfter ? after : null;
  if (!hasAfter) return before;
  return seconds - before < after - seconds ? before : after;
}

/// The current time on the steps, or the nearest one that can be chosen; null
/// when there is none.
int? currentClock(ClockRules rules) => nearestAllowed(_now(rules), rules);

int _now(ClockRules rules) =>
    _lastOnSteps(clockOf(OhmyuiTime.fromDateTime(DateTime.now())), rules);

/// Time that a dialog starts from when no time is chosen: the [initial] one, or
/// the current one, moved to the nearest one that can be chosen.
int startClock(OhmyuiTime? initial, ClockRules rules) {
  final int start = initial == null ? _now(rules) : clockOf(initial);
  return nearestAllowed(start, rules) ?? start;
}

/// Format of the typed times, such as "hh:mm AM/PM".
String clockFormat(
  OhmyuiTimePickerMessages texts,
  OhmyuiHourCycle cycle, {
  required bool hasSeconds,
}) {
  final String format = hasSeconds ? texts.formatSeconds : texts.format;
  return cycle == OhmyuiHourCycle.h12
      ? '$format ${texts.am}/${texts.pm}'
      : format;
}

/// Time as the user types it: "2:30 PM" with 12 hours, "14:30" with 24.
String formatClock(
  int seconds,
  OhmyuiTimePickerMessages texts,
  OhmyuiHourCycle cycle, {
  required bool hasSeconds,
}) {
  final OhmyuiTime time = timeOf(seconds);
  String pad(int number) => '$number'.padLeft(2, '0');
  final String rest = <String>[
    pad(time.minute),
    if (hasSeconds) pad(time.second),
  ].join(':');
  return switch (cycle) {
    OhmyuiHourCycle.h24 => '${pad(time.hour)}:$rest',
    OhmyuiHourCycle.h12 =>
      '${hourOf12(time.hour)}:$rest ${time.hour < 12 ? texts.am : texts.pm}',
  };
}

/// Time of a [date] to read, such as "2:30 PM", with the hours of the phone and
/// of the language.
String clockTextOf(BuildContext context, DateTime date) => formatClock(
  clockOf(OhmyuiTime.fromDateTime(date)),
  OhmyuiI18n.of(context).timePicker,
  hourCycleOf(context, null),
  hasSeconds: false,
);

/// Hour from 1 to 12 of an hour from 0 to 23.
int hourOf12(int hour) => hour % 12 == 0 ? 12 : hour % 12;

/// Time of a typed [text], moved to the steps, or null when it is not a time
/// within the limits.
///
/// While the user [isTyping], a text that can go on is not a time yet: `1` can
/// become `14:30`, and `2:30` can still get PM in the clock of 12 hours.
int? parseClock(
  String text,
  OhmyuiTimePickerMessages texts,
  OhmyuiHourCycle cycle,
  ClockRules rules, {
  bool isTyping = false,
}) {
  final _TypedClock? typed = _readClock(text, texts);
  if (typed == null) return null;
  final (:int seconds, :int numbers, :bool hasPeriod) = typed;
  final int hour = seconds ~/ 3600;
  final bool isWhole =
      numbers == (rules.hasSeconds ? 3 : 2) &&
      (hasPeriod || cycle == OhmyuiHourCycle.h24 || hour == 0 || hour > 12);
  if (isTyping && !isWhole) return null;
  return seconds < rules.min || seconds > rules.max
      ? null
      : nearestAllowed(seconds, rules);
}

/// Reads a typed time: the numbers are separated by `:`, `.` or a space, or
/// written together, as in `930`. A single number is an hour. The names of the
/// two halves of the day, or only their first letters, can be at the end.
_TypedClock? _readClock(String text, OhmyuiTimePickerMessages texts) {
  String clock = text.trim().toLowerCase();
  bool? isAfternoon;
  for (final (String name, bool afternoon) in <(String, bool)>[
    (texts.am.toLowerCase(), false),
    (texts.pm.toLowerCase(), true),
    ('a.m.', false),
    ('p.m.', true),
    ('am', false),
    ('pm', true),
    ('a', false),
    ('p', true),
  ]) {
    if (!clock.endsWith(name)) continue;
    isAfternoon = afternoon;
    clock = clock.substring(0, clock.length - name.length).trim();
    break;
  }

  final bool isTogether = _digits.hasMatch(clock);
  final List<String> parts = isTogether
      ? _splitDigits(clock)
      : clock.split(_separators);
  if (parts.length > 3 ||
      !parts.every(_number.hasMatch) ||
      parts.skip(1).any((String part) => part.length != 2)) {
    return null;
  }
  final <int>[int hour, ...List<int> rest] = parts.map(int.parse).toList();
  if (rest.any((int number) => number > 59) ||
      hour > (isAfternoon == null ? 23 : 12)) {
    return null;
  }
  final int hours = isAfternoon == null
      ? hour
      : hour % 12 + (isAfternoon ? 12 : 0);
  return (
    seconds:
        hours * 3600 +
        (rest.isEmpty ? 0 : rest.first * 60) +
        (rest.length < 2 ? 0 : rest.last),
    numbers: isTogether ? 1 : parts.length,
    hasPeriod: isAfternoon != null,
  );
}

/// Divides digits written together, from the last two: `930` is 9:30.
List<String> _splitDigits(String digits) {
  final List<String> parts = <String>[];
  String rest = digits;
  while (rest.length > 2) {
    parts.insert(0, rest.substring(rest.length - 2));
    rest = rest.substring(0, rest.length - 2);
  }
  return <String>[rest, ...parts];
}
