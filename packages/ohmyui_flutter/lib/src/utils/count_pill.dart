// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file count_pill.dart
// @description Number of messages in a round pill, on a conversation of a list
// and on the button that goes to the end of a thread.

import 'package:flutter/widgets.dart';

import '../theme/theme.dart';
import '../tokens/tokens.dart';

/// Number of messages, "99+" when there are more.
class CountPill extends StatelessWidget {
  /// Creates a pill.
  const CountPill(
    this.count, {
    super.key,
    required this.color,
    required this.textColor,
  });

  static const double _size = OhmyuiTokens.spacing5;

  /// The number.
  final int count;

  /// Color of the background.
  final Color color;

  /// Color of the number.
  final Color textColor;

  @override
  Widget build(BuildContext context) {
    return DecoratedBox(
      decoration: ShapeDecoration(color: color, shape: const StadiumBorder()),
      child: ConstrainedBox(
        constraints: const BoxConstraints(minWidth: _size, minHeight: _size),
        child: Padding(
          padding: const EdgeInsets.symmetric(
            horizontal: OhmyuiTokens.spacing1_5,
          ),
          child: Center(
            widthFactor: 1,
            heightFactor: 1,
            child: Text(
              count > 99 ? '99+' : '$count',
              style: TextStyle(
                color: textColor,
                fontFamily: OhmyuiTheme.of(context).bodyFontFamily,
                fontSize: OhmyuiTokens.fontSizeXs,
                fontWeight: OhmyuiTokens.fontWeightBold,
                fontFeatures: const <FontFeature>[FontFeature.tabularFigures()],
                height: OhmyuiTokens.fontLineHeightNone,
                leadingDistribution: TextLeadingDistribution.even,
                decoration: TextDecoration.none,
              ),
            ),
          ),
        ),
      ),
    );
  }
}
