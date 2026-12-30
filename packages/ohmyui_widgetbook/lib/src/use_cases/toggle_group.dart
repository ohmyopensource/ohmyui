// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file toggle_group.dart
// @description Use cases of OhmyuiToggleGroup.

import 'package:flutter/widgets.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';
import 'package:widgetbook/widgetbook.dart';

import '../showcase.dart';

/// Use cases of the group of buttons.
final WidgetbookComponent toggleGroupComponent = WidgetbookComponent(
  name: 'ToggleGroup',
  useCases: <WidgetbookUseCase>[
    WidgetbookUseCase(name: 'Playground', builder: _buildPlayground),
    WidgetbookUseCase.child(
      name: 'Looks',
      child: Showcase(width: 300, <String, Widget>{
        for (final OhmyuiToggleGroupAppearance appearance
            in OhmyuiToggleGroupAppearance.values)
          appearance.name: _Example(appearance: appearance),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'Variants',
      child: Showcase(width: 300, <String, Widget>{
        for (final OhmyuiToggleGroupVariant variant
            in OhmyuiToggleGroupVariant.values)
          variant.name: _Example(variant: variant),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'Sizes',
      child: Showcase(width: 300, <String, Widget>{
        for (final OhmyuiToggleGroupSize size in OhmyuiToggleGroupSize.values)
          size.name: _Example(size: size),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'States',
      child: const Showcase(width: 300, <String, Widget>{
        'help': _Example(hint: 'It changes the chart below.'),
        'error': _Example(errorMessage: 'Choose a period.', value: null),
        'success': _Example(successMessage: 'Saved.'),
        'disabled': _Example(disabled: true),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'Full width',
      child: const SizedBox(width: 360, child: _Example(fullWidth: true)),
    ),
    WidgetbookUseCase.child(
      name: 'More choices, only icons',
      child: Showcase(width: 240, <String, Widget>{
        for (final OhmyuiToggleGroupAppearance appearance
            in OhmyuiToggleGroupAppearance.values)
          appearance.name: _TextStyles(appearance: appearance),
      }),
    ),
  ],
);

const List<OhmyuiToggleOption<String>> _periods = <OhmyuiToggleOption<String>>[
  OhmyuiToggleOption<String>(value: 'day', label: 'Day'),
  OhmyuiToggleOption<String>(value: 'week', label: 'Week'),
  OhmyuiToggleOption<String>(value: 'month', label: 'Month'),
];

Widget _buildPlayground(BuildContext context) {
  return SizedBox(
    width: 360,
    child: _Example(
      label: context.knobs.string(label: 'label', initialValue: 'Period'),
      hint: context.knobs.string(label: 'hint'),
      errorMessage: context.knobs.string(label: 'errorMessage'),
      successMessage: context.knobs.string(label: 'successMessage'),
      variant: enumKnob(context, 'variant', OhmyuiToggleGroupVariant.values),
      appearance: enumKnob(
        context,
        'appearance',
        OhmyuiToggleGroupAppearance.values,
      ),
      size: enumKnob(
        context,
        'size',
        OhmyuiToggleGroupSize.values,
        initial: OhmyuiToggleGroupSize.md,
      ),
      fullWidth: context.knobs.boolean(label: 'fullWidth'),
      disabled: context.knobs.boolean(label: 'disabled'),
    ),
  );
}

/// Group that keeps its choice, as an application does.
class _Example extends StatefulWidget {
  const _Example({
    this.label = 'Period',
    this.value = 'week',
    this.hint = '',
    this.errorMessage = '',
    this.successMessage = '',
    this.variant = OhmyuiToggleGroupVariant.primary,
    this.appearance = OhmyuiToggleGroupAppearance.filled,
    this.size = OhmyuiToggleGroupSize.md,
    this.fullWidth = false,
    this.disabled = false,
  });

  final String label;
  final String? value;
  final String hint;
  final String errorMessage;
  final String successMessage;
  final OhmyuiToggleGroupVariant variant;
  final OhmyuiToggleGroupAppearance appearance;
  final OhmyuiToggleGroupSize size;
  final bool fullWidth;
  final bool disabled;

  @override
  State<_Example> createState() => _ExampleState();
}

class _ExampleState extends State<_Example> {
  late String? _value = widget.value;

  @override
  Widget build(BuildContext context) {
    return OhmyuiToggleGroup<String>(
      label: widget.label,
      semanticLabel: 'Period',
      options: _periods,
      value: _value,
      hint: widget.hint,
      errorMessage: widget.errorMessage,
      successMessage: widget.successMessage,
      variant: widget.variant,
      appearance: widget.appearance,
      size: widget.size,
      fullWidth: widget.fullWidth,
      disabled: widget.disabled,
      onChanged: (String value) => setState(() => _value = value),
    );
  }
}

class _TextStyles extends StatefulWidget {
  const _TextStyles({required this.appearance});

  final OhmyuiToggleGroupAppearance appearance;

  @override
  State<_TextStyles> createState() => _TextStylesState();
}

class _TextStylesState extends State<_TextStyles> {
  List<String> _values = <String>['italic'];

  @override
  Widget build(BuildContext context) {
    return OhmyuiToggleGroup<String>.multiple(
      semanticLabel: 'Text style',
      iconOnly: true,
      appearance: widget.appearance,
      options: const <OhmyuiToggleOption<String>>[
        OhmyuiToggleOption<String>(
          value: 'italic',
          label: 'Italic',
          icon: Icon(OhmyuiIcons.italic),
        ),
        OhmyuiToggleOption<String>(
          value: 'underline',
          label: 'Underline',
          icon: Icon(OhmyuiIcons.underline),
        ),
        OhmyuiToggleOption<String>(
          value: 'strikethrough',
          label: 'Strikethrough',
          icon: Icon(OhmyuiIcons.strikethrough),
        ),
      ],
      values: _values,
      onChanged: (List<String> values) => setState(() => _values = values),
    );
  }
}
