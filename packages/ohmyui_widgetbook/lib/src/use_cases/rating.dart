// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file rating.dart
// @description Use cases of OhmyuiRating.

import 'package:flutter/widgets.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';
import 'package:widgetbook/widgetbook.dart';

import '../showcase.dart';

/// Use cases of the rating.
final WidgetbookComponent ratingComponent = WidgetbookComponent(
  name: 'Rating',
  useCases: <WidgetbookUseCase>[
    WidgetbookUseCase(name: 'Playground', builder: _buildPlayground),
    WidgetbookUseCase.child(
      name: 'Variants',
      child: Showcase(width: 240, <String, Widget>{
        for (final OhmyuiRatingVariant variant in OhmyuiRatingVariant.values)
          variant.name: _Example(variant: variant),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'Sizes',
      child: Showcase(width: 280, <String, Widget>{
        for (final OhmyuiRatingSize size in OhmyuiRatingSize.values)
          size.name: _Example(size: size, showValue: true),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'Texts and half values',
      child: const Showcase(width: 280, <String, Widget>{
        'texts': _Example(labels: _labels),
        'half values': _Example(value: 3.5, allowHalf: true, showValue: true),
        'another icon': _Example(
          icon: Icon(OhmyuiIcons.heart),
          variant: OhmyuiRatingVariant.error,
        ),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'Read only',
      child: const Showcase(width: 240, <String, Widget>{
        'average': OhmyuiRating.readOnly(
          value: 4.3,
          showValue: true,
          hint: 'From 128 students.',
        ),
        'without a rating': OhmyuiRating.readOnly(value: null),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'States',
      child: const Showcase(width: 240, <String, Widget>{
        'help': _Example(hint: 'Press the same star to clear it.'),
        'error': _Example(errorMessage: 'Rate the course.', value: null),
        'success': _Example(successMessage: 'Thank you!'),
        'disabled': _Example(disabled: true),
      }),
    ),
  ],
);

const List<String> _labels = <String>[
  'Poor',
  'Fair',
  'Good',
  'Great',
  'Excellent',
];

Widget _buildPlayground(BuildContext context) {
  return SizedBox(
    width: 360,
    child: _Example(
      label: context.knobs.string(
        label: 'label',
        initialValue: 'How was the course?',
      ),
      hint: context.knobs.string(label: 'hint'),
      errorMessage: context.knobs.string(label: 'errorMessage'),
      successMessage: context.knobs.string(label: 'successMessage'),
      variant: enumKnob(
        context,
        'variant',
        OhmyuiRatingVariant.values,
        initial: OhmyuiRatingVariant.warning,
      ),
      size: enumKnob(
        context,
        'size',
        OhmyuiRatingSize.values,
        initial: OhmyuiRatingSize.md,
      ),
      labels: context.knobs.boolean(label: 'labels', initialValue: true)
          ? _labels
          : const <String>[],
      allowHalf: context.knobs.boolean(label: 'allowHalf'),
      showValue: context.knobs.boolean(label: 'showValue'),
      disabled: context.knobs.boolean(label: 'disabled'),
    ),
  );
}

/// Rating that keeps its value, as an application does.
class _Example extends StatefulWidget {
  const _Example({
    this.label = 'How was the course?',
    this.value = 4,
    this.icon,
    this.labels = const <String>[],
    this.hint = '',
    this.errorMessage = '',
    this.successMessage = '',
    this.variant = OhmyuiRatingVariant.warning,
    this.size = OhmyuiRatingSize.md,
    this.allowHalf = false,
    this.showValue = false,
    this.disabled = false,
  });

  final String label;
  final double? value;
  final Widget? icon;
  final List<String> labels;
  final String hint;
  final String errorMessage;
  final String successMessage;
  final OhmyuiRatingVariant variant;
  final OhmyuiRatingSize size;
  final bool allowHalf;
  final bool showValue;
  final bool disabled;

  @override
  State<_Example> createState() => _ExampleState();
}

class _ExampleState extends State<_Example> {
  late double? _value = widget.value;

  @override
  Widget build(BuildContext context) {
    return OhmyuiRating(
      label: widget.label,
      value: _value,
      icon: widget.icon,
      labels: widget.labels,
      hint: widget.hint,
      errorMessage: widget.errorMessage,
      successMessage: widget.successMessage,
      variant: widget.variant,
      size: widget.size,
      allowHalf: widget.allowHalf,
      showValue: widget.showValue,
      disabled: widget.disabled,
      onChanged: (double? value) => setState(() => _value = value),
    );
  }
}
