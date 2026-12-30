// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file spinner.dart
// @description Use cases of OhmyuiSpinner.

import 'package:flutter/widgets.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';
import 'package:widgetbook/widgetbook.dart';

import '../showcase.dart';

/// Use cases of the spinner.
final WidgetbookComponent spinnerComponent = WidgetbookComponent(
  name: 'Spinner',
  useCases: <WidgetbookUseCase>[
    WidgetbookUseCase(name: 'Playground', builder: _buildPlayground),
    WidgetbookUseCase.child(
      name: 'Variants',
      child: Showcase(<String, Widget>{
        for (final OhmyuiSpinnerVariant variant in OhmyuiSpinnerVariant.values)
          variant.name: OhmyuiSpinner(variant: variant),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'Sizes',
      child: Showcase(<String, Widget>{
        for (final OhmyuiSpinnerSize size in OhmyuiSpinnerSize.values)
          size.name: OhmyuiSpinner(size: size, label: 'Loading…'),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'Label',
      child: Showcase(<String, Widget>{
        for (final OhmyuiSpinnerLabelPosition position
            in OhmyuiSpinnerLabelPosition.values)
          position.name: OhmyuiSpinner(
            label: 'Loading your exams…',
            labelPosition: position,
          ),
      }),
    ),
  ],
);

Widget _buildPlayground(BuildContext context) {
  return OhmyuiSpinner(
    label: context.knobs.string(label: 'label'),
    labelPosition: enumKnob(
      context,
      'labelPosition',
      OhmyuiSpinnerLabelPosition.values,
    ),
    variant: enumKnob(context, 'variant', OhmyuiSpinnerVariant.values),
    size: enumKnob(
      context,
      'size',
      OhmyuiSpinnerSize.values,
      initial: OhmyuiSpinnerSize.lg,
    ),
  );
}
