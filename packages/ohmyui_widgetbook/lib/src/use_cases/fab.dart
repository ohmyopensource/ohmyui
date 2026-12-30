// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file fab.dart
// @description Use cases of OhmyuiFab.

import 'package:flutter/widgets.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';
import 'package:widgetbook/widgetbook.dart';

import '../showcase.dart';

/// Use cases of the floating action button.
final WidgetbookComponent fabComponent = WidgetbookComponent(
  name: 'Fab',
  useCases: <WidgetbookUseCase>[
    WidgetbookUseCase(name: 'Playground', builder: _buildPlayground),
    WidgetbookUseCase.child(
      name: 'Variants',
      child: Showcase(<String, Widget>{
        for (final OhmyuiFabVariant variant in OhmyuiFabVariant.values)
          variant.name: OhmyuiFab(
            label: 'New exam',
            variant: variant,
            onPressed: () {},
          ),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'Sizes',
      child: Showcase(<String, Widget>{
        for (final OhmyuiFabSize size in OhmyuiFabSize.values)
          for (final bool extended in <bool>[false, true])
            extended ? '${size.name}, extended' : size.name: OhmyuiFab(
              label: 'Upload',
              icon: const Icon(OhmyuiIcons.upload),
              size: size,
              extended: extended,
              onPressed: () {},
            ),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'Corners of the page',
      child: const _Page(<Widget>[
        OhmyuiFab(
          label: 'Top start',
          placement: .topStart,
          variant: .secondary,
          onPressed: _doNothing,
        ),
        OhmyuiFab(
          label: 'Top end',
          placement: .topEnd,
          variant: .tertiary,
          onPressed: _doNothing,
        ),
        OhmyuiFab(
          label: 'Bottom start',
          placement: .bottomStart,
          variant: .neutral,
          onPressed: _doNothing,
        ),
        OhmyuiFab(
          label: 'New exam',
          placement: .bottomEnd,
          extended: true,
          onPressed: _doNothing,
        ),
      ]),
    ),
  ],
);

void _doNothing() {}

Widget _buildPlayground(BuildContext context) {
  return OhmyuiFab(
    label: context.knobs.string(label: 'label', initialValue: 'New message'),
    icon: const Icon(OhmyuiIcons.pencil),
    extended: context.knobs.boolean(label: 'extended'),
    variant: enumKnob(context, 'variant', OhmyuiFabVariant.values),
    size: enumKnob(
      context,
      'size',
      OhmyuiFabSize.values,
      initial: OhmyuiFabSize.md,
    ),
    disabled: context.knobs.boolean(label: 'disabled'),
    onPressed: () => ohmyuiToast.show('Pressed'),
  );
}

/// Page of an application, with buttons above its content.
class _Page extends StatelessWidget {
  const _Page(this.buttons);

  final List<Widget> buttons;

  @override
  Widget build(BuildContext context) {
    return SizedBox(
      width: 400,
      height: 400,
      child: ColoredBox(
        color: OhmyuiTheme.of(context).colors.surfaceDefault,
        child: Stack(
          children: <Widget>[
            const Center(child: OhmyuiText('Exams')),
            ...buttons,
          ],
        ),
      ),
    );
  }
}
