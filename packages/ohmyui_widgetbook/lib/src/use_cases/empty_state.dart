// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file empty_state.dart
// @description Use cases of OhmyuiEmptyState.

import 'package:flutter/widgets.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';
import 'package:widgetbook/widgetbook.dart';

import '../showcase.dart';

/// Use cases of the empty state.
final WidgetbookComponent emptyStateComponent = WidgetbookComponent(
  name: 'EmptyState',
  useCases: <WidgetbookUseCase>[
    WidgetbookUseCase(name: 'Playground', builder: _buildPlayground),
    WidgetbookUseCase.child(
      name: 'Variants',
      child: Showcase(width: 320, <String, Widget>{
        for (final OhmyuiEmptyStateVariant variant
            in OhmyuiEmptyStateVariant.values)
          variant.name: OhmyuiEmptyState(
            title: 'No exam yet',
            description: 'The exams that you book are here.',
            variant: variant,
          ),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'Sizes',
      child: Showcase(width: 400, <String, Widget>{
        for (final OhmyuiEmptyStateSize size in OhmyuiEmptyStateSize.values)
          size.name: OhmyuiEmptyState(
            title: 'No exam yet',
            description: 'The exams that you book are here.',
            size: size,
          ),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'Content',
      child: Showcase(width: 400, <String, Widget>{
        'actions': OhmyuiEmptyState(
          icon: const Icon(OhmyuiIcons.searchX),
          title: 'No exam found',
          description: 'Try with another name, or remove the filters.',
          appearance: .dashed,
          actions: <Widget>[
            OhmyuiButton(
              label: 'Remove the filters',
              onPressed: () => ohmyuiToast.show('Filters removed'),
            ),
            OhmyuiButton(
              label: 'Go back',
              variant: .ghost,
              onPressed: () => ohmyuiToast.show('Back'),
            ),
          ],
        ),
        'without an icon': const OhmyuiEmptyState(
          icon: null,
          title: 'No message',
        ),
        'more content': const OhmyuiEmptyState(
          icon: Icon(OhmyuiIcons.cloudOff),
          title: 'You are offline',
          variant: .warning,
          child: OhmyuiBadge(label: 'Error 503', variant: .warning),
        ),
      }),
    ),
  ],
);

Widget _buildPlayground(BuildContext context) {
  return SizedBox(
    width: 480,
    child: OhmyuiEmptyState(
      title: context.knobs.string(label: 'title', initialValue: 'No exam yet'),
      description: context.knobs.string(
        label: 'description',
        initialValue: 'The exams that you book are here.',
      ),
      variant: enumKnob(context, 'variant', OhmyuiEmptyStateVariant.values),
      size: enumKnob(
        context,
        'size',
        OhmyuiEmptyStateSize.values,
        initial: OhmyuiEmptyStateSize.md,
      ),
      appearance: enumKnob(
        context,
        'appearance',
        OhmyuiEmptyStateAppearance.values,
      ),
      actions: <Widget>[
        if (context.knobs.boolean(label: 'actions', initialValue: true))
          OhmyuiButton(
            label: 'Book an exam',
            onPressed: () => ohmyuiToast.show('Booked'),
          ),
      ],
    ),
  );
}
