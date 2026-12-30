// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file checkbox.dart
// @description Use cases of OhmyuiCheckbox and OhmyuiCheckboxGroup.

import 'package:flutter/widgets.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';
import 'package:widgetbook/widgetbook.dart';

import '../showcase.dart';

/// Use cases of the checkbox.
final WidgetbookComponent checkboxComponent = WidgetbookComponent(
  name: 'Checkbox',
  useCases: <WidgetbookUseCase>[
    WidgetbookUseCase(name: 'Playground', builder: _buildPlayground),
    WidgetbookUseCase.child(
      name: 'Variants',
      child: Showcase(<String, Widget>{
        for (final OhmyuiCheckboxVariant variant
            in OhmyuiCheckboxVariant.values)
          variant.name: _Example(variant: variant),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'Sizes',
      child: Showcase(<String, Widget>{
        for (final OhmyuiCheckboxSize size in OhmyuiCheckboxSize.values)
          size.name: _Example(size: size),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'States',
      child: Showcase(width: 220, <String, Widget>{
        'description': const _Example(description: 'Once a month, never more.'),
        'disabled': const OhmyuiCheckbox(
          label: 'Send me the news',
          checked: true,
          onChanged: null,
        ),
        'error': OhmyuiCheckbox(
          label: 'I accept the terms',
          checked: false,
          required: true,
          error: true,
          errorMessage: 'Accept the terms to continue.',
          onChanged: (bool checked) {},
        ),
        'label at the start': const _Example(labelPosition: .start),
      }),
    ),
    WidgetbookUseCase.child(name: 'Select all', child: const _SelectAll()),
  ],
);

/// Use cases of the group of checkboxes.
final WidgetbookComponent checkboxGroupComponent = WidgetbookComponent(
  name: 'CheckboxGroup',
  useCases: <WidgetbookUseCase>[
    WidgetbookUseCase(name: 'Playground', builder: _buildGroup),
  ],
);

Widget _buildPlayground(BuildContext context) {
  return _Example(
    label: context.knobs.string(
      label: 'label',
      initialValue: 'Send me the news',
    ),
    description: context.knobs.string(label: 'description'),
    variant: enumKnob(context, 'variant', OhmyuiCheckboxVariant.values),
    size: enumKnob(
      context,
      'size',
      OhmyuiCheckboxSize.values,
      initial: OhmyuiCheckboxSize.md,
    ),
    labelPosition: enumKnob(
      context,
      'labelPosition',
      OhmyuiCheckboxLabelPosition.values,
      initial: OhmyuiCheckboxLabelPosition.end,
    ),
    required: context.knobs.boolean(label: 'required'),
    disabled: context.knobs.boolean(label: 'disabled'),
    error: context.knobs.boolean(label: 'error'),
  );
}

Widget _buildGroup(BuildContext context) {
  return OhmyuiCheckboxGroup(
    label: context.knobs.string(label: 'label', initialValue: 'Notifications'),
    description: context.knobs.string(
      label: 'description',
      initialValue: 'How we write to you.',
    ),
    orientation: enumKnob(
      context,
      'orientation',
      Axis.values,
      initial: Axis.vertical,
    ),
    required: context.knobs.boolean(label: 'required'),
    disabled: context.knobs.boolean(label: 'disabled'),
    error: context.knobs.boolean(label: 'error'),
    errorMessage: 'Choose at least one.',
    children: const <Widget>[
      _Example(label: 'Email'),
      _Example(label: 'SMS', checked: false),
      _Example(label: 'Push', checked: false),
    ],
  );
}

/// Checkbox that keeps its state.
class _Example extends StatefulWidget {
  const _Example({
    this.label = 'Send me the news',
    this.description = '',
    this.checked = true,
    this.variant = OhmyuiCheckboxVariant.primary,
    this.size = OhmyuiCheckboxSize.md,
    this.labelPosition = OhmyuiCheckboxLabelPosition.end,
    this.required = false,
    this.disabled = false,
    this.error = false,
  });

  final String label;
  final String description;
  final bool checked;
  final OhmyuiCheckboxVariant variant;
  final OhmyuiCheckboxSize size;
  final OhmyuiCheckboxLabelPosition labelPosition;
  final bool required;
  final bool disabled;
  final bool error;

  @override
  State<_Example> createState() => _ExampleState();
}

class _ExampleState extends State<_Example> {
  late bool _checked = widget.checked;

  @override
  Widget build(BuildContext context) {
    return OhmyuiCheckbox(
      label: widget.label,
      semanticLabel: widget.label == '' ? 'Checkbox' : '',
      description: widget.description,
      checked: _checked,
      variant: widget.variant,
      size: widget.size,
      labelPosition: widget.labelPosition,
      required: widget.required,
      disabled: widget.disabled,
      error: widget.error,
      errorMessage: 'Something is missing.',
      onChanged: (bool checked) => setState(() => _checked = checked),
    );
  }
}

/// Checkbox that selects every option, indeterminate when only some are.
class _SelectAll extends StatefulWidget {
  const _SelectAll();

  @override
  State<_SelectAll> createState() => _SelectAllState();
}

class _SelectAllState extends State<_SelectAll> {
  static const List<String> _all = <String>['Angular', 'React', 'Flutter'];

  Set<String> _selected = <String>{'Flutter'};

  @override
  Widget build(BuildContext context) {
    final bool hasAll = _selected.length == _all.length;
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: <Widget>[
        OhmyuiCheckbox(
          label: 'Every library',
          checked: hasAll,
          indeterminate: _selected.isNotEmpty && !hasAll,
          onChanged: (bool checked) => setState(() {
            _selected = checked ? _all.toSet() : <String>{};
          }),
        ),
        Padding(
          padding: const EdgeInsetsDirectional.only(
            start: OhmyuiTokens.spacing8,
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: <Widget>[
              for (final String library in _all)
                OhmyuiCheckbox(
                  label: library,
                  checked: _selected.contains(library),
                  onChanged: (bool checked) => setState(() {
                    _selected = <String>{
                      for (final String other in _all)
                        if (other == library
                            ? checked
                            : _selected.contains(other))
                          other,
                    };
                  }),
                ),
            ],
          ),
        ),
      ],
    );
  }
}
