// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file number_input.dart
// @description Use cases of OhmyuiNumberInput.

import 'package:flutter/widgets.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';
import 'package:widgetbook/widgetbook.dart';

import '../showcase.dart';

/// Use cases of the number field.
final WidgetbookComponent numberInputComponent = WidgetbookComponent(
  name: 'NumberInput',
  useCases: <WidgetbookUseCase>[
    WidgetbookUseCase(name: 'Playground', builder: _buildPlayground),
    WidgetbookUseCase.child(
      name: 'Buttons',
      child: Showcase(width: 240, <String, Widget>{
        for (final OhmyuiNumberInputControls controls
            in OhmyuiNumberInputControls.values)
          controls.name: _Example(controls: controls),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'Looks',
      child: Showcase(width: 240, <String, Widget>{
        for (final OhmyuiNumberInputAppearance appearance
            in OhmyuiNumberInputAppearance.values)
          appearance.name: _Example(appearance: appearance),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'Variants',
      child: Showcase(width: 240, <String, Widget>{
        for (final OhmyuiNumberInputVariant variant
            in OhmyuiNumberInputVariant.values)
          variant.name: _Example(variant: variant),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'Sizes',
      child: Showcase(width: 240, <String, Widget>{
        for (final OhmyuiNumberInputSize size in OhmyuiNumberInputSize.values)
          size.name: _Example(size: size),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'Units and decimals',
      child: const Showcase(width: 240, <String, Widget>{
        'prefix': _Example(label: 'Price', prefix: '€', step: 0.5),
        'suffix': _Example(label: 'Weight', suffix: 'kg', step: 0.1),
        'suffix, buttons at the end': _Example(
          label: 'Weight',
          suffix: 'kg',
          controls: OhmyuiNumberInputControls.end,
        ),
        'limits': _Example(label: 'Seats, from 1 to 8', min: 1, max: 8),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'States',
      child: const Showcase(width: 240, <String, Widget>{
        'empty': _Example(value: null, placeholder: 'How many?'),
        'help': _Example(hint: 'You can change them later.'),
        'error': _Example(errorMessage: 'Only two seats are left.'),
        'success': _Example(successMessage: 'Available.'),
        'read only': _Example(readOnly: true),
        'disabled': _Example(disabled: true),
      }),
    ),
  ],
);

Widget _buildPlayground(BuildContext context) {
  return SizedBox(
    width: 320,
    child: _Example(
      label: context.knobs.string(label: 'label', initialValue: 'Seats'),
      placeholder: context.knobs.string(label: 'placeholder'),
      hint: context.knobs.string(label: 'hint'),
      errorMessage: context.knobs.string(label: 'errorMessage'),
      successMessage: context.knobs.string(label: 'successMessage'),
      prefix: context.knobs.string(label: 'prefix'),
      suffix: context.knobs.string(label: 'suffix'),
      variant: enumKnob(context, 'variant', OhmyuiNumberInputVariant.values),
      appearance: enumKnob(
        context,
        'appearance',
        OhmyuiNumberInputAppearance.values,
      ),
      size: enumKnob(
        context,
        'size',
        OhmyuiNumberInputSize.values,
        initial: OhmyuiNumberInputSize.md,
      ),
      controls: enumKnob(context, 'controls', OhmyuiNumberInputControls.values),
      disabled: context.knobs.boolean(label: 'disabled'),
      readOnly: context.knobs.boolean(label: 'readOnly'),
    ),
  );
}

/// Field that keeps its value, as an application does.
class _Example extends StatefulWidget {
  const _Example({
    this.label = 'Seats',
    this.value = 4,
    this.placeholder = '',
    this.hint = '',
    this.errorMessage = '',
    this.successMessage = '',
    this.prefix = '',
    this.suffix = '',
    this.min = 0,
    this.max,
    this.step = 1,
    this.variant = OhmyuiNumberInputVariant.primary,
    this.appearance = OhmyuiNumberInputAppearance.outline,
    this.size = OhmyuiNumberInputSize.md,
    this.controls = OhmyuiNumberInputControls.sides,
    this.disabled = false,
    this.readOnly = false,
  });

  final String label;
  final num? value;
  final String placeholder;
  final String hint;
  final String errorMessage;
  final String successMessage;
  final String prefix;
  final String suffix;
  final num min;
  final num? max;
  final num step;
  final OhmyuiNumberInputVariant variant;
  final OhmyuiNumberInputAppearance appearance;
  final OhmyuiNumberInputSize size;
  final OhmyuiNumberInputControls controls;
  final bool disabled;
  final bool readOnly;

  @override
  State<_Example> createState() => _ExampleState();
}

class _ExampleState extends State<_Example> {
  late num? _value = widget.value;

  @override
  Widget build(BuildContext context) {
    return OhmyuiNumberInput(
      label: widget.label,
      placeholder: widget.placeholder,
      hint: widget.hint,
      errorMessage: widget.errorMessage,
      successMessage: widget.successMessage,
      prefix: widget.prefix,
      suffix: widget.suffix,
      min: widget.min,
      max: widget.max,
      step: widget.step,
      variant: widget.variant,
      appearance: widget.appearance,
      size: widget.size,
      controls: widget.controls,
      disabled: widget.disabled,
      readOnly: widget.readOnly,
      value: _value,
      onChanged: (num? value) => setState(() => _value = value),
    );
  }
}
