// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file speed_dial.dart
// @description Use cases of OhmyuiSpeedDial.

import 'package:flutter/widgets.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';
import 'package:widgetbook/widgetbook.dart';

import '../showcase.dart';

/// Use cases of the speed dial.
final WidgetbookComponent speedDialComponent = WidgetbookComponent(
  name: 'SpeedDial',
  useCases: <WidgetbookUseCase>[
    WidgetbookUseCase(name: 'Playground', builder: _buildPlayground),
    WidgetbookUseCase.child(
      name: 'Variants',
      child: Showcase(width: 160, <String, Widget>{
        for (final OhmyuiFabVariant variant in OhmyuiFabVariant.values)
          variant.name: _Example(variant: variant, direction: .down),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'Sizes',
      child: Showcase(width: 160, <String, Widget>{
        for (final OhmyuiFabSize size in OhmyuiFabSize.values)
          size.name: _Example(size: size, direction: .down),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'Directions',
      child: Padding(
        padding: const EdgeInsets.symmetric(vertical: 240),
        child: Showcase(width: 440, <String, Widget>{
          for (final OhmyuiSpeedDialDirection direction
              in OhmyuiSpeedDialDirection.values)
            direction.name: _Example(direction: direction),
        }),
      ),
    ),
    WidgetbookUseCase.child(
      name: 'Corner of the page',
      child: Builder(
        builder: (BuildContext context) => SizedBox(
          width: 400,
          height: 480,
          child: ColoredBox(
            color: OhmyuiTheme.of(context).colors.surfaceDefault,
            child: const Stack(
              children: <Widget>[
                Center(child: OhmyuiText('Exams')),
                _Example(placement: .bottomEnd),
              ],
            ),
          ),
        ),
      ),
    ),
  ],
);

Widget _buildPlayground(BuildContext context) {
  return SizedBox(
    width: 480,
    height: 560,
    child: Center(
      child: _Example(
        direction: enumKnob(
          context,
          'direction',
          OhmyuiSpeedDialDirection.values,
        ),
        variant: enumKnob(context, 'variant', OhmyuiFabVariant.values),
        size: enumKnob(
          context,
          'size',
          OhmyuiFabSize.values,
          initial: OhmyuiFabSize.md,
        ),
        labelSide: enumKnob(
          context,
          'labelSide',
          OhmyuiSpeedDialLabelSide.values,
        ),
        showLabels: context.knobs.boolean(
          label: 'showLabels',
          initialValue: true,
        ),
        disabled: context.knobs.boolean(label: 'disabled'),
      ),
    ),
  );
}

/// Speed dial whose actions tell their name in a toast.
class _Example extends StatelessWidget {
  const _Example({
    this.direction = OhmyuiSpeedDialDirection.up,
    this.variant = OhmyuiFabVariant.primary,
    this.size = OhmyuiFabSize.md,
    this.placement = OhmyuiFabPlacement.inline,
    this.labelSide = OhmyuiSpeedDialLabelSide.auto,
    this.showLabels = true,
    this.disabled = false,
  });

  final OhmyuiSpeedDialDirection direction;
  final OhmyuiFabVariant variant;
  final OhmyuiFabSize size;
  final OhmyuiFabPlacement placement;
  final OhmyuiSpeedDialLabelSide labelSide;
  final bool showLabels;
  final bool disabled;

  @override
  Widget build(BuildContext context) {
    OhmyuiSpeedDialAction action(
      String label,
      IconData icon, {
      bool disabled = false,
    }) => OhmyuiSpeedDialAction(
      label: label,
      icon: Icon(icon),
      disabled: disabled,
      onPressed: () => ohmyuiToast.show(label),
    );
    return OhmyuiSpeedDial(
      semanticLabel: 'Create',
      direction: direction,
      variant: variant,
      size: size,
      placement: placement,
      labelSide: labelSide,
      showLabels: showLabels,
      disabled: disabled,
      actions: <OhmyuiSpeedDialAction>[
        action('Message', OhmyuiIcons.messageSquarePlus),
        action('Event', OhmyuiIcons.calendarPlus),
        action('File', OhmyuiIcons.filePlus),
        action('Photo', OhmyuiIcons.imagePlus, disabled: true),
      ],
    );
  }
}
