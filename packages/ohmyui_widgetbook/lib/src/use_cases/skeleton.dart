// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file skeleton.dart
// @description Use cases of OhmyuiSkeleton and of the ready-made skeletons.

import 'package:flutter/widgets.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';
import 'package:widgetbook/widgetbook.dart';

import '../showcase.dart';

const double _width = 280;

/// Use cases of the skeleton.
final WidgetbookComponent skeletonComponent = WidgetbookComponent(
  name: 'Skeleton',
  useCases: <WidgetbookUseCase>[
    WidgetbookUseCase(name: 'Playground', builder: _buildPlayground),
    WidgetbookUseCase.child(
      name: 'Animations',
      child: Showcase(width: _width, <String, Widget>{
        for (final OhmyuiSkeletonAnimation animation
            in OhmyuiSkeletonAnimation.values)
          animation.name: OhmyuiSkeleton(animation: animation, count: 3),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'Shapes',
      child: Showcase(width: _width, <String, Widget>{
        for (final OhmyuiSkeletonVariant variant
            in OhmyuiSkeletonVariant.values)
          variant.name: OhmyuiSkeleton(variant: variant),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'Row',
      child: const OhmyuiSkeleton(variant: .badge, count: 4, inline: true),
    ),
  ],
);

/// Use cases of the ready-made skeletons.
final WidgetbookComponent skeletonPresetsComponent = WidgetbookComponent(
  name: 'SkeletonPresets',
  useCases: <WidgetbookUseCase>[
    WidgetbookUseCase.child(
      name: 'All',
      child: const Showcase(width: _width, <String, Widget>{
        'card': OhmyuiSkeletonCard(),
        'stat': OhmyuiSkeletonStat(),
        'list item': OhmyuiSkeletonListItem(),
      }),
    ),
  ],
);

Widget _buildPlayground(BuildContext context) {
  return SizedBox(
    width: _width,
    child: OhmyuiSkeleton(
      variant: enumKnob(context, 'variant', OhmyuiSkeletonVariant.values),
      animation: enumKnob(context, 'animation', OhmyuiSkeletonAnimation.values),
      // The full size needs a container that sets a height.
      size: enumKnob(context, 'size', const <OhmyuiSkeletonSize>[
        .sm,
        .md,
        .lg,
      ], initial: OhmyuiSkeletonSize.md),
      rounded: enumKnob(
        context,
        'rounded',
        OhmyuiSkeletonRounded.values,
        initial: OhmyuiSkeletonRounded.md,
      ),
      count: context.knobs.int.slider(
        label: 'count',
        initialValue: 3,
        min: 1,
        max: 8,
      ),
      inline: context.knobs.boolean(label: 'inline'),
    ),
  );
}
