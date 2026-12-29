// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file copy_button.dart
// @description Use cases of OhmyuiCopyButton.

import 'package:flutter/widgets.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';
import 'package:widgetbook/widgetbook.dart';

import '../showcase.dart';

/// Use cases of the copy button.
final WidgetbookComponent copyButtonComponent = WidgetbookComponent(
  name: 'CopyButton',
  useCases: <WidgetbookUseCase>[
    WidgetbookUseCase(name: 'Playground', builder: _buildPlayground),
    WidgetbookUseCase.child(
      name: 'Variants',
      child: Showcase(<String, Widget>{
        for (final OhmyuiCopyButtonVariant variant
            in OhmyuiCopyButtonVariant.values)
          variant.name: Row(
            mainAxisSize: MainAxisSize.min,
            spacing: OhmyuiTokens.spacing2,
            children: <Widget>[
              for (final OhmyuiCopyButtonAppearance appearance
                  in OhmyuiCopyButtonAppearance.values)
                OhmyuiCopyButton(
                  value: _id,
                  showLabel: true,
                  appearance: appearance,
                  variant: variant,
                ),
            ],
          ),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'Sizes',
      child: Showcase(<String, Widget>{
        for (final OhmyuiCopyButtonSize size in OhmyuiCopyButtonSize.values)
          size.name: Row(
            mainAxisSize: MainAxisSize.min,
            spacing: OhmyuiTokens.spacing2,
            children: <Widget>[
              for (final bool showLabel in <bool>[false, true])
                OhmyuiCopyButton(
                  value: _id,
                  showLabel: showLabel,
                  appearance: OhmyuiCopyButtonAppearance.outline,
                  size: size,
                ),
            ],
          ),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'Next to a text',
      child: const Row(
        mainAxisSize: MainAxisSize.min,
        spacing: OhmyuiTokens.spacing1,
        children: <Widget>[
          OhmyuiText(_id, variant: .code),
          OhmyuiCopyButton(value: _id, label: 'Copy the student ID', size: .xs),
        ],
      ),
    ),
    WidgetbookUseCase.child(
      name: 'Disabled',
      child: const OhmyuiCopyButton(
        value: _id,
        showLabel: true,
        disabled: true,
      ),
    ),
  ],
);

const String _id = 'S-104729';

Widget _buildPlayground(BuildContext context) {
  return OhmyuiCopyButton(
    value: context.knobs.string(label: 'value', initialValue: _id),
    label: context.knobs.string(label: 'label'),
    copiedLabel: context.knobs.string(label: 'copiedLabel'),
    showLabel: context.knobs.boolean(label: 'showLabel', initialValue: true),
    appearance: enumKnob(
      context,
      'appearance',
      OhmyuiCopyButtonAppearance.values,
    ),
    variant: enumKnob(
      context,
      'variant',
      OhmyuiCopyButtonVariant.values,
      initial: OhmyuiCopyButtonVariant.neutral,
    ),
    size: enumKnob(
      context,
      'size',
      OhmyuiCopyButtonSize.values,
      initial: OhmyuiCopyButtonSize.sm,
    ),
    disabled: context.knobs.boolean(label: 'disabled'),
  );
}
