// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file combobox.dart
// @description Use cases of OhmyuiCombobox.

import 'dart:async';

import 'package:flutter/widgets.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';
import 'package:widgetbook/widgetbook.dart';

import '../showcase.dart';

/// Use cases of the combobox.
final WidgetbookComponent comboboxComponent = WidgetbookComponent(
  name: 'Combobox',
  useCases: <WidgetbookUseCase>[
    WidgetbookUseCase(name: 'Playground', builder: _buildPlayground),
    WidgetbookUseCase.child(
      name: 'Looks',
      child: Showcase(width: 280, <String, Widget>{
        for (final OhmyuiComboboxAppearance appearance
            in OhmyuiComboboxAppearance.values)
          appearance.name: _Example(appearance: appearance),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'Variants',
      child: Showcase(width: 280, <String, Widget>{
        for (final OhmyuiComboboxVariant variant
            in OhmyuiComboboxVariant.values)
          variant.name: _Example(variant: variant),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'Sizes',
      child: Showcase(width: 280, <String, Widget>{
        for (final OhmyuiComboboxSize size in OhmyuiComboboxSize.values)
          size.name: _Example(size: size, clearable: true),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'States',
      child: const Showcase(width: 280, <String, Widget>{
        'help': _Example(hint: 'Start typing the name.', value: null),
        'error': _Example(errorMessage: 'Choose a city.', value: null),
        'success': _Example(successMessage: 'We deliver there.'),
        'disabled': _Example(disabled: true),
        'loading': _Example(loading: true),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'Free text',
      child: const SizedBox(
        width: 320,
        child: _Example(
          hint: 'A city that is not in the list is fine too.',
          value: null,
          isFree: true,
          clearable: true,
        ),
      ),
    ),
    WidgetbookUseCase.child(
      name: 'Options from a server',
      child: const SizedBox(width: 320, child: _Server()),
    ),
  ],
);

const List<OhmyuiComboboxOption<String>> _cities =
    <OhmyuiComboboxOption<String>>[
      OhmyuiComboboxOption<String>(
        value: 'Campobasso',
        label: 'Campobasso',
        description: 'Regional capital',
        group: 'Molise',
      ),
      OhmyuiComboboxOption<String>(
        value: 'Isernia',
        label: 'Isernia',
        group: 'Molise',
      ),
      OhmyuiComboboxOption<String>(
        value: 'Termoli',
        label: 'Termoli',
        description: 'On the coast',
        group: 'Molise',
      ),
      OhmyuiComboboxOption<String>(
        value: 'Cantù',
        label: 'Cantù',
        group: 'Lombardy',
      ),
      OhmyuiComboboxOption<String>(
        value: 'Milano',
        label: 'Milano',
        description: 'Regional capital',
        group: 'Lombardy',
      ),
      OhmyuiComboboxOption<String>(
        value: 'Monza',
        label: 'Monza',
        group: 'Lombardy',
        disabled: true,
      ),
    ];

Widget _buildPlayground(BuildContext context) {
  return SizedBox(
    width: 360,
    child: _Example(
      label: context.knobs.string(label: 'label', initialValue: 'City'),
      placeholder: context.knobs.string(
        label: 'placeholder',
        initialValue: 'Search a city',
      ),
      hint: context.knobs.string(label: 'hint'),
      errorMessage: context.knobs.string(label: 'errorMessage'),
      successMessage: context.knobs.string(label: 'successMessage'),
      variant: enumKnob(context, 'variant', OhmyuiComboboxVariant.values),
      appearance: enumKnob(
        context,
        'appearance',
        OhmyuiComboboxAppearance.values,
      ),
      size: enumKnob(
        context,
        'size',
        OhmyuiComboboxSize.values,
        initial: OhmyuiComboboxSize.md,
      ),
      filter: enumKnob(context, 'filter', OhmyuiComboboxFilter.values),
      isFree: context.knobs.boolean(label: 'free text'),
      clearable: context.knobs.boolean(label: 'clearable', initialValue: true),
      disabled: context.knobs.boolean(label: 'disabled'),
      loading: context.knobs.boolean(label: 'loading'),
    ),
  );
}

/// Combobox that keeps its value, as an application does.
class _Example extends StatefulWidget {
  const _Example({
    this.label = 'City',
    this.value = 'Termoli',
    this.placeholder = 'Search a city',
    this.hint = '',
    this.errorMessage = '',
    this.successMessage = '',
    this.variant = OhmyuiComboboxVariant.primary,
    this.appearance = OhmyuiComboboxAppearance.outline,
    this.size = OhmyuiComboboxSize.md,
    this.filter = OhmyuiComboboxFilter.contains,
    this.isFree = false,
    this.clearable = false,
    this.disabled = false,
    this.loading = false,
  });

  final String label;
  final String? value;
  final String placeholder;
  final String hint;
  final String errorMessage;
  final String successMessage;
  final OhmyuiComboboxVariant variant;
  final OhmyuiComboboxAppearance appearance;
  final OhmyuiComboboxSize size;
  final OhmyuiComboboxFilter filter;
  final bool isFree;
  final bool clearable;
  final bool disabled;
  final bool loading;

  @override
  State<_Example> createState() => _ExampleState();
}

class _ExampleState extends State<_Example> {
  late String? _value = widget.value;

  @override
  Widget build(BuildContext context) {
    return OhmyuiCombobox<String>(
      label: widget.label,
      options: _cities,
      value: _value,
      placeholder: widget.placeholder,
      hint: widget.hint,
      errorMessage: widget.errorMessage,
      successMessage: widget.successMessage,
      variant: widget.variant,
      appearance: widget.appearance,
      size: widget.size,
      filter: widget.filter,
      createValue: widget.isFree ? (String text) => text : null,
      clearable: widget.clearable,
      disabled: widget.disabled,
      loading: widget.loading,
      onChanged: (String? value) => setState(() => _value = value),
    );
  }
}

/// Combobox whose options come later, as from a server.
class _Server extends StatefulWidget {
  const _Server();

  @override
  State<_Server> createState() => _ServerState();
}

class _ServerState extends State<_Server> {
  String? _value;
  List<OhmyuiComboboxOption<String>> _options =
      const <OhmyuiComboboxOption<String>>[];
  Timer? _answer;

  @override
  void dispose() {
    _answer?.cancel();
    super.dispose();
  }

  void _search(String text) {
    _answer?.cancel();
    final String term = text.trim().toLowerCase();
    setState(() {
      _answer = Timer(const Duration(milliseconds: 800), () {
        setState(() {
          _answer = null;
          _options = <OhmyuiComboboxOption<String>>[
            for (final OhmyuiComboboxOption<String> city in _cities)
              if (city.label.toLowerCase().contains(term)) city,
          ];
        });
      });
    });
  }

  @override
  Widget build(BuildContext context) {
    return OhmyuiCombobox<String>(
      label: 'City',
      placeholder: 'At least two letters',
      options: _options,
      value: _value,
      filter: OhmyuiComboboxFilter.none,
      minLength: 2,
      loading: _answer != null,
      clearable: true,
      onChanged: (String? value) => setState(() => _value = value),
      onSearchChanged: _search,
    );
  }
}
