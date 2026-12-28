// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file time.dart
// @description A time of the day without a date, and the hours of the clock.

import 'package:flutter/foundation.dart';

/// Time of the day, without a date.
///
/// ```dart
/// const OhmyuiTime opening = OhmyuiTime(9, 30);
/// ```
@immutable
class OhmyuiTime implements Comparable<OhmyuiTime> {
  /// Creates a time, from 0:00 to 23:59:59.
  const OhmyuiTime(this.hour, this.minute, [this.second = 0])
    : assert(hour >= 0 && hour < 24, 'The hour goes from 0 to 23.'),
      assert(minute >= 0 && minute < 60, 'The minute goes from 0 to 59.'),
      assert(second >= 0 && second < 60, 'The second goes from 0 to 59.');

  /// Time of a [date].
  OhmyuiTime.fromDateTime(DateTime date)
    : this(date.hour, date.minute, date.second);

  /// Hour, from 0 to 23.
  final int hour;

  /// Minute, from 0 to 59.
  final int minute;

  /// Second, from 0 to 59.
  final int second;

  @override
  int compareTo(OhmyuiTime other) => _seconds.compareTo(other._seconds);

  int get _seconds => hour * 3600 + minute * 60 + second;

  @override
  bool operator ==(Object other) =>
      other is OhmyuiTime && other._seconds == _seconds;

  @override
  int get hashCode => _seconds.hashCode;

  /// The time as `14:30`, or as `14:30:05` when it has seconds.
  @override
  String toString() => <int>[
    hour,
    minute,
    if (second > 0) second,
  ].map((int part) => '$part'.padLeft(2, '0')).join(':');
}

/// Hours of the clock.
enum OhmyuiHourCycle {
  /// 12 hours, with AM and PM.
  h12,

  /// 24 hours.
  h24,
}
