// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file email.dart
// @description Use cases of OhmyuiEmail.

import 'package:flutter/widgets.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';
import 'package:widgetbook/widgetbook.dart';

import '../showcase.dart';

const String _address = 'info@example.com';

/// Use cases of the email link.
final WidgetbookComponent emailComponent = WidgetbookComponent(
  name: 'Email',
  useCases: <WidgetbookUseCase>[
    WidgetbookUseCase(name: 'Playground', builder: _buildPlayground),
    WidgetbookUseCase.child(
      name: 'Variants',
      child: Showcase(<String, Widget>{
        for (final OhmyuiLinkVariant variant in OhmyuiLinkVariant.values)
          variant.name: OhmyuiEmail(email: _address, variant: variant),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'Sizes',
      child: Showcase(<String, Widget>{
        for (final OhmyuiLinkSize size in OhmyuiLinkSize.values)
          size.name: OhmyuiEmail(email: _address, size: size),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'Texts',
      child: const Showcase(<String, Widget>{
        'label': OhmyuiEmail(email: _address, label: 'Write to the office'),
        'subject and body': OhmyuiEmail(
          email: _address,
          label: 'Ask for the dates',
          subject: 'Exam dates',
          body: 'Good morning,\nwhen is the next exam?',
        ),
        'without the icon': OhmyuiEmail(email: _address, showIcon: false),
      }),
    ),
  ],
);

Widget _buildPlayground(BuildContext context) {
  return OhmyuiEmail(
    email: context.knobs.string(label: 'email', initialValue: _address),
    label: context.knobs.string(label: 'label'),
    variant: enumKnob(context, 'variant', OhmyuiLinkVariant.values),
    size: enumKnob(
      context,
      'size',
      OhmyuiLinkSize.values,
      initial: OhmyuiLinkSize.md,
    ),
    showIcon: context.knobs.boolean(label: 'showIcon', initialValue: true),
    underline: context.knobs.boolean(label: 'underline', initialValue: true),
  );
}
