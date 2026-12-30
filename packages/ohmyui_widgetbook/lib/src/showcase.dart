// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file showcase.dart
// @description Helpers of the use cases: the examples with their names, and
// the knob that chooses a value of an enum.

import 'package:flutter/widgets.dart';
import 'package:ohmyui_flutter/ohmyui_flutter.dart';
import 'package:widgetbook/widgetbook.dart';

/// Examples of a widget, each under its name.
class Showcase extends StatelessWidget {
  /// Creates the examples, by name.
  const Showcase(this.examples, {super.key, this.width});

  /// Examples by name.
  final Map<String, Widget> examples;

  /// Width of each example. When null, the one of its content.
  final double? width;

  @override
  Widget build(BuildContext context) {
    return Wrap(
      spacing: OhmyuiTokens.spacing6,
      runSpacing: OhmyuiTokens.spacing6,
      children: <Widget>[
        for (final MapEntry<String, Widget>(:String key, :Widget value)
            in examples.entries)
          SizedBox(
            width: width,
            child: Column(
              mainAxisSize: MainAxisSize.min,
              crossAxisAlignment: CrossAxisAlignment.start,
              spacing: OhmyuiTokens.spacing2,
              children: <Widget>[
                OhmyuiText(key, variant: .caption),
                value,
              ],
            ),
          ),
      ],
    );
  }
}

/// Knob that chooses one of the values of an enum.
T enumKnob<T extends Enum>(
  BuildContext context,
  String label,
  List<T> options, {
  T? initial,
}) {
  return context.knobs.object.dropdown<T>(
    label: label,
    options: options,
    initialOption: initial,
    labelBuilder: (T value) => value.name,
  );
}
