// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file tag_input.dart
// @description Use cases of OhmyuiTagInput.

import 'package:flutter/widgets.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';
import 'package:widgetbook/widgetbook.dart';

import '../showcase.dart';

/// Use cases of the field with tags.
final WidgetbookComponent tagInputComponent = WidgetbookComponent(
  name: 'TagInput',
  useCases: <WidgetbookUseCase>[
    WidgetbookUseCase(name: 'Playground', builder: _buildPlayground),
    WidgetbookUseCase.child(
      name: 'Looks',
      child: Showcase(width: 280, <String, Widget>{
        for (final OhmyuiTagInputAppearance appearance
            in OhmyuiTagInputAppearance.values)
          appearance.name: _Example(appearance: appearance),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'Variants',
      child: Showcase(width: 280, <String, Widget>{
        for (final OhmyuiTagInputVariant variant
            in OhmyuiTagInputVariant.values)
          variant.name: _Example(variant: variant),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'Sizes',
      child: Showcase(width: 280, <String, Widget>{
        for (final OhmyuiTagInputSize size in OhmyuiTagInputSize.values)
          size.name: _Example(size: size, clearable: true),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'States',
      child: const Showcase(width: 280, <String, Widget>{
        'help': _Example(hint: 'Separate them with a comma.', tags: <String>[]),
        'error': _Example(errorMessage: 'Add at least three topics.'),
        'success': _Example(successMessage: 'Saved.'),
        'disabled': _Example(disabled: true),
        'loading': _Example(loading: true),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'Suggestions and limit',
      child: const SizedBox(
        width: 320,
        child: _Example(
          hint: 'Only the topics of the list.',
          tags: <String>['Flutter'],
          suggestions: _topics,
          allowCustom: false,
          maxTags: 4,
          clearable: true,
        ),
      ),
    ),
  ],
);

const List<String> _topics = <String>[
  'Angular',
  'Dart',
  'Docker',
  'Flutter',
  'Java',
  'JavaScript',
  'Kotlin',
  'React',
  'Spring Boot',
  'TypeScript',
];

Widget _buildPlayground(BuildContext context) {
  return SizedBox(
    width: 360,
    child: _Example(
      label: context.knobs.string(label: 'label', initialValue: 'Topics'),
      placeholder: context.knobs.string(
        label: 'placeholder',
        initialValue: 'Add a topic',
      ),
      hint: context.knobs.string(label: 'hint'),
      errorMessage: context.knobs.string(label: 'errorMessage'),
      successMessage: context.knobs.string(label: 'successMessage'),
      variant: enumKnob(context, 'variant', OhmyuiTagInputVariant.values),
      appearance: enumKnob(
        context,
        'appearance',
        OhmyuiTagInputAppearance.values,
      ),
      size: enumKnob(
        context,
        'size',
        OhmyuiTagInputSize.values,
        initial: OhmyuiTagInputSize.md,
      ),
      suggestions:
          context.knobs.boolean(label: 'suggestions', initialValue: true)
          ? _topics
          : null,
      allowCustom: context.knobs.boolean(
        label: 'allowCustom',
        initialValue: true,
      ),
      clearable: context.knobs.boolean(label: 'clearable', initialValue: true),
      disabled: context.knobs.boolean(label: 'disabled'),
      loading: context.knobs.boolean(label: 'loading'),
    ),
  );
}

/// Field that keeps its tags, as an application does.
class _Example extends StatefulWidget {
  const _Example({
    this.label = 'Topics',
    this.tags = const <String>['Dart', 'Flutter'],
    this.suggestions,
    this.placeholder = 'Add a topic',
    this.hint = '',
    this.errorMessage = '',
    this.successMessage = '',
    this.variant = OhmyuiTagInputVariant.primary,
    this.appearance = OhmyuiTagInputAppearance.outline,
    this.size = OhmyuiTagInputSize.md,
    this.allowCustom = true,
    this.maxTags,
    this.clearable = false,
    this.disabled = false,
    this.loading = false,
  });

  final String label;
  final List<String> tags;
  final List<String>? suggestions;
  final String placeholder;
  final String hint;
  final String errorMessage;
  final String successMessage;
  final OhmyuiTagInputVariant variant;
  final OhmyuiTagInputAppearance appearance;
  final OhmyuiTagInputSize size;
  final bool allowCustom;
  final int? maxTags;
  final bool clearable;
  final bool disabled;
  final bool loading;

  @override
  State<_Example> createState() => _ExampleState();
}

class _ExampleState extends State<_Example> {
  late List<String> _tags = widget.tags;

  @override
  Widget build(BuildContext context) {
    return OhmyuiTagInput(
      label: widget.label,
      tags: _tags,
      suggestions: widget.suggestions,
      placeholder: widget.placeholder,
      hint: widget.hint,
      errorMessage: widget.errorMessage,
      successMessage: widget.successMessage,
      variant: widget.variant,
      appearance: widget.appearance,
      size: widget.size,
      allowCustom: widget.allowCustom,
      maxTags: widget.maxTags,
      clearable: widget.clearable,
      disabled: widget.disabled,
      loading: widget.loading,
      onChanged: (List<String> tags) => setState(() => _tags = tags),
    );
  }
}
