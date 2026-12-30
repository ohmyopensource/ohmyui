// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file switch.dart
// @description Use cases of OhmyuiSwitch.

import 'package:flutter/widgets.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';
import 'package:widgetbook/widgetbook.dart';

import '../showcase.dart';

/// Use cases of the switch.
final WidgetbookComponent switchComponent = WidgetbookComponent(
  name: 'Switch',
  useCases: <WidgetbookUseCase>[
    WidgetbookUseCase(name: 'Playground', builder: _buildPlayground),
    WidgetbookUseCase.child(
      name: 'Variants',
      child: Showcase(<String, Widget>{
        for (final OhmyuiSwitchVariant variant in OhmyuiSwitchVariant.values)
          variant.name: _Example(variant: variant),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'Sizes',
      child: Showcase(<String, Widget>{
        for (final OhmyuiSwitchSize size in OhmyuiSwitchSize.values)
          size.name: _Example(size: size),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'States',
      child: const Showcase(width: 240, <String, Widget>{
        'text of the state': _Example(labelOn: 'On', labelOff: 'Off'),
        'hint': _Example(hint: 'One email a week.'),
        'success': _Example(successMessage: 'You will get an email.'),
        'error': _Example(errorMessage: 'Confirm your address first.'),
        'disabled': _Example(disabled: true),
        'label at the start': _Example(labelPosition: .start),
      }),
    ),
  ],
);

Widget _buildPlayground(BuildContext context) {
  return _Example(
    label: context.knobs.string(label: 'label', initialValue: 'Notifications'),
    labelOn: context.knobs.string(label: 'labelOn'),
    labelOff: context.knobs.string(label: 'labelOff'),
    hint: context.knobs.string(label: 'hint'),
    errorMessage: context.knobs.string(label: 'errorMessage'),
    successMessage: context.knobs.string(label: 'successMessage'),
    variant: enumKnob(context, 'variant', OhmyuiSwitchVariant.values),
    size: enumKnob(
      context,
      'size',
      OhmyuiSwitchSize.values,
      initial: OhmyuiSwitchSize.md,
    ),
    labelPosition: enumKnob(
      context,
      'labelPosition',
      OhmyuiSwitchLabelPosition.values,
      initial: OhmyuiSwitchLabelPosition.end,
    ),
    disabled: context.knobs.boolean(label: 'disabled'),
  );
}

/// Switch that keeps its state.
class _Example extends StatefulWidget {
  const _Example({
    this.label = 'Notifications',
    this.labelOn = '',
    this.labelOff = '',
    this.hint = '',
    this.errorMessage = '',
    this.successMessage = '',
    this.variant = OhmyuiSwitchVariant.primary,
    this.size = OhmyuiSwitchSize.md,
    this.labelPosition = OhmyuiSwitchLabelPosition.end,
    this.disabled = false,
  });

  final String label;
  final String labelOn;
  final String labelOff;
  final String hint;
  final String errorMessage;
  final String successMessage;
  final OhmyuiSwitchVariant variant;
  final OhmyuiSwitchSize size;
  final OhmyuiSwitchLabelPosition labelPosition;
  final bool disabled;

  @override
  State<_Example> createState() => _ExampleState();
}

class _ExampleState extends State<_Example> {
  bool _checked = true;

  @override
  Widget build(BuildContext context) {
    return OhmyuiSwitch(
      label: widget.label,
      semanticLabel: widget.label == '' ? 'Notifications' : '',
      labelOn: widget.labelOn,
      labelOff: widget.labelOff,
      hint: widget.hint,
      errorMessage: widget.errorMessage,
      successMessage: widget.successMessage,
      checked: _checked,
      variant: widget.variant,
      size: widget.size,
      labelPosition: widget.labelPosition,
      disabled: widget.disabled,
      onChanged: (bool checked) => setState(() => _checked = checked),
    );
  }
}
