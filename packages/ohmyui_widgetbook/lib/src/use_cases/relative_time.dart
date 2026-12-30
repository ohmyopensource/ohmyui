// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file relative_time.dart
// @description Use cases of OhmyuiRelativeTime.

import 'package:flutter/widgets.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';
import 'package:widgetbook/widgetbook.dart';

import '../showcase.dart';

/// Use cases of the relative time.
final WidgetbookComponent relativeTimeComponent = WidgetbookComponent(
  name: 'RelativeTime',
  useCases: <WidgetbookUseCase>[
    WidgetbookUseCase(name: 'Playground', builder: _buildPlayground),
    WidgetbookUseCase(
      name: 'Formats',
      builder: (BuildContext context) => Showcase(width: 200, <String, Widget>{
        for (final OhmyuiRelativeTimeFormat format
            in OhmyuiRelativeTimeFormat.values)
          format.name: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            spacing: OhmyuiTokens.spacing1,
            children: <Widget>[
              for (final Duration time in _times)
                OhmyuiRelativeTime(
                  DateTime.now().add(time),
                  format: format,
                  threshold: null,
                ),
            ],
          ),
      }),
    ),
    WidgetbookUseCase(
      name: 'Date after a threshold',
      builder: (BuildContext context) => Showcase(width: 200, <String, Widget>{
        for (final int days in <int>[3, 20, 40, 400])
          '$days days ago': OhmyuiRelativeTime(
            DateTime.now().subtract(Duration(days: days)),
          ),
      }),
    ),
  ],
);

const List<Duration> _times = <Duration>[
  Duration.zero,
  Duration(minutes: -5),
  Duration(hours: -3),
  Duration(days: 2),
  Duration(days: -60),
  Duration(days: -800),
];

Widget _buildPlayground(BuildContext context) {
  final int minutes = context.knobs.int.slider(
    label: 'minutes from now',
    initialValue: -5,
    min: -3000,
    max: 3000,
  );
  return OhmyuiRelativeTime(
    DateTime.now().add(Duration(minutes: minutes)),
    format: enumKnob(context, 'format', OhmyuiRelativeTimeFormat.values),
    threshold: context.knobs.int.slider(
      label: 'threshold',
      initialValue: 30,
      min: 0,
      max: 60,
    ),
    live: context.knobs.boolean(label: 'live', initialValue: true),
  );
}
