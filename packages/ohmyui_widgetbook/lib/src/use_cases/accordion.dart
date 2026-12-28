// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file accordion.dart
// @description Use cases of OhmyuiAccordion.

import 'package:flutter/widgets.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';
import 'package:widgetbook/widgetbook.dart';

import '../showcase.dart';

const double _width = 320;

const List<OhmyuiAccordionItem> _items = <OhmyuiAccordionItem>[
  OhmyuiAccordionItem(
    title: 'How do I enroll in an exam?',
    body: 'Open the exams, choose a date and confirm.',
  ),
  OhmyuiAccordionItem(
    title: 'What are the fees?',
    badge: 'New',
    badgeVariant: OhmyuiBadgeVariant.primary,
    body: 'They are in the payments, with their due dates.',
  ),
  OhmyuiAccordionItem(
    title: 'Can I withdraw?',
    child: OhmyuiLink(label: 'Read the rules', href: '/rules'),
  ),
  OhmyuiAccordionItem(title: 'Coming soon', disabled: true),
];

/// Use cases of the accordion.
final WidgetbookComponent accordionComponent = WidgetbookComponent(
  name: 'Accordion',
  useCases: <WidgetbookUseCase>[
    WidgetbookUseCase(name: 'Playground', builder: _buildPlayground),
    WidgetbookUseCase.child(
      name: 'Variants',
      child: Showcase(width: _width, <String, Widget>{
        for (final OhmyuiAccordionVariant variant
            in OhmyuiAccordionVariant.values)
          variant.name: OhmyuiAccordion(
            items: _items.sublist(0, 2),
            initialOpenIndexes: const <int>[0],
            variant: variant,
          ),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'Sizes',
      child: Showcase(width: _width, <String, Widget>{
        for (final OhmyuiAccordionSize size in OhmyuiAccordionSize.values)
          size.name: OhmyuiAccordion(
            items: _items.sublist(0, 2),
            initialOpenIndexes: const <int>[0],
            size: size,
          ),
      }),
    ),
  ],
);

Widget _buildPlayground(BuildContext context) {
  return SizedBox(
    width: _width,
    child: OhmyuiAccordion(
      items: _items,
      variant: enumKnob(context, 'variant', OhmyuiAccordionVariant.values),
      size: enumKnob(
        context,
        'size',
        OhmyuiAccordionSize.values,
        initial: OhmyuiAccordionSize.md,
      ),
      radius: enumKnob(
        context,
        'radius',
        OhmyuiAccordionRadius.values,
        initial: OhmyuiAccordionRadius.md,
      ),
      multiple: context.knobs.boolean(label: 'multiple'),
    ),
  );
}
