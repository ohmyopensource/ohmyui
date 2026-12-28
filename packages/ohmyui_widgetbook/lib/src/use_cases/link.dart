// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file link.dart
// @description Use cases of OhmyuiLink.

import 'package:flutter/widgets.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';
import 'package:widgetbook/widgetbook.dart';

import '../showcase.dart';

/// Use cases of the link.
final WidgetbookComponent linkComponent = WidgetbookComponent(
  name: 'Link',
  useCases: <WidgetbookUseCase>[
    WidgetbookUseCase(name: 'Playground', builder: _buildPlayground),
    WidgetbookUseCase.child(
      name: 'Variants',
      child: Showcase(<String, Widget>{
        for (final OhmyuiLinkVariant variant in OhmyuiLinkVariant.values)
          variant.name: OhmyuiLink(
            label: 'Exam calendar',
            href: '/exams',
            variant: variant,
          ),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'Sizes',
      child: Showcase(<String, Widget>{
        for (final OhmyuiLinkSize size in OhmyuiLinkSize.values)
          size.name: OhmyuiLink(
            label: 'Exam calendar',
            href: '/exams',
            size: size,
          ),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'External',
      child: const Showcase(<String, Widget>{
        'with the icon': OhmyuiLink(
          label: 'OhMyOpenSource!',
          href: 'https://github.com/ohmyopensource',
          mode: .external,
        ),
        'without the icon': OhmyuiLink(
          label: 'OhMyOpenSource!',
          href: 'https://github.com/ohmyopensource',
          mode: .external,
          showExternalIcon: false,
        ),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'Inside a text',
      child: const OhmyuiText.rich(
        TextSpan(
          children: <InlineSpan>[
            TextSpan(text: 'The dates are in the '),
            WidgetSpan(
              alignment: PlaceholderAlignment.baseline,
              baseline: TextBaseline.alphabetic,
              child: OhmyuiLink(label: 'exam calendar', href: '/exams'),
            ),
            TextSpan(text: ', which changes at the start of every semester.'),
          ],
        ),
      ),
    ),
  ],
);

Widget _buildPlayground(BuildContext context) {
  return OhmyuiLink(
    label: context.knobs.string(label: 'label', initialValue: 'Exam calendar'),
    href: 'https://example.com/exams',
    mode: enumKnob(context, 'mode', OhmyuiLinkMode.values),
    variant: enumKnob(context, 'variant', OhmyuiLinkVariant.values),
    size: enumKnob(
      context,
      'size',
      OhmyuiLinkSize.values,
      initial: OhmyuiLinkSize.md,
    ),
    showExternalIcon: context.knobs.boolean(
      label: 'showExternalIcon',
      initialValue: true,
    ),
  );
}
