// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file slider.dart
// @description Use cases of OhmyuiSlider.

import 'package:flutter/widgets.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';
import 'package:widgetbook/widgetbook.dart';

import '../showcase.dart';

/// Use cases of the slider.
final WidgetbookComponent sliderComponent = WidgetbookComponent(
  name: 'Slider',
  useCases: <WidgetbookUseCase>[
    WidgetbookUseCase(name: 'Playground', builder: _buildPlayground),
    WidgetbookUseCase.child(
      name: 'Variants',
      child: Showcase(width: 240, <String, Widget>{
        for (final OhmyuiSliderVariant variant in OhmyuiSliderVariant.values)
          variant.name: _Example(variant: variant),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'Sizes',
      child: Showcase(width: 240, <String, Widget>{
        for (final OhmyuiSliderSize size in OhmyuiSliderSize.values)
          size.name: _Example(size: size),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'Range and marks',
      child: const SizedBox(width: 320, child: _Range()),
    ),
    WidgetbookUseCase.child(
      name: 'States',
      child: const Showcase(width: 240, <String, Widget>{
        'help': _Example(hint: 'Only for the notifications.'),
        'error': _Example(errorMessage: 'Too loud for the library.'),
        'success': _Example(successMessage: 'Saved.'),
        'disabled': _Example(disabled: true),
      }),
    ),
  ],
);

Widget _buildPlayground(BuildContext context) {
  return SizedBox(
    width: 360,
    child: _Example(
      label: context.knobs.string(label: 'label', initialValue: 'Volume'),
      hint: context.knobs.string(label: 'hint'),
      errorMessage: context.knobs.string(label: 'errorMessage'),
      successMessage: context.knobs.string(label: 'successMessage'),
      variant: enumKnob(context, 'variant', OhmyuiSliderVariant.values),
      size: enumKnob(
        context,
        'size',
        OhmyuiSliderSize.values,
        initial: OhmyuiSliderSize.md,
      ),
      step: context.knobs.double.slider(
        label: 'step',
        initialValue: 1,
        min: 1,
        max: 25,
        divisions: 24,
      ),
      showValue: context.knobs.boolean(label: 'showValue', initialValue: true),
      disabled: context.knobs.boolean(label: 'disabled'),
    ),
  );
}

/// Slider that keeps its value, as an application does.
class _Example extends StatefulWidget {
  const _Example({
    this.label = 'Volume',
    this.hint = '',
    this.errorMessage = '',
    this.successMessage = '',
    this.variant = OhmyuiSliderVariant.primary,
    this.size = OhmyuiSliderSize.md,
    this.step = 1,
    this.showValue = true,
    this.disabled = false,
  });

  final String label;
  final String hint;
  final String errorMessage;
  final String successMessage;
  final OhmyuiSliderVariant variant;
  final OhmyuiSliderSize size;
  final double step;
  final bool showValue;
  final bool disabled;

  @override
  State<_Example> createState() => _ExampleState();
}

class _ExampleState extends State<_Example> {
  double _value = 40;

  @override
  Widget build(BuildContext context) {
    return OhmyuiSlider(
      label: widget.label,
      hint: widget.hint,
      errorMessage: widget.errorMessage,
      successMessage: widget.successMessage,
      variant: widget.variant,
      size: widget.size,
      step: widget.step,
      showValue: widget.showValue,
      disabled: widget.disabled,
      value: _value,
      onChanged: (double value) => setState(() => _value = value),
    );
  }
}

class _Range extends StatefulWidget {
  const _Range();

  @override
  State<_Range> createState() => _RangeState();
}

class _RangeState extends State<_Range> {
  OhmyuiSliderRange _range = (start: 20, end: 60);

  @override
  Widget build(BuildContext context) {
    return OhmyuiSlider.range(
      label: 'Price',
      step: 5,
      showValue: true,
      formatValue: (double value) => '${value.round()} €',
      marks: const <OhmyuiSliderMark>[
        OhmyuiSliderMark(0, label: '0 €'),
        OhmyuiSliderMark(25, label: '25 €'),
        OhmyuiSliderMark(50, label: '50 €'),
        OhmyuiSliderMark(75, label: '75 €'),
        OhmyuiSliderMark(100, label: '100 €'),
      ],
      value: _range,
      onChanged: (OhmyuiSliderRange range) => setState(() => _range = range),
    );
  }
}
