// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file kbd.dart
// @description Use cases of OhmyuiKbd.

import 'package:flutter/widgets.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';
import 'package:widgetbook/widgetbook.dart';

import '../showcase.dart';

/// Use cases of the keys of the keyboard.
final WidgetbookComponent kbdComponent = WidgetbookComponent(
  name: 'Kbd',
  useCases: <WidgetbookUseCase>[
    WidgetbookUseCase(name: 'Playground', builder: _buildPlayground),
    WidgetbookUseCase.child(
      name: 'Variants',
      child: Showcase(<String, Widget>{
        for (final OhmyuiKbdVariant variant in OhmyuiKbdVariant.values)
          variant.name: OhmyuiKbd(_keys, variant: variant),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'Sizes',
      child: Showcase(<String, Widget>{
        for (final OhmyuiKbdSize size in OhmyuiKbdSize.values)
          size.name: OhmyuiKbd(_keys, size: size),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'Keys',
      child: const Showcase(<String, Widget>{
        'one': OhmyuiKbd(<String>['Esc']),
        'symbols': OhmyuiKbd(
          <String>['⌘', '⇧', 'P'],
          separator: '',
          semanticLabel: 'Command Shift P',
        ),
        'other separator': OhmyuiKbd(<String>['G', 'H'], separator: 'then'),
      }),
    ),
  ],
);

const List<String> _keys = <String>['Ctrl', 'K'];

Widget _buildPlayground(BuildContext context) {
  return OhmyuiKbd(
    context.knobs
        .string(label: 'keys, with spaces', initialValue: 'Ctrl Shift K')
        .split(' '),
    separator: context.knobs.string(label: 'separator', initialValue: '+'),
    variant: enumKnob(
      context,
      'variant',
      OhmyuiKbdVariant.values,
      initial: OhmyuiKbdVariant.neutral,
    ),
    size: enumKnob(
      context,
      'size',
      OhmyuiKbdSize.values,
      initial: OhmyuiKbdSize.md,
    ),
  );
}
