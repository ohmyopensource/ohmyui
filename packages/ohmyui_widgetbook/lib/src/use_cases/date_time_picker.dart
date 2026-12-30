// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file date_time_picker.dart
// @description Use cases of OhmyuiDateTimePicker.

import 'package:flutter/widgets.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';
import 'package:widgetbook/widgetbook.dart';

import '../showcase.dart';

/// Use cases of the date and time field.
final WidgetbookComponent dateTimePickerComponent = WidgetbookComponent(
  name: 'DateTimePicker',
  useCases: <WidgetbookUseCase>[
    WidgetbookUseCase(name: 'Playground', builder: _buildPlayground),
    WidgetbookUseCase.child(
      name: 'Looks',
      child: Showcase(width: 300, <String, Widget>{
        for (final OhmyuiDateTimePickerAppearance appearance
            in OhmyuiDateTimePickerAppearance.values)
          appearance.name: _Example(appearance: appearance),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'Variants',
      child: Showcase(width: 300, <String, Widget>{
        for (final OhmyuiDateTimePickerVariant variant
            in OhmyuiDateTimePickerVariant.values)
          variant.name: _Example(variant: variant),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'Sizes',
      child: Showcase(width: 340, <String, Widget>{
        for (final OhmyuiDateTimePickerSize size
            in OhmyuiDateTimePickerSize.values)
          size.name: _Example(size: size, clearable: true),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'States',
      child: const Showcase(width: 300, <String, Widget>{
        'help': _Example(hint: 'In the office of the professor.'),
        'error': _Example(errorMessage: 'Choose a date and a time.'),
        'success': _Example(successMessage: 'The professor is free.'),
        'disabled': _Example(disabled: true),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'Steps and limits',
      child: Showcase(width: 300, <String, Widget>{
        'from now, every 15 minutes, no weekends': _Example(
          hasValue: false,
          min: DateTime.now(),
          minuteStep: 15,
          isDateDisabled: (DateTime date) => date.weekday > DateTime.friday,
        ),
        'a new day at 9:00': const _Example(
          hasValue: false,
          initialTime: OhmyuiTime(9, 0),
        ),
        'seconds, 24 hours': const _Example(
          showSeconds: true,
          hourCycle: OhmyuiHourCycle.h24,
        ),
      }),
    ),
  ],
);

Widget _buildPlayground(BuildContext context) {
  return SizedBox(
    width: 360,
    child: _Example(
      label: context.knobs.string(label: 'label', initialValue: 'Appointment'),
      hint: context.knobs.string(label: 'hint'),
      errorMessage: context.knobs.string(label: 'errorMessage'),
      successMessage: context.knobs.string(label: 'successMessage'),
      variant: enumKnob(context, 'variant', OhmyuiDateTimePickerVariant.values),
      appearance: enumKnob(
        context,
        'appearance',
        OhmyuiDateTimePickerAppearance.values,
      ),
      size: enumKnob(
        context,
        'size',
        OhmyuiDateTimePickerSize.values,
        initial: OhmyuiDateTimePickerSize.md,
      ),
      minuteStep: context.knobs.int.slider(
        label: 'minuteStep',
        initialValue: 5,
        min: 1,
        max: 30,
      ),
      showSeconds: context.knobs.boolean(label: 'showSeconds'),
      clearable: context.knobs.boolean(label: 'clearable', initialValue: true),
      disabled: context.knobs.boolean(label: 'disabled'),
    ),
  );
}

/// Field that keeps its value, as an application does.
class _Example extends StatefulWidget {
  const _Example({
    this.hasValue = true,
    this.min,
    this.isDateDisabled,
    this.minuteStep = 1,
    this.showSeconds = false,
    this.hourCycle,
    this.initialTime,
    this.label = 'Appointment',
    this.hint = '',
    this.errorMessage = '',
    this.successMessage = '',
    this.variant = OhmyuiDateTimePickerVariant.primary,
    this.appearance = OhmyuiDateTimePickerAppearance.outline,
    this.size = OhmyuiDateTimePickerSize.md,
    this.clearable = false,
    this.disabled = false,
  });

  /// Whether the field starts with a value.
  final bool hasValue;
  final DateTime? min;
  final bool Function(DateTime date)? isDateDisabled;
  final int minuteStep;
  final bool showSeconds;
  final OhmyuiHourCycle? hourCycle;
  final OhmyuiTime? initialTime;
  final String label;
  final String hint;
  final String errorMessage;
  final String successMessage;
  final OhmyuiDateTimePickerVariant variant;
  final OhmyuiDateTimePickerAppearance appearance;
  final OhmyuiDateTimePickerSize size;
  final bool clearable;
  final bool disabled;

  @override
  State<_Example> createState() => _ExampleState();
}

class _ExampleState extends State<_Example> {
  late DateTime? _value = widget.hasValue
      ? DateTime(2027, 1, 18, 14, 30)
      : null;

  @override
  Widget build(BuildContext context) {
    return OhmyuiDateTimePicker(
      label: widget.label,
      min: widget.min,
      isDateDisabled: widget.isDateDisabled,
      minuteStep: widget.minuteStep,
      showSeconds: widget.showSeconds,
      hourCycle: widget.hourCycle,
      initialTime: widget.initialTime,
      hint: widget.hint,
      errorMessage: widget.errorMessage,
      successMessage: widget.successMessage,
      variant: widget.variant,
      appearance: widget.appearance,
      size: widget.size,
      clearable: widget.clearable,
      disabled: widget.disabled,
      value: _value,
      onChanged: (DateTime? value) => setState(() => _value = value),
    );
  }
}
