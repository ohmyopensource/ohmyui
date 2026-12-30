// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file dropdown_menu.dart
// @description Use cases of OhmyuiDropdownMenu.

import 'package:flutter/widgets.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';
import 'package:widgetbook/widgetbook.dart';

import '../showcase.dart';

/// Use cases of the menu.
final WidgetbookComponent dropdownMenuComponent = WidgetbookComponent(
  name: 'DropdownMenu',
  useCases: <WidgetbookUseCase>[
    WidgetbookUseCase(name: 'Playground', builder: _buildPlayground),
    WidgetbookUseCase.child(
      name: 'Variants',
      child: Showcase(width: 140, <String, Widget>{
        for (final OhmyuiDropdownMenuVariant variant
            in OhmyuiDropdownMenuVariant.values)
          variant.name: _Example(variant: variant),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'Sizes',
      child: Showcase(width: 140, <String, Widget>{
        for (final OhmyuiDropdownMenuSize size in OhmyuiDropdownMenuSize.values)
          size.name: _Example(size: size),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'Sides',
      child: Showcase(width: 140, <String, Widget>{
        for (final OhmyuiDropdownMenuSide side in OhmyuiDropdownMenuSide.values)
          side.name: _Example(side: side),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'Icon button',
      child: SizedBox(
        width: 48,
        child: OhmyuiDropdownMenu(
          semanticLabel: 'Actions of the exam',
          trigger: (BuildContext context, VoidCallback toggle) => OhmyuiButton(
            label: 'Actions',
            icon: const Icon(OhmyuiIcons.ellipsisVertical),
            iconOnly: true,
            variant: .ghost,
            onPressed: toggle,
          ),
          items: <OhmyuiMenuEntry>[
            _action('Enroll', OhmyuiIcons.plus),
            _action('Add to the calendar', OhmyuiIcons.calendarPlus),
            const OhmyuiMenuItem(
              label: 'Open the course',
              icon: Icon(OhmyuiIcons.bookOpen),
              href: '/courses/algorithms',
            ),
          ],
        ),
      ),
    ),
  ],
);

Widget _buildPlayground(BuildContext context) {
  return SizedBox(
    width: 140,
    child: _Example(
      variant: enumKnob(context, 'variant', OhmyuiDropdownMenuVariant.values),
      size: enumKnob(
        context,
        'size',
        OhmyuiDropdownMenuSize.values,
        initial: OhmyuiDropdownMenuSize.md,
      ),
      side: enumKnob(
        context,
        'side',
        OhmyuiDropdownMenuSide.values,
        initial: OhmyuiDropdownMenuSide.bottom,
      ),
      align: enumKnob(context, 'align', OhmyuiDropdownMenuAlign.values),
    ),
  );
}

/// Action that tells its name in a toast.
OhmyuiMenuItem _action(
  String label,
  IconData icon, {
  String shortcut = '',
  bool danger = false,
}) => OhmyuiMenuItem(
  label: label,
  icon: Icon(icon),
  shortcut: shortcut,
  danger: danger,
  onPressed: () => ohmyuiToast.show(label),
);

/// Menu that keeps its checks and its choice, as an application does.
class _Example extends StatefulWidget {
  const _Example({
    this.variant = OhmyuiDropdownMenuVariant.primary,
    this.size = OhmyuiDropdownMenuSize.md,
    this.side = OhmyuiDropdownMenuSide.bottom,
    this.align = OhmyuiDropdownMenuAlign.start,
  });

  final OhmyuiDropdownMenuVariant variant;
  final OhmyuiDropdownMenuSize size;
  final OhmyuiDropdownMenuSide side;
  final OhmyuiDropdownMenuAlign align;

  @override
  State<_Example> createState() => _ExampleState();
}

class _ExampleState extends State<_Example> {
  bool _showsCredits = true;
  String _order = 'By date';

  @override
  Widget build(BuildContext context) {
    return OhmyuiDropdownMenu(
      variant: widget.variant,
      size: widget.size,
      side: widget.side,
      align: widget.align,
      trigger: (BuildContext context, VoidCallback toggle) =>
          OhmyuiButton(label: 'Exams', variant: .outline, onPressed: toggle),
      items: <OhmyuiMenuEntry>[
        _action('Edit', OhmyuiIcons.pencil, shortcut: 'Ctrl+E'),
        OhmyuiMenuItem(
          label: 'Share',
          icon: const Icon(OhmyuiIcons.share2),
          children: <OhmyuiMenuEntry>[
            _action('Email', OhmyuiIcons.mail),
            _action('Copy the link', OhmyuiIcons.link),
          ],
        ),
        const OhmyuiMenuItem(
          label: 'Archive',
          icon: Icon(OhmyuiIcons.archive),
          disabled: true,
        ),
        const OhmyuiMenuSeparator(),
        const OhmyuiMenuLabel('List'),
        OhmyuiMenuCheckbox(
          label: 'Show the credits',
          checked: _showsCredits,
          onChanged: (bool value) => setState(() => _showsCredits = value),
        ),
        const OhmyuiMenuLabel('Order'),
        for (final String order in <String>['By date', 'By name'])
          OhmyuiMenuRadio(
            label: order,
            selected: order == _order,
            onSelected: () => setState(() => _order = order),
          ),
        const OhmyuiMenuSeparator(),
        _action('Delete', OhmyuiIcons.trash, danger: true),
      ],
    );
  }
}
