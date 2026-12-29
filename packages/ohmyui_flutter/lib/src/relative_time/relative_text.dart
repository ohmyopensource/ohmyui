// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file relative_text.dart
// @description Text of the time passed since an instant, or left until it, in
// the largest unit that fits, in three lengths, or of its date.

import 'dart:math' as math;

import '../calendar/date_language.dart';

/// Length of the text of a relative time.
enum OhmyuiRelativeTimeFormat {
  /// "5 minutes ago".
  long,

  /// "5 min. ago".
  short,

  /// "5m ago".
  narrow,
}

enum _Unit {
  minute(Duration(minutes: 1)),
  hour(Duration(hours: 1)),
  day(Duration(days: 1)),
  // 30.4375 days and 365.25 days.
  month(Duration(seconds: 2629800)),
  year(Duration(seconds: 31557600));

  const _Unit(this.time);

  final Duration time;
}

/// Names of the units after 1 and after the other numbers, with the space
/// before them.
typedef _Names = Map<_Unit, (String, String)>;

const Map<OhmyuiRelativeTimeFormat, _Names> _english =
    <OhmyuiRelativeTimeFormat, _Names>{
      OhmyuiRelativeTimeFormat.long: <_Unit, (String, String)>{
        _Unit.minute: (' minute', ' minutes'),
        _Unit.hour: (' hour', ' hours'),
        _Unit.day: (' day', ' days'),
        _Unit.month: (' month', ' months'),
        _Unit.year: (' year', ' years'),
      },
      OhmyuiRelativeTimeFormat.short: <_Unit, (String, String)>{
        _Unit.minute: (' min.', ' min.'),
        _Unit.hour: (' hr.', ' hr.'),
        _Unit.day: (' day', ' days'),
        _Unit.month: (' mo.', ' mo.'),
        _Unit.year: (' yr.', ' yr.'),
      },
      OhmyuiRelativeTimeFormat.narrow: <_Unit, (String, String)>{
        _Unit.minute: ('m', 'm'),
        _Unit.hour: ('h', 'h'),
        _Unit.day: ('d', 'd'),
        _Unit.month: ('mo', 'mo'),
        _Unit.year: ('y', 'y'),
      },
    };

const _Names _shortItalian = <_Unit, (String, String)>{
  _Unit.minute: (' min', ' min'),
  _Unit.hour: (' h', ' h'),
  _Unit.day: (' g', ' gg'),
  _Unit.month: (' mese', ' mesi'),
  _Unit.year: (' anno', ' anni'),
};

const Map<OhmyuiRelativeTimeFormat, _Names> _italian =
    <OhmyuiRelativeTimeFormat, _Names>{
      OhmyuiRelativeTimeFormat.long: <_Unit, (String, String)>{
        _Unit.minute: (' minuto', ' minuti'),
        _Unit.hour: (' ora', ' ore'),
        _Unit.day: (' giorno', ' giorni'),
        _Unit.month: (' mese', ' mesi'),
        _Unit.year: (' anno', ' anni'),
      },
      OhmyuiRelativeTimeFormat.short: _shortItalian,
      OhmyuiRelativeTimeFormat.narrow: _shortItalian,
    };

/// Time passed since an instant, or left until it: "now" under 45 seconds, then
/// "5 minutes ago" or "in 2 days". After [threshold] days, when it is not null,
/// the date, with its year when it is not the one of [now].
///
/// Only English and Italian have their words, as for the dates: the other
/// languages are in English.
String relativeText(
  DateTime time,
  DateTime now, {
  required String language,
  OhmyuiRelativeTimeFormat format = OhmyuiRelativeTimeFormat.long,
  int? threshold,
}) {
  final Duration left = time.difference(now);
  final Duration size = left.abs();
  if (threshold != null && size > Duration(days: threshold)) {
    final DateTime day = time.toLocal();
    return DateLanguage.of(language)
        .shortLabel(day, hasYear: day.year != now.toLocal().year);
  }
  final bool isItalian = language == 'it';
  final _Unit? unit = _unitOf(size);
  if (unit == null) return isItalian ? 'ora' : 'now';
  final int count = math.max(
    1,
    (size.inMilliseconds / unit.time.inMilliseconds).round(),
  );
  final (String one, String many) = (isItalian
      ? _italian
      : _english)[format]![unit]!;
  final String amount = '$count${count == 1 ? one : many}';
  if (left.isNegative) return isItalian ? '$amount fa' : '$amount ago';
  return isItalian ? 'tra $amount' : 'in $amount';
}

/// Largest unit that fits, or null for a time so short that it is now.
_Unit? _unitOf(Duration size) {
  if (size < const Duration(seconds: 45)) return null;
  if (size < const Duration(minutes: 45)) return _Unit.minute;
  if (size < const Duration(hours: 22)) return _Unit.hour;
  if (size < const Duration(days: 26)) return _Unit.day;
  return size < _Unit.month.time * 11 ? _Unit.month : _Unit.year;
}
