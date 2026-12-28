// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file filter.dart
// @description Use cases of OhmyuiFilter.

import 'package:flutter/widgets.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';
import 'package:widgetbook/widgetbook.dart';

import '../showcase.dart';

/// Use cases of the filter.
final WidgetbookComponent filterComponent = WidgetbookComponent(
  name: 'Filter',
  useCases: <WidgetbookUseCase>[
    WidgetbookUseCase(name: 'Playground', builder: _buildPlayground),
    for (final OhmyuiFilterVariant variant in OhmyuiFilterVariant.values)
      WidgetbookUseCase.child(
        name: 'Variant: ${variant.name}',
        child: _Example(variant: variant),
      ),
    for (final OhmyuiFilterSize size in OhmyuiFilterSize.values)
      WidgetbookUseCase.child(
        name: 'Size: ${size.name}',
        child: _Example(size: size),
      ),
    WidgetbookUseCase.child(name: 'Live', child: const _Example(live: true)),
    WidgetbookUseCase.child(
      name: 'Only chips',
      child: const _Example(live: true, searchable: false, hasSelects: false),
    ),
  ],
);

Widget _buildPlayground(BuildContext context) {
  return _Example(
    searchable: context.knobs.boolean(label: 'searchable', initialValue: true),
    hasSelects: context.knobs.boolean(label: 'selects', initialValue: true),
    hasChips: context.knobs.boolean(label: 'chips', initialValue: true),
    showActiveCount: context.knobs.boolean(
      label: 'showActiveCount',
      initialValue: true,
    ),
    live: context.knobs.boolean(label: 'live'),
    variant: enumKnob(context, 'variant', OhmyuiFilterVariant.values),
    size: enumKnob(
      context,
      'size',
      OhmyuiFilterSize.values,
      initial: OhmyuiFilterSize.md,
    ),
  );
}

/// Filter with the state that it passes to the application.
class _Example extends StatefulWidget {
  const _Example({
    this.searchable = true,
    this.hasSelects = true,
    this.hasChips = true,
    this.showActiveCount = true,
    this.live = false,
    this.variant = OhmyuiFilterVariant.primary,
    this.size = OhmyuiFilterSize.md,
  });

  final bool searchable;
  final bool hasSelects;
  final bool hasChips;
  final bool showActiveCount;
  final bool live;
  final OhmyuiFilterVariant variant;
  final OhmyuiFilterSize size;

  @override
  State<_Example> createState() => _ExampleState();
}

class _ExampleState extends State<_Example> {
  static const OhmyuiFilterState _initial = OhmyuiFilterState(
    chips: <String, List<Object>>{
      'library': <Object>['Flutter'],
    },
  );

  OhmyuiFilterState _state = _initial;

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      spacing: OhmyuiTokens.spacing6,
      children: <Widget>[
        OhmyuiFilter(
          searchable: widget.searchable,
          selects: <OhmyuiFilterSelect>[
            if (widget.hasSelects) ...<OhmyuiFilterSelect>[
              _select('status', 'Status', <String>['Open', 'Closed']),
              _select('order', 'Order', <String>['Newest', 'Oldest', 'Name']),
            ],
          ],
          chips: <OhmyuiFilterChips>[
            if (widget.hasChips)
              OhmyuiFilterChips(
                key: 'library',
                label: 'Library',
                multiple: true,
                options: _options(<String>['Angular', 'React', 'Flutter']),
              ),
          ],
          initialState: _initial,
          showActiveCount: widget.showActiveCount,
          live: widget.live,
          variant: widget.variant,
          size: widget.size,
          onChanged: (OhmyuiFilterState state) =>
              setState(() => _state = state),
        ),
        OhmyuiText(
          'search: "${_state.search}", selects: ${_state.selects}, '
          'chips: ${_state.chips}',
          variant: .caption,
        ),
      ],
    );
  }

  OhmyuiFilterSelect _select(String key, String label, List<String> names) =>
      OhmyuiFilterSelect(key: key, label: label, options: _options(names));

  List<OhmyuiFilterOption> _options(List<String> names) => <OhmyuiFilterOption>[
    for (final String name in names)
      OhmyuiFilterOption(value: name, label: name),
  ];
}
