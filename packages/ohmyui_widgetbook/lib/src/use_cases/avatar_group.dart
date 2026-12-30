// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file avatar_group.dart
// @description Use cases of OhmyuiAvatarGroup.

import 'package:flutter/widgets.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';
import 'package:widgetbook/widgetbook.dart';

import '../showcase.dart';

/// Use cases of the group of avatars.
final WidgetbookComponent avatarGroupComponent = WidgetbookComponent(
  name: 'AvatarGroup',
  useCases: <WidgetbookUseCase>[
    WidgetbookUseCase(name: 'Playground', builder: _buildPlayground),
    WidgetbookUseCase.child(
      name: 'Sizes',
      child: Showcase(<String, Widget>{
        for (final OhmyuiAvatarSize size in OhmyuiAvatarSize.values)
          size.name: OhmyuiAvatarGroup(avatars: _team, size: size),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'Shapes',
      child: Showcase(<String, Widget>{
        for (final OhmyuiAvatarShape shape in OhmyuiAvatarShape.values)
          shape.name: OhmyuiAvatarGroup(
            avatars: _team,
            size: .lg,
            shape: shape,
          ),
      }),
    ),
  ],
);

const List<OhmyuiAvatarGroupItem> _team = <OhmyuiAvatarGroupItem>[
  OhmyuiAvatarGroupItem(name: 'Ada Lovelace'),
  OhmyuiAvatarGroupItem(name: 'Alan Turing', variant: .secondary),
  OhmyuiAvatarGroupItem(name: 'Grace Hopper', variant: .tertiary),
  OhmyuiAvatarGroupItem(name: 'Edsger Dijkstra', variant: .success),
  OhmyuiAvatarGroupItem(name: 'Barbara Liskov', variant: .warning),
  OhmyuiAvatarGroupItem(name: 'Donald Knuth', variant: .info),
];

Widget _buildPlayground(BuildContext context) {
  return OhmyuiAvatarGroup(
    avatars: _team,
    semanticLabel: 'Members of the team',
    max: context.knobs.int.slider(
      label: 'max',
      initialValue: 4,
      min: 0,
      max: _team.length,
    ),
    size: enumKnob(
      context,
      'size',
      OhmyuiAvatarSize.values,
      initial: OhmyuiAvatarSize.lg,
    ),
    shape: enumKnob(context, 'shape', OhmyuiAvatarShape.values),
  );
}
