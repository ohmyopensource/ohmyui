// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file context_menu.dart
// @description Use cases of OhmyuiContextMenu.

import 'package:flutter/widgets.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';
import 'package:widgetbook/widgetbook.dart';

import '../showcase.dart';

/// Use cases of the context menu.
final WidgetbookComponent contextMenuComponent = WidgetbookComponent(
  name: 'ContextMenu',
  useCases: <WidgetbookUseCase>[
    WidgetbookUseCase(name: 'Playground', builder: _buildPlayground),
    WidgetbookUseCase.child(
      name: 'Rows of a list',
      child: SizedBox(
        width: 360,
        child: Column(
          mainAxisSize: MainAxisSize.min,
          spacing: OhmyuiTokens.spacing2,
          children: <Widget>[
            for (final String file in <String>[
              'report.pdf',
              'budget.xlsx',
              'photo.png',
            ])
              _FileRow(file),
          ],
        ),
      ),
    ),
  ],
);

Widget _buildPlayground(BuildContext context) {
  return OhmyuiContextMenu(
    semanticLabel: 'Actions of the page',
    items: _actionsOf('page'),
    variant: enumKnob(context, 'variant', OhmyuiDropdownMenuVariant.values),
    size: enumKnob(
      context,
      'size',
      OhmyuiDropdownMenuSize.values,
      initial: OhmyuiDropdownMenuSize.md,
    ),
    disabled: context.knobs.boolean(label: 'disabled'),
    child: SizedBox(
      width: 400,
      height: 240,
      child: ColoredBox(
        color: OhmyuiTheme.of(context).colors.surfaceDefault,
        child: const Center(
          child: OhmyuiText('Right click here, or keep a finger on it.'),
        ),
      ),
    ),
  );
}

/// Actions that tell their name in a toast.
List<OhmyuiMenuEntry> _actionsOf(String name) {
  OhmyuiMenuItem action(
    String label, {
    IconData? icon,
    String shortcut = '',
    bool danger = false,
  }) => OhmyuiMenuItem(
    label: label,
    icon: icon == null ? null : Icon(icon),
    shortcut: shortcut,
    danger: danger,
    onPressed: () => ohmyuiToast.show('$label: $name'),
  );
  return <OhmyuiMenuEntry>[
    action('Open', icon: OhmyuiIcons.folderOpen, shortcut: 'Enter'),
    action('Rename', icon: OhmyuiIcons.pencil, shortcut: 'F2'),
    action('Duplicate', icon: OhmyuiIcons.copy),
    OhmyuiMenuItem(
      label: 'Share',
      icon: const Icon(OhmyuiIcons.share2),
      children: <OhmyuiMenuEntry>[action('Email'), action('Copy link')],
    ),
    const OhmyuiMenuSeparator(),
    action('Delete', icon: OhmyuiIcons.trash, danger: true),
  ];
}

/// File with a context menu, and a button that opens the same menu.
class _FileRow extends StatelessWidget {
  const _FileRow(this.name);

  final String name;

  @override
  Widget build(BuildContext context) {
    return OhmyuiContextMenu(
      semanticLabel: 'Actions of $name',
      items: _actionsOf(name),
      child: DecoratedBox(
        decoration: BoxDecoration(
          color: OhmyuiTheme.of(context).colors.surfaceDefault,
          borderRadius: BorderRadius.circular(OhmyuiTokens.radiusMd),
        ),
        child: Padding(
          padding: const EdgeInsets.all(OhmyuiTokens.spacing2),
          child: Row(
            spacing: OhmyuiTokens.spacing2,
            children: <Widget>[
              const Icon(OhmyuiIcons.file),
              Expanded(child: OhmyuiText(name)),
              OhmyuiDropdownMenu(
                semanticLabel: 'Actions of $name',
                align: .end,
                items: _actionsOf(name),
                trigger: (BuildContext context, VoidCallback toggle) =>
                    OhmyuiButton(
                      semanticLabel: 'Actions of $name',
                      icon: const Icon(OhmyuiIcons.ellipsisVertical),
                      iconOnly: true,
                      variant: .ghost,
                      size: .sm,
                      onPressed: toggle,
                    ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
