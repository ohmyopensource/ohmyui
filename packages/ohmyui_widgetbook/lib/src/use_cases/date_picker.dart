// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file date_picker.dart
// @description Use cases of OhmyuiDatePicker.

import 'package:flutter/widgets.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';
import 'package:widgetbook/widgetbook.dart';

import '../showcase.dart';

/// Use cases of the date field.
final WidgetbookComponent datePickerComponent = WidgetbookComponent(
  name: 'DatePicker',
  useCases: <WidgetbookUseCase>[
    WidgetbookUseCase(name: 'Playground', builder: _buildPlayground),
    WidgetbookUseCase.child(
      name: 'Looks',
      child: Showcase(width: 280, <String, Widget>{
        for (final OhmyuiDatePickerAppearance appearance
            in OhmyuiDatePickerAppearance.values)
          appearance.name: _Example(appearance: appearance),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'Variants',
      child: Showcase(width: 280, <String, Widget>{
        for (final OhmyuiDatePickerVariant variant
            in OhmyuiDatePickerVariant.values)
          variant.name: _Example(variant: variant),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'Sizes',
      child: Showcase(width: 280, <String, Widget>{
        for (final OhmyuiDatePickerSize size in OhmyuiDatePickerSize.values)
          size.name: _Example(size: size, clearable: true),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'States',
      child: const Showcase(width: 280, <String, Widget>{
        'help': _Example(hint: 'In the winter session.'),
        'error': _Example(errorMessage: 'Choose a date.'),
        'success': _Example(successMessage: 'There are free seats.'),
        'disabled': _Example(disabled: true),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'Range',
      child: const SizedBox(width: 320, child: _Range()),
    ),
  ],
);

Widget _buildPlayground(BuildContext context) {
  return SizedBox(
    width: 360,
    child: _Example(
      label: context.knobs.string(label: 'label', initialValue: 'Exam date'),
      hint: context.knobs.string(label: 'hint'),
      errorMessage: context.knobs.string(label: 'errorMessage'),
      successMessage: context.knobs.string(label: 'successMessage'),
      variant: enumKnob(context, 'variant', OhmyuiDatePickerVariant.values),
      appearance: enumKnob(
        context,
        'appearance',
        OhmyuiDatePickerAppearance.values,
      ),
      size: enumKnob(
        context,
        'size',
        OhmyuiDatePickerSize.values,
        initial: OhmyuiDatePickerSize.md,
      ),
      showWeekNumbers: context.knobs.boolean(label: 'showWeekNumbers'),
      clearable: context.knobs.boolean(label: 'clearable', initialValue: true),
      disabled: context.knobs.boolean(label: 'disabled'),
    ),
  );
}

/// Field that keeps its value, as an application does.
class _Example extends StatefulWidget {
  const _Example({
    this.label = 'Exam date',
    this.hint = '',
    this.errorMessage = '',
    this.successMessage = '',
    this.variant = OhmyuiDatePickerVariant.primary,
    this.appearance = OhmyuiDatePickerAppearance.outline,
    this.size = OhmyuiDatePickerSize.md,
    this.showWeekNumbers = false,
    this.clearable = false,
    this.disabled = false,
  });

  final String label;
  final String hint;
  final String errorMessage;
  final String successMessage;
  final OhmyuiDatePickerVariant variant;
  final OhmyuiDatePickerAppearance appearance;
  final OhmyuiDatePickerSize size;
  final bool showWeekNumbers;
  final bool clearable;
  final bool disabled;

  @override
  State<_Example> createState() => _ExampleState();
}

class _ExampleState extends State<_Example> {
  DateTime? _value = DateTime(2027, 1, 18);

  @override
  Widget build(BuildContext context) {
    return OhmyuiDatePicker(
      label: widget.label,
      hint: widget.hint,
      errorMessage: widget.errorMessage,
      successMessage: widget.successMessage,
      variant: widget.variant,
      appearance: widget.appearance,
      size: widget.size,
      showWeekNumbers: widget.showWeekNumbers,
      clearable: widget.clearable,
      disabled: widget.disabled,
      value: _value,
      onChanged: (DateTime? value) => setState(() => _value = value),
    );
  }
}

class _Range extends StatefulWidget {
  const _Range();

  @override
  State<_Range> createState() => _RangeState();
}

class _RangeState extends State<_Range> {
  OhmyuiDateRange? _value;

  @override
  Widget build(BuildContext context) {
    return OhmyuiDatePicker.range(
      label: 'Stay',
      hint: 'From today.',
      min: DateTime.now(),
      clearable: true,
      value: _value,
      onChanged: (OhmyuiDateRange? value) => setState(() => _value = value),
    );
  }
}
