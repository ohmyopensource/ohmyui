// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file divider.dart
// @description Use cases of OhmyuiDivider.

import 'package:flutter/widgets.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';
import 'package:widgetbook/widgetbook.dart';

import '../showcase.dart';

/// Use cases of the divider.
final WidgetbookComponent dividerComponent = WidgetbookComponent(
  name: 'Divider',
  useCases: <WidgetbookUseCase>[
    WidgetbookUseCase(name: 'Playground', builder: _buildPlayground),
    WidgetbookUseCase.child(
      name: 'Variants',
      child: Showcase(width: 240, <String, Widget>{
        for (final OhmyuiDividerVariant variant in OhmyuiDividerVariant.values)
          variant.name: OhmyuiDivider(
            variant: variant,
            size: .sm,
            label: 'Label',
          ),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'Styles and thicknesses',
      child: Showcase(width: 240, <String, Widget>{
        for (final OhmyuiDividerAppearance appearance
            in OhmyuiDividerAppearance.values)
          for (final OhmyuiDividerSize size in OhmyuiDividerSize.values)
            '${appearance.name}, ${size.name}': OhmyuiDivider(
              appearance: appearance,
              size: size,
              variant: .primary,
            ),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'Label',
      child: Showcase(width: 320, <String, Widget>{
        for (final OhmyuiDividerLabelPosition position
            in OhmyuiDividerLabelPosition.values)
          position.name: OhmyuiDivider(label: 'or', labelPosition: position),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'Vertical',
      child: const IntrinsicHeight(
        child: Row(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: <Widget>[
            SizedBox(width: 160, child: OhmyuiText('Three years\nof lessons')),
            OhmyuiDivider(orientation: Axis.vertical),
            SizedBox(width: 160, child: OhmyuiText('Two sessions\nof exams')),
            OhmyuiDivider(orientation: Axis.vertical, label: 'or'),
            SizedBox(width: 160, child: OhmyuiText('A thesis\nat the end')),
          ],
        ),
      ),
    ),
  ],
);

Widget _buildPlayground(BuildContext context) {
  final Axis orientation = enumKnob(
    context,
    'orientation',
    Axis.values,
    initial: Axis.horizontal,
  );
  return SizedBox(
    width: orientation == Axis.horizontal ? 480 : null,
    height: orientation == Axis.vertical ? 160 : null,
    child: OhmyuiDivider(
      orientation: orientation,
      label: context.knobs.string(label: 'label'),
      labelPosition: enumKnob(
        context,
        'labelPosition',
        OhmyuiDividerLabelPosition.values,
        initial: OhmyuiDividerLabelPosition.center,
      ),
      variant: enumKnob(
        context,
        'variant',
        OhmyuiDividerVariant.values,
        initial: OhmyuiDividerVariant.neutral,
      ),
      appearance: enumKnob(
        context,
        'appearance',
        OhmyuiDividerAppearance.values,
      ),
      size: enumKnob(context, 'size', OhmyuiDividerSize.values),
      spacing: enumKnob(
        context,
        'spacing',
        OhmyuiDividerSpacing.values,
        initial: OhmyuiDividerSpacing.md,
      ),
    ),
  );
}
