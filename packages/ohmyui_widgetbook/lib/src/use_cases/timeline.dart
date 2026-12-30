// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file timeline.dart
// @description Use cases of OhmyuiTimeline.

import 'package:flutter/widgets.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';
import 'package:widgetbook/widgetbook.dart';

import '../showcase.dart';

/// Use cases of the timeline.
final WidgetbookComponent timelineComponent = WidgetbookComponent(
  name: 'Timeline',
  useCases: <WidgetbookUseCase>[
    WidgetbookUseCase(name: 'Playground', builder: _buildPlayground),
    WidgetbookUseCase.child(
      name: 'Variants',
      child: Showcase(width: 280, <String, Widget>{
        for (final OhmyuiTimelineVariant variant
            in OhmyuiTimelineVariant.values)
          variant.name: OhmyuiTimeline(items: _steps, variant: variant),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'Sizes',
      child: Showcase(width: 320, <String, Widget>{
        for (final OhmyuiTimelineSize size in OhmyuiTimelineSize.values)
          size.name: OhmyuiTimeline(items: _steps, size: size),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'Alternate',
      child: SizedBox(
        width: 640,
        child: OhmyuiTimeline(items: _steps, align: .alternate),
      ),
    ),
    WidgetbookUseCase.child(
      name: 'Horizontal',
      child: Showcase(<String, Widget>{
        'wide': SizedBox(
          width: 720,
          child: OhmyuiTimeline(items: _steps, orientation: .horizontal),
        ),
        'scrolls': SizedBox(
          width: 320,
          child: OhmyuiTimeline(items: _steps, orientation: .horizontal),
        ),
      }),
    ),
    WidgetbookUseCase.child(
      name: 'Without states',
      child: SizedBox(
        width: 320,
        child: OhmyuiTimeline(
          items: <OhmyuiTimelineItem>[
            OhmyuiTimelineItem(
              title: 'Comment added',
              date: DateTime(2026, 12, 1, 9, 30),
              showTime: true,
            ),
            const OhmyuiTimelineItem(
              title: 'File removed',
              dateLabel: 'Yesterday',
              variant: .error,
            ),
            const OhmyuiTimelineItem(
              child: OhmyuiAlert(message: 'Any widget can be an event.'),
            ),
          ],
        ),
      ),
    ),
  ],
);

final List<OhmyuiTimelineItem> _steps = <OhmyuiTimelineItem>[
  OhmyuiTimelineItem(
    title: 'Application sent',
    description: 'We received all the documents.',
    date: DateTime(2026, 12),
    icon: const Icon(OhmyuiIcons.send),
    status: .done,
  ),
  OhmyuiTimelineItem(
    title: 'Interview',
    description: 'With the head of the course.',
    date: DateTime(2026, 12, 9),
    icon: const Icon(OhmyuiIcons.users),
    status: .current,
  ),
  const OhmyuiTimelineItem(
    title: 'Answer',
    dateLabel: 'Before the holidays',
    icon: Icon(OhmyuiIcons.mail),
    status: .upcoming,
  ),
];

Widget _buildPlayground(BuildContext context) {
  return SizedBox(
    width: 640,
    child: OhmyuiTimeline(
      items: _steps,
      orientation: enumKnob(
        context,
        'orientation',
        Axis.values,
        initial: Axis.vertical,
      ),
      align: enumKnob(context, 'align', OhmyuiTimelineAlign.values),
      variant: enumKnob(context, 'variant', OhmyuiTimelineVariant.values),
      size: enumKnob(
        context,
        'size',
        OhmyuiTimelineSize.values,
        initial: OhmyuiTimelineSize.md,
      ),
    ),
  );
}
