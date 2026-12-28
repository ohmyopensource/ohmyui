// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file radio_group.dart
// @description Use cases of OhmyuiRadioGroup.

import 'package:flutter/widgets.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';
import 'package:widgetbook/widgetbook.dart';

import '../showcase.dart';

/// Use cases of the radio group.
final WidgetbookComponent radioGroupComponent = WidgetbookComponent(
  name: 'RadioGroup',
  useCases: <WidgetbookUseCase>[
    WidgetbookUseCase(name: 'Playground', builder: _buildPlayground),
    WidgetbookUseCase.child(
      name: 'Variants',
      child: Showcase(<String, Widget>{
        for (final OhmyuiRadioVariant variant in OhmyuiRadioVariant.values)
          variant.name: _Example(variant: variant),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'Sizes',
      child: Showcase(<String, Widget>{
        for (final OhmyuiRadioSize size in OhmyuiRadioSize.values)
          size.name: _Example(size: size),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'Cards',
      child: const _Example(appearance: .card, hasDescriptions: true),
    ),
    WidgetbookUseCase.child(
      name: 'Cards side by side',
      child: const _Example(
        appearance: .card,
        orientation: .horizontal,
        hasDescriptions: true,
      ),
    ),
    WidgetbookUseCase.child(
      name: 'States',
      child: const Showcase(width: 240, <String, Widget>{
        'descriptions': _Example(hasDescriptions: true),
        'success': _Example(successMessage: 'A good choice.'),
        'error': _Example(errorMessage: 'Choose another plan.'),
        'disabled': _Example(disabled: true),
        'label at the start': _Example(labelPosition: .start),
      }),
    ),
  ],
);

Widget _buildPlayground(BuildContext context) {
  return _Example(
    label: context.knobs.string(label: 'label', initialValue: 'Plan'),
    hint: context.knobs.string(
      label: 'hint',
      initialValue: 'You can change it later.',
    ),
    errorMessage: context.knobs.string(label: 'errorMessage'),
    successMessage: context.knobs.string(label: 'successMessage'),
    hasDescriptions: context.knobs.boolean(
      label: 'descriptions',
      initialValue: true,
    ),
    variant: enumKnob(context, 'variant', OhmyuiRadioVariant.values),
    size: enumKnob(
      context,
      'size',
      OhmyuiRadioSize.values,
      initial: OhmyuiRadioSize.md,
    ),
    orientation: enumKnob(
      context,
      'orientation',
      Axis.values,
      initial: Axis.vertical,
    ),
    appearance: enumKnob(context, 'appearance', OhmyuiRadioAppearance.values),
    labelPosition: enumKnob(
      context,
      'labelPosition',
      OhmyuiRadioLabelPosition.values,
      initial: OhmyuiRadioLabelPosition.end,
    ),
    required: context.knobs.boolean(label: 'required'),
    disabled: context.knobs.boolean(label: 'disabled'),
  );
}

/// Group that keeps the chosen value.
class _Example extends StatefulWidget {
  const _Example({
    this.label = 'Plan',
    this.hint = '',
    this.errorMessage = '',
    this.successMessage = '',
    this.hasDescriptions = false,
    this.variant = OhmyuiRadioVariant.primary,
    this.size = OhmyuiRadioSize.md,
    this.orientation = Axis.vertical,
    this.appearance = OhmyuiRadioAppearance.standard,
    this.labelPosition = OhmyuiRadioLabelPosition.end,
    this.required = false,
    this.disabled = false,
  });

  final String label;
  final String hint;
  final String errorMessage;
  final String successMessage;
  final bool hasDescriptions;
  final OhmyuiRadioVariant variant;
  final OhmyuiRadioSize size;
  final Axis orientation;
  final OhmyuiRadioAppearance appearance;
  final OhmyuiRadioLabelPosition labelPosition;
  final bool required;
  final bool disabled;

  @override
  State<_Example> createState() => _ExampleState();
}

class _ExampleState extends State<_Example> {
  static const List<(String, String)> _plans = <(String, String)>[
    ('Free', 'One project, for ever.'),
    ('Pro', 'Every project and the support by email.'),
    ('Team', 'A shared space with the roles of its members.'),
  ];

  String _plan = 'Pro';

  @override
  Widget build(BuildContext context) {
    return OhmyuiRadioGroup<String>(
      label: widget.label,
      semanticLabel: widget.label == '' ? 'Plan' : '',
      options: <OhmyuiRadioOption<String>>[
        for (final (String name, String description) in _plans)
          OhmyuiRadioOption<String>(
            value: name,
            label: name,
            description: widget.hasDescriptions ? description : '',
          ),
      ],
      value: _plan,
      hint: widget.hint,
      errorMessage: widget.errorMessage,
      successMessage: widget.successMessage,
      variant: widget.variant,
      size: widget.size,
      orientation: widget.orientation,
      appearance: widget.appearance,
      labelPosition: widget.labelPosition,
      required: widget.required,
      disabled: widget.disabled,
      onChanged: (String plan) => setState(() => _plan = plan),
    );
  }
}
