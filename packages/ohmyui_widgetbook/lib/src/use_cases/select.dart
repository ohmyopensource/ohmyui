// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file select.dart
// @description Use cases of OhmyuiSelect.

import 'package:flutter/widgets.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';
import 'package:widgetbook/widgetbook.dart';

import '../showcase.dart';

/// Use cases of the select.
final WidgetbookComponent selectComponent = WidgetbookComponent(
  name: 'Select',
  useCases: <WidgetbookUseCase>[
    WidgetbookUseCase(name: 'Playground', builder: _buildPlayground),
    WidgetbookUseCase.child(
      name: 'Looks',
      child: Showcase(width: 280, <String, Widget>{
        for (final OhmyuiSelectAppearance appearance
            in OhmyuiSelectAppearance.values)
          appearance.name: _Example(appearance: appearance),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'Variants',
      child: Showcase(width: 280, <String, Widget>{
        for (final OhmyuiSelectVariant variant in OhmyuiSelectVariant.values)
          variant.name: _Example(variant: variant),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'Sizes',
      child: Showcase(width: 280, <String, Widget>{
        for (final OhmyuiSelectSize size in OhmyuiSelectSize.values)
          size.name: _Example(size: size, clearable: true),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'States',
      child: const Showcase(width: 280, <String, Widget>{
        'help': _Example(hint: 'Main language of the project.', value: null),
        'error': _Example(errorMessage: 'Choose a language.', value: null),
        'success': _Example(successMessage: 'Supported language.'),
        'disabled': _Example(disabled: true),
        'loading': _Example(loading: true),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'Search',
      child: const SizedBox(
        width: 320,
        child: _Example(
          label: 'City',
          options: _cities,
          value: null,
          searchable: true,
          clearable: true,
        ),
      ),
    ),
    WidgetbookUseCase.child(
      name: 'Groups and second lines',
      child: const SizedBox(
        width: 320,
        child: _Example(
          label: 'Technology',
          options: _stack,
          value: null,
          searchable: true,
        ),
      ),
    ),
    WidgetbookUseCase.child(name: 'More choices', child: const _Multiple()),
  ],
);

const List<OhmyuiSelectOption<String>> _languages =
    <OhmyuiSelectOption<String>>[
      OhmyuiSelectOption<String>(value: 'ts', label: 'TypeScript'),
      OhmyuiSelectOption<String>(value: 'dart', label: 'Dart'),
      OhmyuiSelectOption<String>(value: 'java', label: 'Java'),
      OhmyuiSelectOption<String>(value: 'kotlin', label: 'Kotlin'),
      OhmyuiSelectOption<String>(
        value: 'cobol',
        label: 'COBOL',
        disabled: true,
      ),
      OhmyuiSelectOption<String>(value: 'python', label: 'Python'),
      OhmyuiSelectOption<String>(value: 'rust', label: 'Rust'),
    ];

const List<OhmyuiSelectOption<String>> _cities = <OhmyuiSelectOption<String>>[
  OhmyuiSelectOption<String>(value: 'an', label: 'Ancona'),
  OhmyuiSelectOption<String>(value: 'bo', label: 'Bologna'),
  OhmyuiSelectOption<String>(value: 'cb', label: 'Campobasso'),
  OhmyuiSelectOption<String>(value: 'co', label: 'Cantù'),
  OhmyuiSelectOption<String>(value: 'pg', label: 'Città di Castello'),
  OhmyuiSelectOption<String>(value: 'fc', label: 'Forlì'),
  OhmyuiSelectOption<String>(value: 'is', label: 'Isernia'),
  OhmyuiSelectOption<String>(value: 'mi', label: 'Milano'),
  OhmyuiSelectOption<String>(value: 'rm', label: 'Roma'),
  OhmyuiSelectOption<String>(value: 'tm', label: 'Termoli'),
];

const List<OhmyuiSelectOption<String>> _stack = <OhmyuiSelectOption<String>>[
  OhmyuiSelectOption<String>(
    value: 'angular',
    label: 'Angular',
    description: 'Signals, standalone components',
    group: 'Frontend',
  ),
  OhmyuiSelectOption<String>(
    value: 'flutter',
    label: 'Flutter',
    description: 'One code base for mobile and web',
    group: 'Frontend',
  ),
  OhmyuiSelectOption<String>(
    value: 'spring',
    label: 'Spring Boot',
    description: 'Java and Kotlin services',
    group: 'Backend',
  ),
  OhmyuiSelectOption<String>(
    value: 'nest',
    label: 'NestJS',
    description: 'TypeScript on Node.js',
    group: 'Backend',
  ),
  OhmyuiSelectOption<String>(
    value: 'postgres',
    label: 'PostgreSQL',
    group: 'Database',
  ),
];

Widget _buildPlayground(BuildContext context) {
  return SizedBox(
    width: 360,
    child: _Example(
      label: context.knobs.string(label: 'label', initialValue: 'Language'),
      placeholder: context.knobs.string(label: 'placeholder'),
      hint: context.knobs.string(label: 'hint'),
      errorMessage: context.knobs.string(label: 'errorMessage'),
      successMessage: context.knobs.string(label: 'successMessage'),
      variant: enumKnob(context, 'variant', OhmyuiSelectVariant.values),
      appearance: enumKnob(
        context,
        'appearance',
        OhmyuiSelectAppearance.values,
      ),
      size: enumKnob(
        context,
        'size',
        OhmyuiSelectSize.values,
        initial: OhmyuiSelectSize.md,
      ),
      searchable: context.knobs.boolean(label: 'searchable'),
      clearable: context.knobs.boolean(label: 'clearable', initialValue: true),
      disabled: context.knobs.boolean(label: 'disabled'),
      required: context.knobs.boolean(label: 'required'),
      loading: context.knobs.boolean(label: 'loading'),
    ),
  );
}

/// Select that keeps its value, as an application does.
class _Example extends StatefulWidget {
  const _Example({
    this.label = 'Language',
    this.options = _languages,
    this.value = 'dart',
    this.placeholder = '',
    this.hint = '',
    this.errorMessage = '',
    this.successMessage = '',
    this.variant = OhmyuiSelectVariant.primary,
    this.appearance = OhmyuiSelectAppearance.outline,
    this.size = OhmyuiSelectSize.md,
    this.searchable = false,
    this.clearable = false,
    this.disabled = false,
    this.required = false,
    this.loading = false,
  });

  final String label;
  final List<OhmyuiSelectOption<String>> options;
  final String? value;
  final String placeholder;
  final String hint;
  final String errorMessage;
  final String successMessage;
  final OhmyuiSelectVariant variant;
  final OhmyuiSelectAppearance appearance;
  final OhmyuiSelectSize size;
  final bool searchable;
  final bool clearable;
  final bool disabled;
  final bool required;
  final bool loading;

  @override
  State<_Example> createState() => _ExampleState();
}

class _ExampleState extends State<_Example> {
  late String? _value = widget.value;

  @override
  Widget build(BuildContext context) {
    return OhmyuiSelect<String>(
      label: widget.label,
      options: widget.options,
      value: _value,
      placeholder: widget.placeholder,
      hint: widget.hint,
      errorMessage: widget.errorMessage,
      successMessage: widget.successMessage,
      variant: widget.variant,
      appearance: widget.appearance,
      size: widget.size,
      searchable: widget.searchable,
      clearable: widget.clearable,
      disabled: widget.disabled,
      required: widget.required,
      loading: widget.loading,
      onChanged: (String? value) => setState(() => _value = value),
    );
  }
}

class _Multiple extends StatefulWidget {
  const _Multiple();

  @override
  State<_Multiple> createState() => _MultipleState();
}

class _MultipleState extends State<_Multiple> {
  List<String> _values = <String>['flutter', 'spring'];

  @override
  Widget build(BuildContext context) {
    return SizedBox(
      width: 320,
      child: OhmyuiSelect<String>.multiple(
        label: 'Stack',
        options: _stack,
        values: _values,
        clearable: true,
        onChanged: (List<String> values) => setState(() => _values = values),
      ),
    );
  }
}
