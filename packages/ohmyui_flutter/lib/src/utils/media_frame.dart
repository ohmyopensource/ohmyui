// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file media_frame.dart
// @description Frame of an image or of an embedded page, and the message that
// takes the place of what is in it.

import 'package:flutter/widgets.dart';

import '../theme/theme.dart';
import '../tokens/colors.dart';
import '../tokens/tokens.dart';
import 'css_paint.dart';

/// Frame with rounded corners, which cuts what is in it.
class MediaFrame extends StatelessWidget {
  /// Creates a frame.
  const MediaFrame({
    super.key,
    required this.radius,
    required this.shadows,
    required this.bordered,
    required this.child,
  });

  /// Radius of the corners.
  final double radius;

  /// Shadows around the frame.
  final List<BoxShadow> shadows;

  /// Whether the frame has a border.
  final bool bordered;

  /// Content of the frame.
  final Widget child;

  /// Color of the background of a frame.
  static Color backgroundOf(OhmyuiThemeData theme) => theme.isDark
      ? theme.colors.neutral.shade200
      : theme.colors.neutral.shade100;

  @override
  Widget build(BuildContext context) {
    final OhmyuiThemeData theme = OhmyuiTheme.of(context);
    final OhmyuiNeutralColors neutral = theme.colors.neutral;
    final double border = bordered ? OhmyuiTokens.borderWidthXs : 0;
    return CustomPaint(
      painter: SurfacePainter(
        radius: radius,
        color: backgroundOf(theme),
        borderColor: theme.isDark ? neutral.shade300 : neutral.shade200,
        borderWidth: border,
        shadows: shadows,
      ),
      child: Padding(
        padding: EdgeInsets.all(border),
        child: ClipRRect(
          borderRadius: BorderRadius.circular(
            radius > border ? radius - border : 0,
          ),
          child: child,
        ),
      ),
    );
  }
}

/// Icon in the center of a frame, with a text and an action below it.
class MediaMessage extends StatelessWidget {
  /// Creates a message.
  const MediaMessage({
    super.key,
    required this.icon,
    this.text = '',
    this.action,
  });

  /// Icon of the message. The message gives it its color.
  final Widget icon;

  /// Text below the icon.
  final String text;

  /// Action below the text.
  final Widget? action;

  @override
  Widget build(BuildContext context) {
    final OhmyuiThemeData theme = OhmyuiTheme.of(context);
    return Center(
      // It scrolls in a frame that is too small for it.
      child: SingleChildScrollView(
        primary: false,
        padding: const EdgeInsets.all(OhmyuiTokens.spacing2),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          spacing: OhmyuiTokens.spacing2,
          children: <Widget>[
            IconTheme.merge(
              data: IconThemeData(
                color: theme.colors.textSubtle,
                size: OhmyuiTokens.spacing8,
              ),
              child: icon,
            ),
            if (text != '')
              Text(
                text,
                textAlign: TextAlign.center,
                style: TextStyle(
                  color: theme.colors.textMuted,
                  fontFamily: theme.bodyFontFamily,
                  fontSize: OhmyuiTokens.fontSizeSm,
                  fontWeight: OhmyuiTokens.fontWeightMedium,
                  height: OhmyuiTokens.fontLineHeightSnug,
                  leadingDistribution: TextLeadingDistribution.even,
                  decoration: TextDecoration.none,
                ),
              ),
            ?action,
          ],
        ),
      ),
    );
  }
}
