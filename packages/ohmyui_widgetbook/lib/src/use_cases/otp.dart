// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file otp.dart
// @description Use cases of OhmyuiOtp.

import 'package:flutter/widgets.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';
import 'package:widgetbook/widgetbook.dart';

import '../showcase.dart';

/// Use cases of the field for a one-time code.
final WidgetbookComponent otpComponent = WidgetbookComponent(
  name: 'Otp',
  useCases: <WidgetbookUseCase>[
    WidgetbookUseCase(name: 'Playground', builder: _buildPlayground),
    WidgetbookUseCase.child(
      name: 'Looks',
      child: Showcase(width: 320, <String, Widget>{
        for (final OhmyuiOtpAppearance appearance in OhmyuiOtpAppearance.values)
          appearance.name: _Example(appearance: appearance),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'Variants',
      child: Showcase(width: 320, <String, Widget>{
        for (final OhmyuiOtpVariant variant in OhmyuiOtpVariant.values)
          variant.name: _Example(variant: variant),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'Sizes',
      child: Showcase(width: 420, <String, Widget>{
        for (final OhmyuiOtpSize size in OhmyuiOtpSize.values)
          size.name: _Example(size: size),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'Groups and hidden characters',
      child: const Showcase(width: 320, <String, Widget>{
        'groups': _Example(groupSize: 3),
        'hidden': _Example(length: 4, masked: true),
        'letters and digits': _Example(
          value: 'A7',
          mode: OhmyuiOtpMode.alphanumeric,
        ),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'States',
      child: const Showcase(width: 320, <String, Widget>{
        'help': _Example(hint: 'It expires in ten minutes.'),
        'error': _Example(errorMessage: 'The code is wrong.', value: '123456'),
        'success': _Example(successMessage: 'Verified.', value: '123456'),
        'disabled': _Example(disabled: true),
      }),
    ),
  ],
);

Widget _buildPlayground(BuildContext context) {
  return SizedBox(
    width: 420,
    child: _Example(
      label: context.knobs.string(
        label: 'label',
        initialValue: 'Code that we sent you',
      ),
      hint: context.knobs.string(label: 'hint'),
      errorMessage: context.knobs.string(label: 'errorMessage'),
      successMessage: context.knobs.string(label: 'successMessage'),
      length: context.knobs.int.slider(
        label: 'length',
        initialValue: 6,
        min: 4,
        max: 8,
      ),
      groupSize: context.knobs.int.slider(
        label: 'groupSize',
        initialValue: 0,
        min: 0,
        max: 4,
      ),
      mode: enumKnob(context, 'mode', OhmyuiOtpMode.values),
      variant: enumKnob(context, 'variant', OhmyuiOtpVariant.values),
      appearance: enumKnob(context, 'appearance', OhmyuiOtpAppearance.values),
      size: enumKnob(
        context,
        'size',
        OhmyuiOtpSize.values,
        initial: OhmyuiOtpSize.md,
      ),
      masked: context.knobs.boolean(label: 'masked'),
      disabled: context.knobs.boolean(label: 'disabled'),
    ),
  );
}

/// Field that keeps its code, as an application does.
class _Example extends StatefulWidget {
  const _Example({
    this.label = 'Code',
    this.value = '12',
    this.length = 6,
    this.groupSize = 0,
    this.mode = OhmyuiOtpMode.numeric,
    this.masked = false,
    this.hint = '',
    this.errorMessage = '',
    this.successMessage = '',
    this.variant = OhmyuiOtpVariant.primary,
    this.appearance = OhmyuiOtpAppearance.outline,
    this.size = OhmyuiOtpSize.md,
    this.disabled = false,
  });

  final String label;
  final String value;
  final int length;
  final int groupSize;
  final OhmyuiOtpMode mode;
  final bool masked;
  final String hint;
  final String errorMessage;
  final String successMessage;
  final OhmyuiOtpVariant variant;
  final OhmyuiOtpAppearance appearance;
  final OhmyuiOtpSize size;
  final bool disabled;

  @override
  State<_Example> createState() => _ExampleState();
}

class _ExampleState extends State<_Example> {
  late String _value = widget.value;

  @override
  Widget build(BuildContext context) {
    return OhmyuiOtp(
      label: widget.label,
      value: _value,
      length: widget.length,
      groupSize: widget.groupSize,
      mode: widget.mode,
      masked: widget.masked,
      hint: widget.hint,
      errorMessage: widget.errorMessage,
      successMessage: widget.successMessage,
      variant: widget.variant,
      appearance: widget.appearance,
      size: widget.size,
      disabled: widget.disabled,
      onChanged: (String value) => setState(() => _value = value),
    );
  }
}
