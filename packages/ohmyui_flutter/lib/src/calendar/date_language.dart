// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file date_language.dart
// @description How a language writes the dates: the names of the months and of
// the days, the first day of the week, the full date that screen readers read,
// and the date as the user types it.

final RegExp _iso = RegExp(r'^(\d{4})-(\d{2})-(\d{2})$');
final RegExp _separators = RegExp(r'[\s./-]+');
final RegExp _digits = RegExp(r'^\d+$');

/// Text with the first letter in uppercase, for a name on its own: Italian
/// writes the names of the months and of the days in lowercase.
String _capitalized(String text) => text[0].toUpperCase() + text.substring(1);

/// Dates in a language.
class DateLanguage {
  const DateLanguage._({
    required this._months,
    required this._shortMonths,
    required this._weekdays,
    required this._shortWeekdays,
    required this.today,
    required this.firstDayOfWeek,
    required this._isDayFirst,
    required this._at,
  });

  /// Dates in the language of a [code] such as `it`, or in English when the
  /// library does not have it.
  static DateLanguage of(String code) => code == 'it' ? _italian : _english;

  final List<String> _months;
  final List<String> _shortMonths;

  /// Names of the days, from Monday.
  final List<String> _weekdays;
  final List<String> _shortWeekdays;

  /// The word for today.
  final String today;

  /// Day on which the weeks start, as [DateTime.weekday].
  final int firstDayOfWeek;

  /// Whether the day is before the month in a date.
  final bool _isDayFirst;

  /// Word between a date and its time.
  final String _at;

  /// Name of the month of a [date], such as "December".
  String monthName(DateTime date) => _capitalized(_months[date.month - 1]);

  /// Short name of the month of a [date], such as "Dec".
  String shortMonthName(DateTime date) =>
      _capitalized(_shortMonths[date.month - 1]);

  /// Month and year of a [date], such as "December 2026".
  String monthTitle(DateTime date) => '${monthName(date)} ${date.year}';

  /// Name of the day of the week of a [date], such as "Thursday".
  String weekdayName(DateTime date) =>
      _capitalized(_weekdays[date.weekday - 1]);

  /// Short name of the day of the week of a [date], such as "Thu".
  String shortWeekdayName(DateTime date) =>
      _capitalized(_shortWeekdays[date.weekday - 1]);

  /// Full [date] for screen readers, such as "Thursday, December 3, 2026".
  String label(DateTime date) {
    final String weekday = _weekdays[date.weekday - 1];
    return '$weekday${_isDayFirst ? '' : ','} ${longLabel(date)}';
  }

  /// Long [date] to read, such as "December 3, 2026" or "3 dicembre 2026", or
  /// "December 3" without the year.
  String longLabel(DateTime date, {bool hasYear = true}) =>
      _dayOf(date, _months[date.month - 1], hasYear: hasYear);

  /// Short [date] to read, such as "Dec 3, 2026" or "3 dic 2026", or "Dec 3"
  /// without the year.
  String shortLabel(DateTime date, {bool hasYear = true}) =>
      _dayOf(date, _shortMonths[date.month - 1], hasYear: hasYear);

  /// A written [day] with its [time], such as "December 3, 2026 at 2:30 PM".
  String dayAt(String day, String time) => '$day $_at $time';

  String _dayOf(DateTime date, String month, {required bool hasYear}) {
    if (_isDayFirst) {
      return '${date.day} $month${hasYear ? ' ${date.year}' : ''}';
    }
    return '$month ${date.day}${hasYear ? ', ${date.year}' : ''}';
  }

  /// A [date] as the user types it: 12/03/2026 in English, 03/12/2026 in
  /// Italian.
  String format(DateTime date) {
    final String day = '${date.day}'.padLeft(2, '0');
    final String month = '${date.month}'.padLeft(2, '0');
    final String year = '${date.year}'.padLeft(4, '0');
    return _isDayFirst ? '$day/$month/$year' : '$month/$day/$year';
  }

  /// Date of a typed [text], or null when it is not a date that exists.
  ///
  /// The numbers are separated by `/`, `.`, `-` or spaces. A year of two digits
  /// is after 2000, unless the user [isTyping] and can add the other two. The
  /// format `2026-12-03` is valid in every language.
  DateTime? parse(String text, {bool isTyping = false}) {
    final RegExpMatch? iso = _iso.firstMatch(text.trim());
    if (iso != null) return _dateOf(iso[1]!, iso[2]!, iso[3]!);
    final List<String> parts = text.trim().split(_separators);
    if (parts.length != 3 || !parts.every(_digits.hasMatch)) return null;
    final [String first, String second, String year] = parts;
    if (year.length != 4 && (isTyping || year.length != 2)) return null;
    return _dateOf(
      year.length == 2 ? '20$year' : year,
      _isDayFirst ? second : first,
      _isDayFirst ? first : second,
    );
  }

  static DateTime? _dateOf(String yearText, String monthText, String dayText) {
    final int? year = int.tryParse(yearText);
    final int? month = int.tryParse(monthText);
    final int? day = int.tryParse(dayText);
    if (year == null || month == null || day == null) return null;
    final DateTime date = DateTime(year, month, day);
    // 31 April would be 1 May.
    return date.year == year && date.month == month && date.day == day
        ? date
        : null;
  }

  static const DateLanguage _english = DateLanguage._(
    months: <String>[
      'January',
      'February',
      'March',
      'April',
      'May',
      'June',
      'July',
      'August',
      'September',
      'October',
      'November',
      'December',
    ],
    shortMonths: <String>[
      'Jan',
      'Feb',
      'Mar',
      'Apr',
      'May',
      'Jun',
      'Jul',
      'Aug',
      'Sep',
      'Oct',
      'Nov',
      'Dec',
    ],
    weekdays: <String>[
      'Monday',
      'Tuesday',
      'Wednesday',
      'Thursday',
      'Friday',
      'Saturday',
      'Sunday',
    ],
    shortWeekdays: <String>['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    today: 'today',
    firstDayOfWeek: DateTime.sunday,
    isDayFirst: false,
    at: 'at',
  );

  static const DateLanguage _italian = DateLanguage._(
    months: <String>[
      'gennaio',
      'febbraio',
      'marzo',
      'aprile',
      'maggio',
      'giugno',
      'luglio',
      'agosto',
      'settembre',
      'ottobre',
      'novembre',
      'dicembre',
    ],
    shortMonths: <String>[
      'gen',
      'feb',
      'mar',
      'apr',
      'mag',
      'giu',
      'lug',
      'ago',
      'set',
      'ott',
      'nov',
      'dic',
    ],
    weekdays: <String>[
      'lunedì',
      'martedì',
      'mercoledì',
      'giovedì',
      'venerdì',
      'sabato',
      'domenica',
    ],
    shortWeekdays: <String>['lun', 'mar', 'mer', 'gio', 'ven', 'sab', 'dom'],
    today: 'oggi',
    firstDayOfWeek: DateTime.monday,
    isDayFirst: true,
    at: 'alle ore',
  );
}
