// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file text.dart
// @description Use cases of OhmyuiText.

import 'package:flutter/widgets.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';
import 'package:widgetbook/widgetbook.dart';

import '../showcase.dart';

const String _sentence =
    'A design system gives every product the same look and the same behavior, '
    'so that who uses one already knows how to use the others.';

/// Use cases of the text.
final WidgetbookComponent textComponent = WidgetbookComponent(
  name: 'Text',
  useCases: <WidgetbookUseCase>[
    WidgetbookUseCase(name: 'Playground', builder: _buildPlayground),
    WidgetbookUseCase.child(
      name: 'Variants',
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        spacing: OhmyuiTokens.spacing4,
        children: <Widget>[
          for (final OhmyuiTextVariant variant in OhmyuiTextVariant.values)
            OhmyuiText(
              'The quick brown fox: ${variant.name}',
              variant: variant,
            ),
        ],
      ),
    ),
    WidgetbookUseCase.child(
      name: 'Colors',
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        spacing: OhmyuiTokens.spacing2,
        children: <Widget>[
          for (final OhmyuiTextColor color in OhmyuiTextColor.values)
            OhmyuiText(color.name, variant: .h5, color: color),
        ],
      ),
    ),
    WidgetbookUseCase.child(
      name: 'Gradient',
      child: const Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: <Widget>[
          OhmyuiText('Design system', variant: .h1, gradient: true),
          OhmyuiText(
            'Design system',
            variant: .h1,
            color: .tertiary,
            gradient: true,
          ),
        ],
      ),
    ),
    WidgetbookUseCase.child(
      name: 'Truncated',
      child: const Showcase(width: 280, <String, Widget>{
        'truncate': OhmyuiText(_sentence, truncate: true),
        'maxLines: 3': OhmyuiText(_sentence, maxLines: 3),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'Rich',
      child: const OhmyuiText.rich(
        TextSpan(
          children: <InlineSpan>[
            TextSpan(text: 'Run '),
            WidgetSpan(
              alignment: PlaceholderAlignment.middle,
              child: OhmyuiText('flutter pub get', variant: .code),
            ),
            TextSpan(text: ' to install the '),
            TextSpan(
              text: 'packages',
              style: TextStyle(fontWeight: OhmyuiTokens.fontWeightBold),
            ),
            TextSpan(text: '.'),
          ],
        ),
      ),
    ),
  ],
);

Widget _buildPlayground(BuildContext context) {
  final OhmyuiTextColor? color = context.knobs.objectOrNull
      .dropdown<OhmyuiTextColor>(
        label: 'color',
        options: OhmyuiTextColor.values,
        labelBuilder: (OhmyuiTextColor? value) => value?.name ?? '',
      );
  final TextAlign? align = context.knobs.objectOrNull.dropdown<TextAlign>(
    label: 'align',
    options: TextAlign.values,
    labelBuilder: (TextAlign? value) => value?.name ?? '',
  );
  return OhmyuiText(
    context.knobs.string(label: 'text', initialValue: _sentence, maxLines: 3),
    variant: enumKnob(
      context,
      'variant',
      OhmyuiTextVariant.values,
      initial: OhmyuiTextVariant.body,
    ),
    color: color,
    align: align,
    italic: context.knobs.boolean(label: 'italic'),
    underline: context.knobs.boolean(label: 'underline'),
    truncate: context.knobs.boolean(label: 'truncate'),
    noWrap: context.knobs.boolean(label: 'noWrap'),
    gradient: context.knobs.boolean(label: 'gradient'),
  );
}
