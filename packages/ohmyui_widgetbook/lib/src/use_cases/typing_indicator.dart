// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file typing_indicator.dart
// @description Use cases of OhmyuiTypingIndicator.

import 'package:flutter/widgets.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';
import 'package:widgetbook/widgetbook.dart';

import '../showcase.dart';

/// Use cases of the typing indicator.
final WidgetbookComponent typingIndicatorComponent = WidgetbookComponent(
  name: 'TypingIndicator',
  useCases: <WidgetbookUseCase>[
    WidgetbookUseCase(name: 'Playground', builder: _buildPlayground),
    WidgetbookUseCase.child(
      name: 'Names',
      child: const Showcase(width: 280, <String, Widget>{
        'nobody known': OhmyuiTypingIndicator(),
        'one': OhmyuiTypingIndicator(names: <String>['Luca']),
        'two': OhmyuiTypingIndicator(names: <String>['Luca', 'Anna']),
        'more': OhmyuiTypingIndicator(names: <String>['Luca', 'Anna', 'Leo']),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'Appearances',
      child: Showcase(width: 280, <String, Widget>{
        for (final OhmyuiTypingIndicatorAppearance appearance
            in OhmyuiTypingIndicatorAppearance.values)
          appearance.name: OhmyuiTypingIndicator(
            names: _names,
            appearance: appearance,
          ),
        'without the text': const OhmyuiTypingIndicator(
          names: _names,
          showText: false,
        ),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'Variants',
      child: Showcase(width: 200, <String, Widget>{
        for (final OhmyuiTypingIndicatorVariant variant
            in OhmyuiTypingIndicatorVariant.values)
          variant.name: OhmyuiTypingIndicator(names: _names, variant: variant),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'Sizes',
      child: Showcase(width: 240, <String, Widget>{
        for (final OhmyuiTypingIndicatorSize size
            in OhmyuiTypingIndicatorSize.values)
          size.name: OhmyuiTypingIndicator(names: _names, size: size),
      }),
    ),
  ],
);

const List<String> _names = <String>['Luca'];

Widget _buildPlayground(BuildContext context) {
  return SizedBox(
    width: 360,
    child: OhmyuiTypingIndicator(
      active: context.knobs.boolean(label: 'active', initialValue: true),
      names: <String>[
        ...context.knobs
            .string(label: 'names', initialValue: 'Luca, Anna')
            .split(','),
      ],
      showText: context.knobs.boolean(label: 'showText', initialValue: true),
      appearance: enumKnob(
        context,
        'appearance',
        OhmyuiTypingIndicatorAppearance.values,
      ),
      variant: enumKnob(
        context,
        'variant',
        OhmyuiTypingIndicatorVariant.values,
      ),
      size: enumKnob(
        context,
        'size',
        OhmyuiTypingIndicatorSize.values,
        initial: OhmyuiTypingIndicatorSize.md,
      ),
    ),
  );
}
