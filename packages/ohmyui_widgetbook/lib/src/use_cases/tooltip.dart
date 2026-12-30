// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file tooltip.dart
// @description Use cases of OhmyuiTooltip.

import 'package:flutter/widgets.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';
import 'package:widgetbook/widgetbook.dart';

import '../showcase.dart';

/// Use cases of the tooltip.
final WidgetbookComponent tooltipComponent = WidgetbookComponent(
  name: 'Tooltip',
  useCases: <WidgetbookUseCase>[
    WidgetbookUseCase(name: 'Playground', builder: _buildPlayground),
    WidgetbookUseCase.child(
      name: 'Variants',
      child: Showcase(width: 160, <String, Widget>{
        for (final OhmyuiTooltipVariant variant in OhmyuiTooltipVariant.values)
          variant.name: OhmyuiTooltip(
            text: 'Everyone with the link sees it',
            variant: variant,
            child: _button('Copy the link'),
          ),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'Sides',
      child: Showcase(width: 160, <String, Widget>{
        for (final OhmyuiTooltipSide side in OhmyuiTooltipSide.values)
          side.name: OhmyuiTooltip(
            text: 'Opens on this side',
            side: side,
            child: _button(side.name),
          ),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'Long text',
      child: SizedBox(
        width: 160,
        child: OhmyuiTooltip(
          text:
              'The plan is saved on this device and on the server as soon as '
              'you are online again.',
          child: _button('Save'),
        ),
      ),
    ),
  ],
);

Widget _button(String label) =>
    OhmyuiButton(label: label, variant: .outline, onPressed: () {});

Widget _buildPlayground(BuildContext context) {
  return Padding(
    padding: const EdgeInsets.all(OhmyuiTokens.spacing16),
    child: SizedBox(
      width: 160,
      child: OhmyuiTooltip(
        text: context.knobs.string(
          label: 'text',
          initialValue: 'Everyone with the link sees it',
        ),
        side: enumKnob(context, 'side', OhmyuiTooltipSide.values),
        variant: enumKnob(
          context,
          'variant',
          OhmyuiTooltipVariant.values,
          initial: OhmyuiTooltipVariant.neutral,
        ),
        disabled: context.knobs.boolean(label: 'disabled'),
        child: _button('Copy the link'),
      ),
    ),
  );
}
