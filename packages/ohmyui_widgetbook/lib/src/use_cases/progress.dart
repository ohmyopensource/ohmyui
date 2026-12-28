// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file progress.dart
// @description Use cases of OhmyuiProgress.

import 'package:flutter/widgets.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';
import 'package:widgetbook/widgetbook.dart';

import '../showcase.dart';

/// Use cases of the progress.
final WidgetbookComponent progressComponent = WidgetbookComponent(
  name: 'Progress',
  useCases: <WidgetbookUseCase>[
    WidgetbookUseCase(name: 'Playground', builder: _buildPlayground),
    WidgetbookUseCase.child(
      name: 'Variants',
      child: Showcase(width: 240, <String, Widget>{
        for (final OhmyuiProgressVariant variant
            in OhmyuiProgressVariant.values)
          variant.name: OhmyuiProgress(value: 60, variant: variant),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'Bars',
      child: Showcase(width: 240, <String, Widget>{
        for (final OhmyuiProgressSize size in OhmyuiProgressSize.values)
          size.name: OhmyuiProgress(
            value: 42,
            size: size,
            label: 'Upload',
            showValue: true,
          ),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'Circles',
      child: Showcase(<String, Widget>{
        for (final OhmyuiProgressSize size in OhmyuiProgressSize.values)
          size.name: OhmyuiProgress(
            value: 42,
            shape: .circle,
            size: size,
            label: 'Upload',
            showValue: true,
          ),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'Without a value',
      child: const Showcase(width: 240, <String, Widget>{
        'bar': OhmyuiProgress(value: null, label: 'Upload'),
        'circle': OhmyuiProgress(value: null, shape: .circle),
      }),
    ),
  ],
);

Widget _buildPlayground(BuildContext context) {
  final double value = context.knobs.double.slider(
    label: 'value',
    initialValue: 42,
    min: 0,
    max: 100,
  );
  return SizedBox(
    width: 360,
    child: OhmyuiProgress(
      value: context.knobs.boolean(label: 'without a value') ? null : value,
      label: context.knobs.string(label: 'label', initialValue: 'Upload'),
      showValue: context.knobs.boolean(label: 'showValue', initialValue: true),
      shape: enumKnob(context, 'shape', OhmyuiProgressShape.values),
      variant: enumKnob(context, 'variant', OhmyuiProgressVariant.values),
      size: enumKnob(
        context,
        'size',
        OhmyuiProgressSize.values,
        initial: OhmyuiProgressSize.md,
      ),
    ),
  );
}
