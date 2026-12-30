// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file time_picker.dart
// @description OhmyuiTimePicker: a text field for a time of the day, with a
// button that opens the columns of the hours, of the minutes, of the seconds
// and of AM and PM, steps, limits, a clear button, a label and messages, in
// seven colors, three looks and five sizes.

import 'package:flutter/widgets.dart';

import '../field/field_box.dart';
import '../field/field_size.dart';
import '../i18n/i18n.dart';
import '../i18n/interpolate.dart';
import '../i18n/messages.dart';
import '../icons/icons.dart';
import '../picker/picker_actions.dart';
import '../picker/picker_field.dart';
import '../theme/theme.dart';
import '../tokens/colors.dart';
import '../tokens/tokens.dart';
import '../utils/touch_target.dart';
import 'clock.dart';
import 'time.dart';
import 'time_columns.dart';

/// Color of a focused [OhmyuiTimePicker] and of its chosen options.
enum OhmyuiTimePickerVariant {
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

/// Look of the field of an [OhmyuiTimePicker].
enum OhmyuiTimePickerAppearance {
  /// A border.
  outline,

  /// A gray background.
  filled,

  /// Nothing until the pointer or the focus is on it.
  ghost,
}

/// Size of an [OhmyuiTimePicker].
enum OhmyuiTimePickerSize {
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

/// Text field for a time of the day, with a button that opens a column for each
/// part of it.
///
/// The application keeps the value: [onChanged] gets the new one, null when the
/// user clears the field, and the field shows it when it is built again with
/// it. The columns change it at once: Done closes them, Escape gives back the
/// time that the field had.
///
/// The user types the time as `2:30 PM` or as `14:30`; it moves to the nearest
/// step, and a text that is not a time that can be chosen goes away when the
/// user leaves the field. With the keyboard, Alt and the arrow down open the
/// columns.
///
/// ```dart
/// OhmyuiTimePicker(
///   label: 'Start of the lesson',
///   value: time,
///   minuteStep: 15,
///   min: const OhmyuiTime(8, 30),
///   onChanged: (OhmyuiTime? value) => setState(() => time = value),
/// )
/// ```
class OhmyuiTimePicker extends StatelessWidget {
  /// Creates a field for a time.
  const OhmyuiTimePicker({
    super.key,
    this.min,
    this.max,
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
    this.variant = OhmyuiTimePickerVariant.primary,
    this.appearance = OhmyuiTimePickerAppearance.outline,
    this.size = OhmyuiTimePickerSize.md,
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

  /// Earliest time that can be chosen.
  final OhmyuiTime? min;

  /// Latest time that can be chosen.
  final OhmyuiTime? max;

  /// Minutes between two times that can be chosen, from the start of the hour.
  final int minuteStep;

  /// Seconds between two times that can be chosen, with [showSeconds].
  final int secondStep;

  /// Whether the time has the seconds.
  final bool showSeconds;

  /// Hours of the clock. When null, 24 on a phone that is set to them, or else
  /// the ones of the language: 12 in English, 24 in Italian.
  final OhmyuiHourCycle? hourCycle;

  /// Time that the columns show when no time is chosen. When null, the current
  /// one.
  final OhmyuiTime? initialTime;

  /// Text above the field.
  final String label;

  /// Name that screen readers read without a [label]. When empty, "Choose time"
  /// in the language of the application.
  final String semanticLabel;

  /// Text shown in the empty field. When empty, the format of the time.
  final String placeholder;

  /// Help text below the field. An error or success message replaces it.
  final String hint;

  /// Error message below the field. When set, the field is in the error state.
  final String errorMessage;

  /// Success message below the field. When set without an error message, the
  /// field is in the success state.
  final String successMessage;

  /// Color of the focused field and of the chosen options.
  final OhmyuiTimePickerVariant variant;

  /// Look of the field.
  final OhmyuiTimePickerAppearance appearance;

  /// Size of the field and of the columns.
  final OhmyuiTimePickerSize size;

  /// Whether a button clears the value.
  final bool clearable;

  /// Whether the field is disabled. It is also disabled when its group is, or
  /// without [onChanged].
  final bool disabled;

  /// Whether a value is required.
  final bool required;

  /// Focus of the field.
  final FocusNode? focusNode;

  /// Chosen time, or null when there is none.
  final OhmyuiTime? value;

  /// Called with the time when the user changes it, or with null when the user
  /// clears the field.
  final ValueChanged<OhmyuiTime?>? onChanged;

  @override
  Widget build(BuildContext context) {
    final OhmyuiTimePickerMessages texts = OhmyuiI18n.of(context).timePicker;
    final OhmyuiHourCycle cycle = hourCycleOf(context, hourCycle);
    final ClockRules rules = (
      minuteStep: minuteStep,
      secondStep: secondStep,
      hasSeconds: showSeconds,
      min: switch (min) {
        final OhmyuiTime min => clockOf(min),
        null => 0,
      },
      max: switch (max) {
        final OhmyuiTime max => clockOf(max),
        null => daySeconds - 1,
      },
    );
    final OhmyuiTime? chosen = switch (value) {
      OhmyuiTime(:final int hour, :final int minute, :final int second) =>
        OhmyuiTime(hour, minute, showSeconds ? second : 0),
      null => null,
    };
    String format(OhmyuiTime time) =>
        formatClock(clockOf(time), texts, cycle, hasSeconds: showSeconds);

    return PickerField<OhmyuiTime>(
      value: chosen,
      format: format,
      parse: (String text, {required bool isTyping}) =>
          switch (parseClock(text, texts, cycle, rules, isTyping: isTyping)) {
            final int seconds => timeOf(seconds),
            null => null,
          },
      icon: OhmyuiIcons.clock,
      texts: (
        choose: texts.choose,
        toggle: chosen == null
            ? texts.choose
            : interpolate(texts.change, <String, Object>{
                'time': format(chosen),
              }),
        clear: texts.clear,
        format: clockFormat(texts, cycle, hasSeconds: showSeconds),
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
        OhmyuiTimePickerAppearance.outline => FieldAppearance.outline,
        OhmyuiTimePickerAppearance.filled => FieldAppearance.filled,
        OhmyuiTimePickerAppearance.ghost => FieldAppearance.ghost,
      },
      size: switch (size) {
        OhmyuiTimePickerSize.xs => FieldSize.xs,
        OhmyuiTimePickerSize.sm => FieldSize.sm,
        OhmyuiTimePickerSize.md => FieldSize.md,
        OhmyuiTimePickerSize.lg => FieldSize.lg,
        OhmyuiTimePickerSize.xl => FieldSize.xl,
      },
      clearable: clearable,
      disabled: disabled,
      required: required,
      focusNode: focusNode,
      onChanged: onChanged,
      isReversible: true,
      dialogBuilder: (BuildContext context, PickerDialog<OhmyuiTime> dialog) =>
          _dialog(context, chosen, rules, cycle, dialog),
    );
  }

  Widget _dialog(
    BuildContext context,
    OhmyuiTime? chosen,
    ClockRules rules,
    OhmyuiHourCycle cycle,
    PickerDialog<OhmyuiTime> dialog,
  ) {
    final OhmyuiColorSet color = _colorOf(OhmyuiTheme.of(context).colors);
    final TimeColumnsSize columnsSize = switch (size) {
      OhmyuiTimePickerSize.xs || OhmyuiTimePickerSize.sm => TimeColumnsSize.sm,
      OhmyuiTimePickerSize.md || OhmyuiTimePickerSize.lg => TimeColumnsSize.md,
      OhmyuiTimePickerSize.xl => TimeColumnsSize.lg,
    };
    final int? now = currentClock(rules);
    // The buttons can be wider than two columns.
    return IntrinsicWidth(
      child: Column(
        mainAxisSize: MainAxisSize.min,
        crossAxisAlignment: CrossAxisAlignment.stretch,
        spacing: OhmyuiTokens.spacing2,
        children: <Widget>[
          SizedBox(
            width: TimeColumns.widthOf(columnsSize, rules, cycle),
            height: TimeColumns.heightOf(columnsSize, isTouchPlatform ? 5 : 7),
            child: TimeColumns(
              chosen: chosen == null ? null : clockOf(chosen),
              start: startClock(initialTime, rules),
              rules: rules,
              cycle: cycle,
              color: color,
              size: columnsSize,
              autofocus: true,
              onChanged: (int seconds) => dialog.change(timeOf(seconds)),
              onDone: dialog.close,
            ),
          ),
          PickerActions(
            color: color,
            onNow: now == null
                ? null
                : () {
                    dialog.change(timeOf(now));
                    dialog.close();
                  },
            onDone: dialog.close,
          ),
        ],
      ),
    );
  }

  OhmyuiColorSet _colorOf(OhmyuiColors colors) => switch (variant) {
    OhmyuiTimePickerVariant.primary => colors.primary,
    OhmyuiTimePickerVariant.secondary => colors.secondary,
    OhmyuiTimePickerVariant.tertiary => colors.tertiary,
    OhmyuiTimePickerVariant.success => colors.success,
    OhmyuiTimePickerVariant.warning => colors.warning,
    OhmyuiTimePickerVariant.error => colors.error,
    OhmyuiTimePickerVariant.info => colors.info,
  };
}
