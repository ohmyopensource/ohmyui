// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file popover.dart
// @description Use cases of OhmyuiPopover.

import 'package:flutter/widgets.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';
import 'package:widgetbook/widgetbook.dart';

import '../showcase.dart';

/// Use cases of the popover.
final WidgetbookComponent popoverComponent = WidgetbookComponent(
  name: 'Popover',
  useCases: <WidgetbookUseCase>[
    WidgetbookUseCase(name: 'Playground', builder: _buildPlayground),
    WidgetbookUseCase.child(
      name: 'Sizes',
      child: Showcase(width: 160, <String, Widget>{
        for (final OhmyuiPopoverSize size in OhmyuiPopoverSize.values)
          size.name: _popover(size: size),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'Sides',
      child: Showcase(width: 160, <String, Widget>{
        for (final OhmyuiPopoverSide side in OhmyuiPopoverSide.values)
          side.name: _popover(side: side, size: OhmyuiPopoverSize.sm),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'Without a title',
      child: Showcase(width: 160, <String, Widget>{
        'close button': _popover(title: ''),
        'only the content': _popover(title: '', closable: false),
      }),
    ),
    WidgetbookUseCase.child(name: 'Filters', child: const _Filters()),
  ],
);

Widget _popover({
  String title = 'Winter session',
  OhmyuiPopoverSide side = OhmyuiPopoverSide.bottom,
  OhmyuiPopoverAlign align = OhmyuiPopoverAlign.center,
  OhmyuiPopoverSize size = OhmyuiPopoverSize.md,
  bool closable = true,
}) => OhmyuiPopover(
  title: title,
  side: side,
  align: align,
  size: size,
  closable: closable,
  trigger: (BuildContext context, VoidCallback toggle) =>
      OhmyuiButton(label: 'Details', variant: .outline, onPressed: toggle),
  child: const Text(
    'From 12 January to 28 February. You can enroll until five days before '
    'each exam.',
  ),
);

Widget _buildPlayground(BuildContext context) {
  return SizedBox(
    width: 160,
    child: _popover(
      title: context.knobs.string(
        label: 'title',
        initialValue: 'Winter session',
      ),
      side: enumKnob(
        context,
        'side',
        OhmyuiPopoverSide.values,
        initial: OhmyuiPopoverSide.bottom,
      ),
      align: enumKnob(
        context,
        'align',
        OhmyuiPopoverAlign.values,
        initial: OhmyuiPopoverAlign.center,
      ),
      size: enumKnob(
        context,
        'size',
        OhmyuiPopoverSize.values,
        initial: OhmyuiPopoverSize.md,
      ),
      closable: context.knobs.boolean(label: 'closable', initialValue: true),
    ),
  );
}

/// Fields in a popover, with a button that closes it.
class _Filters extends StatefulWidget {
  const _Filters();

  @override
  State<_Filters> createState() => _FiltersState();
}

class _FiltersState extends State<_Filters> {
  final MenuController _popover = MenuController();
  String? _year;
  num? _credits = 6;

  @override
  Widget build(BuildContext context) {
    return SizedBox(
      width: 160,
      child: OhmyuiPopover(
        title: 'Filters',
        align: .start,
        controller: _popover,
        trigger: (BuildContext context, VoidCallback toggle) => OhmyuiButton(
          label: 'Filters',
          icon: const Icon(OhmyuiIcons.slidersHorizontal),
          onPressed: toggle,
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          spacing: OhmyuiTokens.spacing4,
          children: <Widget>[
            OhmyuiSelect<String>(
              label: 'Year',
              options: const <OhmyuiSelectOption<String>>[
                OhmyuiSelectOption<String>(value: '1', label: 'First'),
                OhmyuiSelectOption<String>(value: '2', label: 'Second'),
                OhmyuiSelectOption<String>(value: '3', label: 'Third'),
              ],
              value: _year,
              onChanged: (String? value) => setState(() => _year = value),
            ),
            OhmyuiNumberInput(
              label: 'Credits',
              min: 3,
              max: 12,
              value: _credits,
              onChanged: (num? value) => setState(() => _credits = value),
            ),
            OhmyuiButton(label: 'Apply', onPressed: _popover.close),
          ],
        ),
      ),
    );
  }
}
