// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file color_picker.dart
// @description Use cases of OhmyuiColorPicker.

import 'package:flutter/widgets.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';
import 'package:widgetbook/widgetbook.dart';

import '../showcase.dart';

/// Use cases of the color field.
final WidgetbookComponent colorPickerComponent = WidgetbookComponent(
  name: 'ColorPicker',
  useCases: <WidgetbookUseCase>[
    WidgetbookUseCase(name: 'Playground', builder: _buildPlayground),
    WidgetbookUseCase.child(
      name: 'Looks',
      child: Showcase(width: 280, <String, Widget>{
        for (final OhmyuiColorPickerAppearance appearance
            in OhmyuiColorPickerAppearance.values)
          appearance.name: _Example(appearance: appearance),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'Variants',
      child: Showcase(width: 280, <String, Widget>{
        for (final OhmyuiColorPickerVariant variant
            in OhmyuiColorPickerVariant.values)
          variant.name: _Example(variant: variant),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'Sizes',
      child: Showcase(width: 280, <String, Widget>{
        for (final OhmyuiColorPickerSize size in OhmyuiColorPickerSize.values)
          size.name: _Example(size: size, clearable: true),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'States',
      child: const Showcase(width: 280, <String, Widget>{
        'help': _Example(hint: 'Students see it in the timetable.'),
        'error': _Example(errorMessage: 'Choose a color.'),
        'success': _Example(successMessage: 'No other course has it.'),
        'empty': _Example(hasValue: false),
        'disabled': _Example(disabled: true),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'Forms, opacity and suggestions',
      child: Showcase(width: 280, <String, Widget>{
        for (final OhmyuiColorFormat format in OhmyuiColorFormat.values)
          format.name: _Example(format: format),
        'opacity': const _Example(alpha: true),
        'suggestions': const _Example(swatches: _palette),
      }),
    ),
  ],
);

/// Suggested colors.
const List<OhmyuiColorSwatch> _palette = <OhmyuiColorSwatch>[
  OhmyuiColorSwatch(Color(0xFFEF4444), label: 'Red'),
  OhmyuiColorSwatch(Color(0xFFF97316), label: 'Orange'),
  OhmyuiColorSwatch(Color(0xFFEAB308), label: 'Yellow'),
  OhmyuiColorSwatch(Color(0xFF22C55E), label: 'Green'),
  OhmyuiColorSwatch(Color(0xFF14B8A6), label: 'Teal'),
  OhmyuiColorSwatch(Color(0xFF3B82F6), label: 'Blue'),
  OhmyuiColorSwatch(Color(0xFF6366F1), label: 'Indigo'),
  OhmyuiColorSwatch(Color(0xFFA855F7), label: 'Purple'),
  OhmyuiColorSwatch(Color(0xFFEC4899), label: 'Pink'),
  OhmyuiColorSwatch(Color(0xFF64748B), label: 'Slate'),
  OhmyuiColorSwatch(Color(0xFF111827), label: 'Ink'),
  OhmyuiColorSwatch(Color(0xFFFFFFFF), label: 'White'),
];

Widget _buildPlayground(BuildContext context) {
  return SizedBox(
    width: 320,
    child: _Example(
      label: context.knobs.string(
        label: 'label',
        initialValue: 'Color of the course',
      ),
      hint: context.knobs.string(label: 'hint'),
      errorMessage: context.knobs.string(label: 'errorMessage'),
      successMessage: context.knobs.string(label: 'successMessage'),
      variant: enumKnob(context, 'variant', OhmyuiColorPickerVariant.values),
      appearance: enumKnob(
        context,
        'appearance',
        OhmyuiColorPickerAppearance.values,
      ),
      size: enumKnob(
        context,
        'size',
        OhmyuiColorPickerSize.values,
        initial: OhmyuiColorPickerSize.md,
      ),
      format: enumKnob(context, 'format', OhmyuiColorFormat.values),
      alpha: context.knobs.boolean(label: 'alpha', initialValue: true),
      swatches: _palette,
      clearable: context.knobs.boolean(label: 'clearable', initialValue: true),
      disabled: context.knobs.boolean(label: 'disabled'),
    ),
  );
}

/// Field that keeps its value, as an application does.
class _Example extends StatefulWidget {
  const _Example({
    this.hasValue = true,
    this.format = OhmyuiColorFormat.hex,
    this.alpha = false,
    this.swatches = const <OhmyuiColorSwatch>[],
    this.label = 'Color of the course',
    this.hint = '',
    this.errorMessage = '',
    this.successMessage = '',
    this.variant = OhmyuiColorPickerVariant.primary,
    this.appearance = OhmyuiColorPickerAppearance.outline,
    this.size = OhmyuiColorPickerSize.md,
    this.clearable = false,
    this.disabled = false,
  });

  /// Whether the field starts with a value.
  final bool hasValue;
  final OhmyuiColorFormat format;
  final bool alpha;
  final List<OhmyuiColorSwatch> swatches;
  final String label;
  final String hint;
  final String errorMessage;
  final String successMessage;
  final OhmyuiColorPickerVariant variant;
  final OhmyuiColorPickerAppearance appearance;
  final OhmyuiColorPickerSize size;
  final bool clearable;
  final bool disabled;

  @override
  State<_Example> createState() => _ExampleState();
}

class _ExampleState extends State<_Example> {
  late Color? _value = !widget.hasValue
      ? null
      : widget.alpha
      ? const Color(0x993B82F6)
      : const Color(0xFF3B82F6);

  @override
  Widget build(BuildContext context) {
    return OhmyuiColorPicker(
      label: widget.label,
      format: widget.format,
      alpha: widget.alpha,
      swatches: widget.swatches,
      hint: widget.hint,
      errorMessage: widget.errorMessage,
      successMessage: widget.successMessage,
      variant: widget.variant,
      appearance: widget.appearance,
      size: widget.size,
      clearable: widget.clearable,
      disabled: widget.disabled,
      value: _value,
      onChanged: (Color? value) => setState(() => _value = value),
    );
  }
}
