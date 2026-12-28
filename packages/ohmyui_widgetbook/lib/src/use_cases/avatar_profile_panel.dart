// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file avatar_profile_panel.dart
// @description Use cases of OhmyuiAvatarProfilePanel.

import 'package:flutter/widgets.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';
import 'package:widgetbook/widgetbook.dart';

import '../showcase.dart';

/// Use cases of the avatar with its panel.
final WidgetbookComponent avatarProfilePanelComponent = WidgetbookComponent(
  name: 'AvatarProfilePanel',
  useCases: <WidgetbookUseCase>[
    WidgetbookUseCase(name: 'Playground', builder: _buildPlayground),
    WidgetbookUseCase.child(
      name: 'Sides',
      child: _Corners(<Widget>[
        for (final OhmyuiProfilePanelSide side in OhmyuiProfilePanelSide.values)
          _Example(side: side),
      ]),
    ),
    WidgetbookUseCase.child(
      name: 'Animations',
      child: Showcase(<String, Widget>{
        for (final OhmyuiProfilePanelAnimation animation
            in OhmyuiProfilePanelAnimation.values)
          animation.name: _Example(animation: animation),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'One account',
      child: const _Example(hasOthers: false),
    ),
  ],
);

Widget _buildPlayground(BuildContext context) {
  return Padding(
    padding: const EdgeInsets.all(OhmyuiTokens.spacing12),
    child: _Example(
      hasOthers: context.knobs.boolean(
        label: 'other accounts',
        initialValue: true,
      ),
      isCurrentPressable: context.knobs.boolean(
        label: 'onCurrentAccountPressed',
        initialValue: true,
      ),
      canAdd: context.knobs.boolean(label: 'onAddAccountPressed'),
      side: enumKnob(context, 'side', OhmyuiProfilePanelSide.values),
      align: enumKnob(context, 'align', OhmyuiProfilePanelAlign.values),
      flip: context.knobs.boolean(label: 'flip', initialValue: true),
      animation: enumKnob(
        context,
        'animation',
        OhmyuiProfilePanelAnimation.values,
      ),
      panelWidth: context.knobs.double.slider(
        label: 'panelWidth',
        initialValue: 300,
        min: 220,
        max: 420,
      ),
    ),
  );
}

/// Examples in the corners of the page, where some sides do not fit.
class _Corners extends StatelessWidget {
  const _Corners(this.children);

  final List<Widget> children;

  @override
  Widget build(BuildContext context) {
    return SizedBox(
      height: MediaQuery.sizeOf(context).height - 2 * OhmyuiTokens.spacing12,
      child: Column(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: <Widget>[
          for (int index = 0; index < children.length; index += 2)
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: children.sublist(index, index + 2),
            ),
        ],
      ),
    );
  }
}

/// Panel that changes the current account.
class _Example extends StatefulWidget {
  const _Example({
    this.hasOthers = true,
    this.isCurrentPressable = true,
    this.canAdd = false,
    this.side = OhmyuiProfilePanelSide.bottom,
    this.align = OhmyuiProfilePanelAlign.start,
    this.flip = true,
    this.animation = OhmyuiProfilePanelAnimation.ios,
    this.panelWidth = 300,
  });

  final bool hasOthers;
  final bool isCurrentPressable;
  final bool canAdd;
  final OhmyuiProfilePanelSide side;
  final OhmyuiProfilePanelAlign align;
  final bool flip;
  final OhmyuiProfilePanelAnimation animation;
  final double panelWidth;

  @override
  State<_Example> createState() => _ExampleState();
}

class _ExampleState extends State<_Example> {
  String _current = 'ada';

  OhmyuiProfileAccount _account({
    required String id,
    required String name,
    String caption = '',
    String badge = '',
    OhmyuiAvatarVariant variant = OhmyuiAvatarVariant.primary,
    OhmyuiAvatarDotStatus presence = OhmyuiAvatarDotStatus.none,
  }) => OhmyuiProfileAccount(
    id: id,
    name: name,
    email: '$id@example.com',
    caption: caption,
    badge: badge,
    variant: variant,
    presence: presence,
    current: id == _current,
  );

  @override
  Widget build(BuildContext context) {
    void doNothing() {}

    return OhmyuiAvatarProfilePanel(
      accounts: <OhmyuiProfileAccount>[
        _account(
          id: 'ada',
          name: 'Ada Lovelace',
          caption: 'Analytical Engine',
          badge: 'Pro',
          presence: .online,
        ),
        if (widget.hasOthers) ...<OhmyuiProfileAccount>[
          _account(id: 'grace', name: 'Grace Hopper', variant: .secondary),
          _account(id: 'alan', name: 'Alan Turing', variant: .success),
        ],
      ],
      actions: <OhmyuiProfileAction>[
        OhmyuiProfileAction(
          label: 'Billing',
          icon: const Icon(OhmyuiIcons.creditCard),
          onPressed: doNothing,
        ),
      ],
      side: widget.side,
      align: widget.align,
      flip: widget.flip,
      animation: widget.animation,
      panelWidth: widget.panelWidth,
      onAccountSelected: (OhmyuiProfileAccount account) =>
          setState(() => _current = account.id),
      onCurrentAccountPressed: widget.isCurrentPressable ? doNothing : null,
      onAddAccountPressed: widget.canAdd ? doNothing : null,
      onSettingsPressed: doNothing,
      onLogoutPressed: doNothing,
    );
  }
}
