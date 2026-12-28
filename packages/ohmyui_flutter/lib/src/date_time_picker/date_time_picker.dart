// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file date_time_picker.dart
// @description OhmyuiDateTimePicker: a text field for a date with a time, with
// a button that opens a calendar next to the columns of the time, or above them
// on a phone, steps, limits, a clear button, a label and messages, in seven
// colors, three looks and five sizes.

import 'dart:math' as math;

import 'package:flutter/widgets.dart';

import '../calendar/calendar_dates.dart';
import '../calendar/calendar_grid.dart';
import '../calendar/calendar_panel.dart';
import '../calendar/date_language.dart';
import '../field/field_box.dart';
import '../field/field_size.dart';
import '../i18n/i18n.dart';
import '../i18n/interpolate.dart';
import '../i18n/messages.dart';
import '../icons/icons.dart';
import '../picker/picker_actions.dart';
import '../picker/picker_field.dart';
import '../theme/theme.dart';
import '../time_picker/clock.dart';
import '../time_picker/time.dart';
import '../time_picker/time_columns.dart';
import '../tokens/colors.dart';
import '../tokens/tokens.dart';
import '../utils/touch_target.dart';
import 'date_time.dart';

/// Color of a focused [OhmyuiDateTimePicker], of its chosen day and of its
/// chosen time.
enum OhmyuiDateTimePickerVariant {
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

/// Look of the field of an [OhmyuiDateTimePicker].
enum OhmyuiDateTimePickerAppearance {
  /// A border.
  outline,

  /// A gray background.
  filled,

  /// Nothing until the pointer or the focus is on it.
  ghost,
}

/// Size of an [OhmyuiDateTimePicker].
enum OhmyuiDateTimePickerSize {
  /// 28 pixels high.
  xs,

  /// 34 pixels high.
  sm,

  /// 42 pixels high.
  md,

  /// 52 pixels high.
  lg,

  /// 56 pixels high.
  xl,
}

/// Text field for a date with a time, with a button that opens a calendar and
/// the columns of the time.
///
/// The application keeps the value: [onChanged] gets the new one, null when the
/// user clears the field, and the field shows it when it is built again with
/// it. The value is a [DateTime] of the device, without a time zone. The dialog
/// changes it at once: Done closes it, Escape gives back the value that the
/// field had.
///
/// The user types the date in the format of the language of the application,
/// then the time: `12/07/2026, 2:30 PM` in English, `07/12/2026, 14:30` in
/// Italian. A date alone keeps the chosen time. With the keyboard, Alt and the
/// arrow down open the dialog.
///
/// ```dart
/// OhmyuiDateTimePicker(
///   label: 'Office hours',
///   value: appointment,
///   min: DateTime.now(),
///   minuteStep: 15,
///   onChanged: (DateTime? value) => setState(() => appointment = value),
/// )
/// ```
class OhmyuiDateTimePicker extends StatelessWidget {
  /// Creates a field for a date with a time.
  const OhmyuiDateTimePicker({
    super.key,
    this.min,
    this.max,
    this.isDateDisabled,
    this.initialMonth,
    this.firstDayOfWeek,
    this.showWeekNumbers = false,
    this.minuteStep = 1,
    this.secondStep = 1,
    this.showSeconds = false,
    this.hourCycle,
    this.initialTime,
    this.label = '',
    this.semanticLabel = '',
    this.placeholder = '',
    this.hint = '',
    this.errorMessage = '',
    this.successMessage = '',
    this.variant = OhmyuiDateTimePickerVariant.primary,
    this.appearance = OhmyuiDateTimePickerAppearance.outline,
    this.size = OhmyuiDateTimePickerSize.md,
    this.clearable = false,
    this.disabled = false,
    this.required = false,
    this.focusNode,
    required this.value,
    required this.onChanged,
  }) : assert(
         minuteStep >= 1 && minuteStep <= 60,
         'The step of the minutes goes from 1 to 60.',
       ),
       assert(
         secondStep >= 1 && secondStep <= 60,
         'The step of the seconds goes from 1 to 60.',
       );

  /// Width of the screen from which the calendar is next to the time.
  static const double _wideScreen = 600;

  /// Earliest date and time that can be chosen.
  final DateTime? min;

  /// Latest date and time that can be chosen.
  final DateTime? max;

  /// Tells which days cannot be chosen, such as the holidays.
  final bool Function(DateTime date)? isDateDisabled;

  /// Month that the calendar shows when no day is chosen. When null, the
  /// current one.
  final DateTime? initialMonth;

  /// Day on which the weeks start, such as [DateTime.monday]. When null, the
  /// one of the language: Sunday in English, Monday in Italian.
  final int? firstDayOfWeek;

  /// Whether each week of the calendar has its number of the year (ISO 8601).
  final bool showWeekNumbers;

  /// Minutes between two times that can be chosen, from the start of the hour.
  final int minuteStep;

  /// Seconds between two times that can be chosen, with [showSeconds].
  final int secondStep;

  /// Whether the time has the seconds.
  final bool showSeconds;

  /// Hours of the clock. When null, 24 on a phone that is set to them, or else
  /// the ones of the language: 12 in English, 24 in Italian.
  final OhmyuiHourCycle? hourCycle;

  /// Time of a day that is chosen before any time. When null, the current one.
  final OhmyuiTime? initialTime;

  /// Text above the field.
  final String label;

  /// Name that screen readers read without a [label]. When empty, "Choose date
  /// and time" in the language of the application.
  final String semanticLabel;

  /// Text shown in the empty field. When empty, the format of the value.
  final String placeholder;

  /// Help text below the field. An error or success message replaces it.
  final String hint;

  /// Error message below the field. When set, the field is in the error state.
  final String errorMessage;

  /// Success message below the field. When set without an error message, the
  /// field is in the success state.
  final String successMessage;

  /// Color of the focused field, of the chosen day and of the chosen time.
  final OhmyuiDateTimePickerVariant variant;

  /// Look of the field.
  final OhmyuiDateTimePickerAppearance appearance;

  /// Size of the field and of the dialog.
  final OhmyuiDateTimePickerSize size;

  /// Whether a button clears the value.
  final bool clearable;

  /// Whether the field is disabled. It is also disabled when its group is, or
  /// without [onChanged].
  final bool disabled;

  /// Whether a value is required.
  final bool required;

  /// Focus of the field.
  final FocusNode? focusNode;

  /// Chosen date and time, or null when there are none.
  final DateTime? value;

  /// Called with the date and the time when the user changes them, or with null
  /// when the user clears the field.
  final ValueChanged<DateTime?>? onChanged;

  @override
  Widget build(BuildContext context) {
    final DateLanguage language = DateLanguage.of(
      OhmyuiI18n.languageOf(context),
    );
    final OhmyuiMessages messages = OhmyuiI18n.of(context);
    final OhmyuiTimePickerMessages timeTexts = messages.timePicker;
    final OhmyuiHourCycle cycle = hourCycleOf(context, hourCycle);
    final DateTimeRules rules = DateTimeRules(
      min: min,
      max: max,
      isDateDisabled: isDateDisabled,
      minuteStep: minuteStep,
      secondStep: secondStep,
      hasSeconds: showSeconds,
    );
    // Without what the field does not show.
    final DateTime? chosen = switch (value) {
      final DateTime date => DateTime(
        date.year,
        date.month,
        date.day,
        date.hour,
        date.minute,
        showSeconds ? date.second : 0,
      ),
      null => null,
    };
    String timeOfDate(DateTime date) => formatClock(
      clockOfDate(date),
      timeTexts,
      cycle,
      hasSeconds: showSeconds,
    );

    return PickerField<DateTime>(
      value: chosen,
      format: (DateTime date) =>
          joinDateTime(language.format(date), timeOfDate(date)),
      parse: (String text, {required bool isTyping}) => rules.parse(
        text,
        language,
        timeTexts,
        cycle,
        chosen: chosen,
        initialTime: initialTime,
        isTyping: isTyping,
      ),
      icon: OhmyuiIcons.calendarClock,
      texts: (
        choose: messages.dateTimePicker.choose,
        toggle: chosen == null
            ? messages.dateTimePicker.choose
            : interpolate(messages.dateTimePicker.change, <String, Object>{
                'date': language.label(chosen),
                'time': timeOfDate(chosen),
              }),
        clear: timeTexts.clear,
        format: joinDateTime(
          messages.datePicker.format,
          clockFormat(timeTexts, cycle, hasSeconds: showSeconds),
        ),
      ),
      // The keyboard for the numbers does not have AM and PM.
      keyboardType: cycle == OhmyuiHourCycle.h12
          ? TextInputType.text
          : TextInputType.datetime,
      label: label,
      semanticLabel: semanticLabel,
      placeholder: placeholder,
      hint: hint,
      errorMessage: errorMessage,
      successMessage: successMessage,
      color: _colorOf(OhmyuiTheme.of(context).colors),
      appearance: switch (appearance) {
        OhmyuiDateTimePickerAppearance.outline => FieldAppearance.outline,
        OhmyuiDateTimePickerAppearance.filled => FieldAppearance.filled,
        OhmyuiDateTimePickerAppearance.ghost => FieldAppearance.ghost,
      },
      size: switch (size) {
        OhmyuiDateTimePickerSize.xs => FieldSize.xs,
        OhmyuiDateTimePickerSize.sm => FieldSize.sm,
        OhmyuiDateTimePickerSize.md => FieldSize.md,
        OhmyuiDateTimePickerSize.lg => FieldSize.lg,
        OhmyuiDateTimePickerSize.xl => FieldSize.xl,
      },
      clearable: clearable,
      disabled: disabled,
      required: required,
      focusNode: focusNode,
      onChanged: onChanged,
      isReversible: true,
      dialogBuilder: (BuildContext context, PickerDialog<DateTime> dialog) =>
          _dialog(context, chosen, rules, cycle, dialog),
    );
  }

  Widget _dialog(
    BuildContext context,
    DateTime? chosen,
    DateTimeRules rules,
    OhmyuiHourCycle cycle,
    PickerDialog<DateTime> dialog,
  ) {
    final OhmyuiThemeData theme = OhmyuiTheme.of(context);
    final OhmyuiColorSet color = _colorOf(theme.colors);
    final (
      CalendarSize calendarSize,
      TimeColumnsSize columnsSize,
    ) = switch (size) {
      OhmyuiDateTimePickerSize.xs ||
      OhmyuiDateTimePickerSize.sm => (CalendarSize.sm, TimeColumnsSize.sm),
      OhmyuiDateTimePickerSize.md ||
      OhmyuiDateTimePickerSize.lg => (CalendarSize.md, TimeColumnsSize.md),
      OhmyuiDateTimePickerSize.xl => (CalendarSize.lg, TimeColumnsSize.lg),
    };
    final DateTime day = rules.dayOf(chosen);
    final ClockRules clock = rules.clockOn(day);
    final int start = startClock(initialTime, clock);
    final DateTime? now = rules.now();
    void change(DateTime? date) {
      if (date != null) dialog.change(date);
    }

    final Widget calendar = CalendarPanel(
      selection: selectionOf(day: chosen),
      isRange: false,
      limits: rules.days,
      initialMonth: initialMonth,
      firstDayOfWeek: firstDayOfWeek,
      showWeekNumbers: showWeekNumbers,
      color: color,
      size: calendarSize,
      autofocus: true,
      onChosen: (OhmyuiDateRange days) => change(
        rules.nearestOn(
          days.start,
          chosen == null ? start : clockOfDate(chosen),
        ),
      ),
    );
    final Widget columns = TimeColumns(
      chosen: chosen == null ? null : clockOfDate(chosen),
      start: start,
      rules: clock,
      cycle: cycle,
      color: color,
      size: columnsSize,
      onChanged: (int seconds) => dialog.change(dayAt(day, seconds)),
      onDone: dialog.close,
    );

    final double calendarWidth = CalendarPanel.widthOf(
      calendarSize,
      showWeekNumbers: showWeekNumbers,
    );
    final double columnsWidth = TimeColumns.widthOf(columnsSize, clock, cycle);
    final bool isWide = MediaQuery.sizeOf(context).width >= _wideScreen;
    final BorderSide line = BorderSide(color: theme.colors.borderDefault);
    const double gap = OhmyuiTokens.spacing3;
    const double border = OhmyuiTokens.borderWidthXs;
    return ConstrainedBox(
      constraints: BoxConstraints(
        maxWidth: isWide
            ? calendarWidth + columnsWidth + 2 * gap + border
            : math.max(calendarWidth, columnsWidth),
      ),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        crossAxisAlignment: CrossAxisAlignment.stretch,
        spacing: OhmyuiTokens.spacing2,
        children: <Widget>[
          if (isWide)
            // The columns are as high as the calendar.
            Stack(
              children: <Widget>[
                Padding(
                  padding: EdgeInsetsDirectional.only(
                    end: columnsWidth + 2 * gap + border,
                  ),
                  child: calendar,
                ),
                PositionedDirectional(
                  top: 0,
                  bottom: 0,
                  end: 0,
                  width: columnsWidth + gap + border,
                  child: DecoratedBox(
                    decoration: BoxDecoration(
                      border: BorderDirectional(start: line),
                    ),
                    child: Padding(
                      padding: const EdgeInsetsDirectional.only(
                        start: gap + border,
                      ),
                      child: columns,
                    ),
                  ),
                ),
              ],
            )
          else ...<Widget>[
            // It keeps its own width on a screen that is wider than it.
            Align(heightFactor: 1, child: calendar),
            DecoratedBox(
              decoration: BoxDecoration(border: Border(top: line)),
              child: Padding(
                padding: const EdgeInsets.only(
                  top: OhmyuiTokens.spacing2 + border,
                ),
                child: Center(
                  heightFactor: 1,
                  child: SizedBox(
                    width: columnsWidth,
                    height: TimeColumns.heightOf(
                      columnsSize,
                      isTouchPlatform ? 3 : 4,
                    ),
                    child: columns,
                  ),
                ),
              ),
            ),
          ],
          PickerActions(
            color: color,
            onNow: now == null
                ? null
                : () {
                    dialog.change(now);
                    dialog.close();
                  },
            onDone: dialog.close,
          ),
        ],
      ),
    );
  }

  OhmyuiColorSet _colorOf(OhmyuiColors colors) => switch (variant) {
    OhmyuiDateTimePickerVariant.primary => colors.primary,
    OhmyuiDateTimePickerVariant.secondary => colors.secondary,
    OhmyuiDateTimePickerVariant.tertiary => colors.tertiary,
    OhmyuiDateTimePickerVariant.success => colors.success,
    OhmyuiDateTimePickerVariant.warning => colors.warning,
    OhmyuiDateTimePickerVariant.error => colors.error,
    OhmyuiDateTimePickerVariant.info => colors.info,
  };
}
