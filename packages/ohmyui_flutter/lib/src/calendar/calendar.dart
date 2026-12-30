// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file calendar.dart
// @description OhmyuiCalendar: the days of a month to choose one of them, or a
// range, with the views of the months and of the years, limits, days that
// cannot be chosen and week numbers, in seven colors and three sizes.

import 'package:flutter/widgets.dart';

import '../field/fieldset.dart';
import '../theme/theme.dart';
import '../tokens/colors.dart';
import 'calendar_dates.dart';
import 'calendar_grid.dart';
import 'calendar_panel.dart';

/// Color of the chosen days of an [OhmyuiCalendar].
enum OhmyuiCalendarVariant {
  /// Primary color.
  primary,

  /// Secondary color.
  secondary,

  /// Tertiary color.
  tertiary,

  /// Success color.
  success,

  /// Warning color.
  warning,

  /// Error color.
  error,

  /// Info color.
  info,
}

/// Size of the days of an [OhmyuiCalendar]. On a phone they have more space
/// around them, for the fingers.
enum OhmyuiCalendarSize {
  /// 32 pixels.
  sm,

  /// 40 pixels.
  md,

  /// 48 pixels.
  lg,
}

/// Days of a month to choose one of them, or a range.
///
/// The application keeps the value: `onChanged` gets the new one, and the
/// calendar shows it when it is built again with it. A date is a [DateTime] at
/// midnight: its time does not count.
///
/// The title opens the months, then the years. On a phone a swipe changes the
/// page. With the keyboard, the arrows move by day and by week, Home and End to
/// the ends of the week, Page Up and Page Down by month, with Shift by year.
/// The names of the months and the first day of the week are the ones of the
/// language of the application, in English or in Italian.
///
/// ```dart
/// OhmyuiCalendar(
///   semanticLabel: 'Exam date',
///   value: date,
///   min: DateTime.now(),
///   onChanged: (DateTime value) => setState(() => date = value),
/// )
/// ```
class OhmyuiCalendar extends StatelessWidget {
  /// Creates a calendar that chooses a day.
  const OhmyuiCalendar({
    super.key,
    this.min,
    this.max,
    this.isDateDisabled,
    this.initialMonth,
    this.firstDayOfWeek,
    this.showWeekNumbers = false,
    this.variant = OhmyuiCalendarVariant.primary,
    this.size = OhmyuiCalendarSize.md,
    this.bordered = false,
    this.disabled = false,
    this.semanticLabel = '',
    required this.value,
    required this.onChanged,
    this.onMonthChanged,
  }) : assert(
         firstDayOfWeek == null || (firstDayOfWeek >= 1 && firstDayOfWeek <= 7),
         'The first day of the week goes from DateTime.monday to '
         'DateTime.sunday.',
       ),
       isRange = false,
       range = null,
       onRangeChanged = null,
       onRangeStarted = null;

  /// Creates a calendar that chooses a range of days.
  ///
  /// [onChanged] gets the range when the user has chosen both its days, and
  /// [onStarted] the first one, for example to limit the last one with
  /// [isDateDisabled].
  const OhmyuiCalendar.range({
    super.key,
    this.min,
    this.max,
    this.isDateDisabled,
    this.initialMonth,
    this.firstDayOfWeek,
    this.showWeekNumbers = false,
    this.variant = OhmyuiCalendarVariant.primary,
    this.size = OhmyuiCalendarSize.md,
    this.bordered = false,
    this.disabled = false,
    this.semanticLabel = '',
    required OhmyuiDateRange? value,
    required ValueChanged<OhmyuiDateRange>? onChanged,
    ValueChanged<DateTime>? onStarted,
    this.onMonthChanged,
  }) : assert(
         firstDayOfWeek == null || (firstDayOfWeek >= 1 && firstDayOfWeek <= 7),
         'The first day of the week goes from DateTime.monday to '
         'DateTime.sunday.',
       ),
       isRange = true,
       range = value,
       onRangeChanged = onChanged,
       onRangeStarted = onStarted,
       value = null,
       onChanged = null;

  /// Earliest day that can be chosen.
  final DateTime? min;

  /// Latest day that can be chosen.
  final DateTime? max;

  /// Tells which days cannot be chosen, such as the holidays.
  final bool Function(DateTime date)? isDateDisabled;

  /// Month shown when no day is chosen. When null, the current one.
  final DateTime? initialMonth;

  /// Day on which the weeks start, such as [DateTime.monday]. When null, the
  /// one of the language: Sunday in English, Monday in Italian.
  final int? firstDayOfWeek;

  /// Whether each week has its number of the year (ISO 8601).
  final bool showWeekNumbers;

  /// Color of the chosen days.
  final OhmyuiCalendarVariant variant;

  /// Size of the days.
  final OhmyuiCalendarSize size;

  /// Whether the calendar has a border and a background of its own.
  final bool bordered;

  /// Whether no day can be chosen. The calendar is also disabled when its group
  /// is, or without the function to call when the value changes.
  final bool disabled;

  /// Name that screen readers read, such as "Exam date".
  final String semanticLabel;

  /// Whether the user chooses a range.
  final bool isRange;

  /// Chosen day, or null when there is none.
  final DateTime? value;

  /// Chosen range, or null when there is none.
  final OhmyuiDateRange? range;

  /// Called with the day that the user chooses.
  final ValueChanged<DateTime>? onChanged;

  /// Called with the range when the user has chosen both its days.
  final ValueChanged<OhmyuiDateRange>? onRangeChanged;

  /// Called with the first day of a new range.
  final ValueChanged<DateTime>? onRangeStarted;

  /// Called with the first day of the month shown when the user changes it.
  final ValueChanged<DateTime>? onMonthChanged;

  @override
  Widget build(BuildContext context) {
    return CalendarPanel(
      selection: selectionOf(day: value, range: range),
      isRange: isRange,
      limits: DateLimits(min: min, max: max, isDisabled: isDateDisabled),
      initialMonth: initialMonth,
      firstDayOfWeek: firstDayOfWeek,
      showWeekNumbers: showWeekNumbers,
      color: _colorOf(OhmyuiTheme.of(context).colors),
      size: switch (size) {
        OhmyuiCalendarSize.sm => CalendarSize.sm,
        OhmyuiCalendarSize.md => CalendarSize.md,
        OhmyuiCalendarSize.lg => CalendarSize.lg,
      },
      bordered: bordered,
      disabled:
          disabled ||
          (isRange ? onRangeChanged == null : onChanged == null) ||
          FieldsetScope.disabledOf(context),
      semanticLabel: semanticLabel,
      onChosen: (OhmyuiDateRange chosen) =>
          isRange ? onRangeChanged!(chosen) : onChanged!(chosen.start),
      onStartChosen: onRangeStarted,
      onMonthChanged: onMonthChanged,
    );
  }

  OhmyuiColorSet _colorOf(OhmyuiColors colors) => switch (variant) {
    OhmyuiCalendarVariant.primary => colors.primary,
    OhmyuiCalendarVariant.secondary => colors.secondary,
    OhmyuiCalendarVariant.tertiary => colors.tertiary,
    OhmyuiCalendarVariant.success => colors.success,
    OhmyuiCalendarVariant.warning => colors.warning,
    OhmyuiCalendarVariant.error => colors.error,
    OhmyuiCalendarVariant.info => colors.info,
  };
}
