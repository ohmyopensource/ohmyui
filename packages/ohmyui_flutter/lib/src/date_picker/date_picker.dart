// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file date_picker.dart
// @description OhmyuiDatePicker: a text field for a date, or for a range of
// dates, with a button that opens a calendar, limits, a clear button, a label
// and messages, in seven colors, three looks and five sizes.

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
import '../picker/picker_field.dart';
import '../theme/theme.dart';
import '../tokens/colors.dart';
import 'date_text.dart';

/// Color of a focused [OhmyuiDatePicker] and of its chosen days.
enum OhmyuiDatePickerVariant {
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

/// Look of the field of an [OhmyuiDatePicker].
enum OhmyuiDatePickerAppearance {
  /// A border.
  outline,

  /// A gray background.
  filled,

  /// Nothing until the pointer or the focus is on it.
  ghost,
}

/// Size of an [OhmyuiDatePicker].
enum OhmyuiDatePickerSize {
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

/// Text field for a date, with a button that opens a calendar.
///
/// The application keeps the value: `onChanged` gets the new one, null when the
/// user clears the field, and the field shows it when it is built again with
/// it. A date is a [DateTime] at midnight: its time does not count.
///
/// The user types the date in the format of the language of the application,
/// `mm/dd/yyyy` in English and `dd/mm/yyyy` in Italian; a text that is not a
/// date that can be chosen goes away when the user leaves the field. With the
/// keyboard, Alt and the arrow down open the calendar, and Escape closes it.
///
/// ```dart
/// OhmyuiDatePicker(
///   label: 'Exam date',
///   value: date,
///   min: DateTime.now(),
///   onChanged: (DateTime? value) => setState(() => date = value),
/// )
/// ```
class OhmyuiDatePicker extends StatelessWidget {
  /// Creates a field for a date.
  const OhmyuiDatePicker({
    super.key,
    this.min,
    this.max,
    this.isDateDisabled,
    this.initialMonth,
    this.firstDayOfWeek,
    this.showWeekNumbers = false,
    this.label = '',
    this.semanticLabel = '',
    this.placeholder = '',
    this.hint = '',
    this.errorMessage = '',
    this.successMessage = '',
    this.variant = OhmyuiDatePickerVariant.primary,
    this.appearance = OhmyuiDatePickerAppearance.outline,
    this.size = OhmyuiDatePickerSize.md,
    this.clearable = false,
    this.disabled = false,
    this.required = false,
    this.focusNode,
    required this.value,
    required this.onChanged,
  }) : isRange = false,
       range = null,
       onRangeChanged = null,
       onRangeStarted = null;

  /// Creates a field for a range of dates.
  ///
  /// The calendar closes when the user has chosen both the days. [onStarted]
  /// gets the first one, for example to limit the last one with
  /// [isDateDisabled].
  const OhmyuiDatePicker.range({
    super.key,
    this.min,
    this.max,
    this.isDateDisabled,
    this.initialMonth,
    this.firstDayOfWeek,
    this.showWeekNumbers = false,
    this.label = '',
    this.semanticLabel = '',
    this.placeholder = '',
    this.hint = '',
    this.errorMessage = '',
    this.successMessage = '',
    this.variant = OhmyuiDatePickerVariant.primary,
    this.appearance = OhmyuiDatePickerAppearance.outline,
    this.size = OhmyuiDatePickerSize.md,
    this.clearable = false,
    this.disabled = false,
    this.required = false,
    this.focusNode,
    required OhmyuiDateRange? value,
    required ValueChanged<OhmyuiDateRange?>? onChanged,
    ValueChanged<DateTime>? onStarted,
  }) : isRange = true,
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

  /// Month that the calendar shows when no day is chosen. When null, the
  /// current one.
  final DateTime? initialMonth;

  /// Day on which the weeks start, such as [DateTime.monday]. When null, the
  /// one of the language: Sunday in English, Monday in Italian.
  final int? firstDayOfWeek;

  /// Whether each week of the calendar has its number of the year (ISO 8601).
  final bool showWeekNumbers;

  /// Text above the field.
  final String label;

  /// Name that screen readers read without a [label]. When empty, "Choose date"
  /// in the language of the application.
  final String semanticLabel;

  /// Text shown in the empty field. When empty, the format of the date.
  final String placeholder;

  /// Help text below the field. An error or success message replaces it.
  final String hint;

  /// Error message below the field. When set, the field is in the error state.
  final String errorMessage;

  /// Success message below the field. When set without an error message, the
  /// field is in the success state.
  final String successMessage;

  /// Color of the focused field and of the chosen days.
  final OhmyuiDatePickerVariant variant;

  /// Look of the field.
  final OhmyuiDatePickerAppearance appearance;

  /// Size of the field and of the calendar.
  final OhmyuiDatePickerSize size;

  /// Whether a button clears the value.
  final bool clearable;

  /// Whether the field is disabled. It is also disabled when its group is, or
  /// without the function to call when the value changes.
  final bool disabled;

  /// Whether a value is required.
  final bool required;

  /// Focus of the field.
  final FocusNode? focusNode;

  /// Whether the user chooses a range.
  final bool isRange;

  /// Chosen day, or null when there is none.
  final DateTime? value;

  /// Chosen range, or null when there is none.
  final OhmyuiDateRange? range;

  /// Called with the day when the user changes it, or with null when the user
  /// clears the field.
  final ValueChanged<DateTime?>? onChanged;

  /// Called with the range when the user changes it, or with null when the user
  /// clears the field.
  final ValueChanged<OhmyuiDateRange?>? onRangeChanged;

  /// Called with the first day of a new range, chosen in the calendar.
  final ValueChanged<DateTime>? onRangeStarted;

  @override
  Widget build(BuildContext context) {
    final DateLanguage language = DateLanguage.of(
      OhmyuiI18n.languageOf(context),
    );
    final OhmyuiDatePickerMessages texts = OhmyuiI18n.of(context).datePicker;
    final DateLimits limits = DateLimits(
      min: min,
      max: max,
      isDisabled: isDateDisabled,
    );
    final CalendarSelection selection = selectionOf(day: value, range: range);
    final (:DateTime? start, :DateTime? end) = selection;

    if (isRange) {
      return _field<OhmyuiDateRange>(
        context,
        value: start == null || end == null ? null : (start: start, end: end),
        format: (OhmyuiDateRange value) =>
            joinDays(language.format(value.start), language.format(value.end)),
        parse: (String text, {required bool isTyping}) =>
            parseDays(text, language, limits, isTyping: isTyping),
        texts: (
          choose: texts.chooseRange,
          toggle: start == null || end == null
              ? texts.chooseRange
              : interpolate(texts.changeRange, <String, Object>{
                  'start': language.label(start),
                  'end': language.label(end),
                }),
          clear: texts.clear,
          format: joinDays(texts.format, texts.format),
        ),
        onChanged: onRangeChanged,
        calendarBuilder: (ValueChanged<OhmyuiDateRange> onChosen) =>
            _calendar(context, selection, limits, onChosen),
      );
    }
    return _field<DateTime>(
      context,
      value: start,
      format: language.format,
      parse: (String text, {required bool isTyping}) =>
          parseDay(text, language, limits, isTyping: isTyping),
      texts: (
        choose: texts.choose,
        toggle: start == null
            ? texts.choose
            : interpolate(texts.change, <String, Object>{
                'date': language.label(start),
              }),
        clear: texts.clear,
        format: texts.format,
      ),
      onChanged: onChanged,
      calendarBuilder: (ValueChanged<DateTime> onChosen) => _calendar(
        context,
        selection,
        limits,
        (OhmyuiDateRange chosen) => onChosen(chosen.start),
      ),
    );
  }

  Widget _field<T extends Object>(
    BuildContext context, {
    required T? value,
    required String Function(T value) format,
    required T? Function(String text, {required bool isTyping}) parse,
    required PickerTexts texts,
    required ValueChanged<T?>? onChanged,
    required Widget Function(ValueChanged<T> onChosen) calendarBuilder,
  }) {
    return PickerField<T>(
      value: value,
      format: format,
      parse: parse,
      icon: OhmyuiIcons.calendar,
      texts: texts,
      keyboardType: TextInputType.datetime,
      label: label,
      semanticLabel: semanticLabel,
      placeholder: placeholder,
      hint: hint,
      errorMessage: errorMessage,
      successMessage: successMessage,
      color: _colorOf(OhmyuiTheme.of(context).colors),
      appearance: switch (appearance) {
        OhmyuiDatePickerAppearance.outline => FieldAppearance.outline,
        OhmyuiDatePickerAppearance.filled => FieldAppearance.filled,
        OhmyuiDatePickerAppearance.ghost => FieldAppearance.ghost,
      },
      size: switch (size) {
        OhmyuiDatePickerSize.xs => FieldSize.xs,
        OhmyuiDatePickerSize.sm => FieldSize.sm,
        OhmyuiDatePickerSize.md => FieldSize.md,
        OhmyuiDatePickerSize.lg => FieldSize.lg,
        OhmyuiDatePickerSize.xl => FieldSize.xl,
      },
      clearable: clearable,
      disabled: disabled,
      required: required,
      focusNode: focusNode,
      onChanged: onChanged,
      dialogBuilder: (BuildContext context, PickerDialog<T> dialog) =>
          calendarBuilder((T value) {
            dialog.close();
            dialog.change(value);
          }),
    );
  }

  Widget _calendar(
    BuildContext context,
    CalendarSelection selection,
    DateLimits limits,
    ValueChanged<OhmyuiDateRange> onChosen,
  ) {
    return CalendarPanel(
      selection: selection,
      isRange: isRange,
      limits: limits,
      initialMonth: initialMonth,
      firstDayOfWeek: firstDayOfWeek,
      showWeekNumbers: showWeekNumbers,
      color: _colorOf(OhmyuiTheme.of(context).colors),
      size: switch (size) {
        OhmyuiDatePickerSize.xs || OhmyuiDatePickerSize.sm => CalendarSize.sm,
        OhmyuiDatePickerSize.md || OhmyuiDatePickerSize.lg => CalendarSize.md,
        OhmyuiDatePickerSize.xl => CalendarSize.lg,
      },
      autofocus: true,
      onChosen: onChosen,
      onStartChosen: onRangeStarted,
    );
  }

  OhmyuiColorSet _colorOf(OhmyuiColors colors) => switch (variant) {
    OhmyuiDatePickerVariant.primary => colors.primary,
    OhmyuiDatePickerVariant.secondary => colors.secondary,
    OhmyuiDatePickerVariant.tertiary => colors.tertiary,
    OhmyuiDatePickerVariant.success => colors.success,
    OhmyuiDatePickerVariant.warning => colors.warning,
    OhmyuiDatePickerVariant.error => colors.error,
    OhmyuiDatePickerVariant.info => colors.info,
  };
}
