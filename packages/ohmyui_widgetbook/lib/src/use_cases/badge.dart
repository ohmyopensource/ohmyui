// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file badge.dart
// @description Use cases of OhmyuiBadge.

import 'package:flutter/widgets.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';
import 'package:widgetbook/widgetbook.dart';

import '../showcase.dart';

/// Use cases of the badge.
final WidgetbookComponent badgeComponent = WidgetbookComponent(
  name: 'Badge',
  useCases: <WidgetbookUseCase>[
    WidgetbookUseCase(name: 'Playground', builder: _buildPlayground),
    WidgetbookUseCase.child(
      name: 'Variants',
      child: Showcase(<String, Widget>{
        for (final OhmyuiBadgeVariant variant in OhmyuiBadgeVariant.values)
          variant.name: OhmyuiBadge(label: 'New', variant: variant),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'Sizes',
      child: Showcase(<String, Widget>{
        for (final OhmyuiBadgeSize size in OhmyuiBadgeSize.values)
          size.name: OhmyuiBadge(label: 'New', size: size),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'Shapes',
      child: Showcase(<String, Widget>{
        for (final OhmyuiBadgeShape shape in OhmyuiBadgeShape.values)
          shape.name: OhmyuiBadge(label: 'New', shape: shape),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'Icons',
      child: const Showcase(<String, Widget>{
        'start': OhmyuiBadge(
          label: 'Verified',
          variant: .success,
          icon: Icon(OhmyuiIcons.circleCheck),
        ),
        'end': OhmyuiBadge(
          label: 'Featured',
          variant: .warning,
          icon: Icon(OhmyuiIcons.star),
          iconPosition: .end,
        ),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'Counter',
      child: const Showcase(<String, Widget>{
        '5': OhmyuiBadge(
          count: 5,
          variant: .error,
          semanticLabel: '5 notifications',
        ),
        '150, up to 99': OhmyuiBadge(
          count: 150,
          variant: .error,
          semanticLabel: 'More than 99 notifications',
        ),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'Dot',
      child: Showcase(<String, Widget>{
        'with a label': const OhmyuiBadge(
          label: 'Online',
          variant: .outline,
          dot: true,
        ),
        for (final OhmyuiBadgeSize size in OhmyuiBadgeSize.values)
          size.name: OhmyuiBadge(
            dot: true,
            size: size,
            variant: .success,
            semanticLabel: 'Status: online',
          ),
      }),
    ),
    WidgetbookUseCase.child(name: 'Removable', child: const _Filters()),
  ],
);

Widget _buildPlayground(BuildContext context) {
  return OhmyuiBadge(
    label: context.knobs.string(label: 'label', initialValue: 'New'),
    count: context.knobs.int.input(label: 'count'),
    maxCount: context.knobs.int.input(label: 'maxCount', initialValue: 99),
    variant: enumKnob(context, 'variant', OhmyuiBadgeVariant.values),
    size: enumKnob(
      context,
      'size',
      OhmyuiBadgeSize.values,
      initial: OhmyuiBadgeSize.md,
    ),
    shape: enumKnob(context, 'shape', OhmyuiBadgeShape.values),
    icon: context.knobs.boolean(label: 'icon')
        ? const Icon(OhmyuiIcons.star)
        : null,
    iconPosition: enumKnob(
      context,
      'iconPosition',
      OhmyuiBadgeIconPosition.values,
    ),
    dot: context.knobs.boolean(label: 'dot'),
    onRemoved: context.knobs.boolean(label: 'onRemoved') ? () {} : null,
  );
}

/// Badges that go away when they are removed.
class _Filters extends StatefulWidget {
  const _Filters();

  @override
  State<_Filters> createState() => _FiltersState();
}

class _FiltersState extends State<_Filters> {
  static const List<String> _all = <String>['Angular', 'React', 'Flutter'];

  List<String> _filters = _all;

  @override
  Widget build(BuildContext context) {
    return Wrap(
      spacing: OhmyuiTokens.spacing2,
      runSpacing: OhmyuiTokens.spacing2,
      crossAxisAlignment: WrapCrossAlignment.center,
      children: <Widget>[
        for (final String filter in _filters)
          OhmyuiBadge(
            key: ValueKey<String>(filter),
            label: filter,
            onRemoved: () => setState(() {
              _filters = <String>[
                for (final String other in _filters)
                  if (other != filter) other,
              ];
            }),
          ),
        if (_filters.length < _all.length)
          SizedBox(
            width: 100,
            child: OhmyuiButton(
              label: 'Reset',
              variant: .flat,
              size: .xs,
              onPressed: () => setState(() => _filters = _all),
            ),
          ),
      ],
    );
  }
}
