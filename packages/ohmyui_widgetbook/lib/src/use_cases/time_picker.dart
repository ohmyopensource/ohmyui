// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file time_picker.dart
// @description Use cases of OhmyuiTimePicker.

import 'package:flutter/widgets.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';
import 'package:widgetbook/widgetbook.dart';

import '../showcase.dart';

/// Use cases of the time field.
final WidgetbookComponent timePickerComponent = WidgetbookComponent(
  name: 'TimePicker',
  useCases: <WidgetbookUseCase>[
    WidgetbookUseCase(name: 'Playground', builder: _buildPlayground),
    WidgetbookUseCase.child(
      name: 'Looks',
      child: Showcase(width: 280, <String, Widget>{
        for (final OhmyuiTimePickerAppearance appearance
            in OhmyuiTimePickerAppearance.values)
          appearance.name: _Example(appearance: appearance),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'Variants',
      child: Showcase(width: 280, <String, Widget>{
        for (final OhmyuiTimePickerVariant variant
            in OhmyuiTimePickerVariant.values)
          variant.name: _Example(variant: variant),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'Sizes',
      child: Showcase(width: 280, <String, Widget>{
        for (final OhmyuiTimePickerSize size in OhmyuiTimePickerSize.values)
          size.name: _Example(size: size, clearable: true),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'States',
      child: const Showcase(width: 280, <String, Widget>{
        'help': _Example(hint: 'The lesson lasts two hours.'),
        'error': _Example(errorMessage: 'Choose a time.'),
        'success': _Example(successMessage: 'The room is free.'),
        'disabled': _Example(disabled: true),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'Clock, steps and limits',
      child: const Showcase(width: 280, <String, Widget>{
        '24 hours': _Example(hourCycle: OhmyuiHourCycle.h24),
        '12 hours': _Example(hourCycle: OhmyuiHourCycle.h12),
        'seconds': _Example(showSeconds: true, secondStep: 5),
        'every 15 minutes, from 8:30 to 18:00': _Example(
          minuteStep: 15,
          min: OhmyuiTime(8, 30),
          max: OhmyuiTime(18, 0),
        ),
      }),
    ),
  ],
);

Widget _buildPlayground(BuildContext context) {
  return SizedBox(
    width: 320,
    child: _Example(
      label: context.knobs.string(
        label: 'label',
        initialValue: 'Start of the lesson',
      ),
      hint: context.knobs.string(label: 'hint'),
      errorMessage: context.knobs.string(label: 'errorMessage'),
      successMessage: context.knobs.string(label: 'successMessage'),
      variant: enumKnob(context, 'variant', OhmyuiTimePickerVariant.values),
      appearance: enumKnob(
        context,
        'appearance',
        OhmyuiTimePickerAppearance.values,
      ),
      size: enumKnob(
        context,
        'size',
        OhmyuiTimePickerSize.values,
        initial: OhmyuiTimePickerSize.md,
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
    this.min,
    this.max,
    this.minuteStep = 1,
    this.secondStep = 1,
    this.showSeconds = false,
    this.hourCycle,
    this.label = 'Start of the lesson',
    this.hint = '',
    this.errorMessage = '',
    this.successMessage = '',
    this.variant = OhmyuiTimePickerVariant.primary,
    this.appearance = OhmyuiTimePickerAppearance.outline,
    this.size = OhmyuiTimePickerSize.md,
    this.clearable = false,
    this.disabled = false,
  });

  final OhmyuiTime? min;
  final OhmyuiTime? max;
  final int minuteStep;
  final int secondStep;
  final bool showSeconds;
  final OhmyuiHourCycle? hourCycle;
  final String label;
  final String hint;
  final String errorMessage;
  final String successMessage;
  final OhmyuiTimePickerVariant variant;
  final OhmyuiTimePickerAppearance appearance;
  final OhmyuiTimePickerSize size;
  final bool clearable;
  final bool disabled;

  @override
  State<_Example> createState() => _ExampleState();
}

class _ExampleState extends State<_Example> {
  OhmyuiTime? _value = const OhmyuiTime(14, 30);

  @override
  Widget build(BuildContext context) {
    return OhmyuiTimePicker(
      label: widget.label,
      min: widget.min,
      max: widget.max,
      minuteStep: widget.minuteStep,
      secondStep: widget.secondStep,
      showSeconds: widget.showSeconds,
      hourCycle: widget.hourCycle,
      hint: widget.hint,
      errorMessage: widget.errorMessage,
      successMessage: widget.successMessage,
      variant: widget.variant,
      appearance: widget.appearance,
      size: widget.size,
      clearable: widget.clearable,
      disabled: widget.disabled,
      value: _value,
      onChanged: (OhmyuiTime? value) => setState(() => _value = value),
    );
  }
}
