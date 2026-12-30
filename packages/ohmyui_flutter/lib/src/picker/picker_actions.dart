// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file picker_actions.dart
// @description Buttons at the end of the dialog of a time: the one that chooses
// the current time and the one that closes the dialog.

import 'dart:math' as math;

import 'package:flutter/widgets.dart';

import '../i18n/i18n.dart';
import '../i18n/messages.dart';
import '../theme/theme.dart';
import '../tokens/colors.dart';
import '../tokens/tokens.dart';
import '../utils/css_paint.dart';
import '../utils/pressable.dart';
import '../utils/touch_target.dart';

/// Now and Done, below a line.
class PickerActions extends StatelessWidget {
  /// Creates the buttons.
  const PickerActions({
    super.key,
    required this.color,
    required this.onNow,
    required this.onDone,
  });

  static const double _height = OhmyuiTokens.controlHeightXs;

  /// Colors of the buttons.
  final OhmyuiColorSet color;

  /// Called when the user chooses the current time. When null, it cannot be
  /// chosen.
  final VoidCallback? onNow;

  /// Called when the user closes the dialog.
  final VoidCallback onDone;

  @override
  Widget build(BuildContext context) {
    final OhmyuiThemeData theme = OhmyuiTheme.of(context);
    final OhmyuiTimePickerMessages texts = OhmyuiI18n.of(context).timePicker;
    // On a phone a part of the space above is already in the buttons.
    final double inset = math.max(0, (touchTargetSize - _height) / 2);
    return DecoratedBox(
      decoration: BoxDecoration(
        border: Border(top: BorderSide(color: theme.colors.borderDefault)),
      ),
      child: Padding(
        padding: EdgeInsets.only(
          top:
              OhmyuiTokens.borderWidthXs +
              math.max(0, OhmyuiTokens.spacing2 - inset),
        ),
        child: Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          spacing: OhmyuiTokens.spacing2,
          children: <Widget>[
            _button(theme, texts.now, onNow, isFilled: false),
            _button(theme, texts.done, onDone, isFilled: true),
          ],
        ),
      ),
    );
  }

  Widget _button(
    OhmyuiThemeData theme,
    String text,
    VoidCallback? onPressed, {
    required bool isFilled,
  }) {
    final OhmyuiNeutralColors neutral = theme.colors.neutral;
    return Pressable(
      label: text,
      onPressed: onPressed == null ? null : (Offset? position) => onPressed(),
      builder: (BuildContext context, Set<WidgetState> states) {
        final bool isActive =
            states.contains(WidgetState.hovered) ||
            states.contains(WidgetState.pressed);
        final Color? background = switch ((isFilled, isActive)) {
          (true, false) => color.strong,
          (true, true) => Color.lerp(color.strong, neutral.shade900, 0.15),
          (false, true) => theme.isDark ? neutral.shade300 : neutral.shade100,
          (false, false) => null,
        };
        return Opacity(
          opacity: states.contains(WidgetState.disabled) ? 0.65 : 1,
          child: CustomPaint(
            painter: SurfacePainter(
              radius: OhmyuiTokens.radiusSm,
              color: background,
              ringColor: states.contains(WidgetState.focused)
                  ? color.focus
                  : null,
              ringOffset: 0,
            ),
            child: ConstrainedBox(
              constraints: const BoxConstraints(minHeight: _height),
              child: Padding(
                padding: const EdgeInsets.symmetric(
                  horizontal: OhmyuiTokens.spacing3,
                ),
                child: Center(
                  widthFactor: 1,
                  heightFactor: 1,
                  child: Text(
                    text,
                    maxLines: 1,
                    style: TextStyle(
                      color: isFilled ? color.onStrong : color.strong,
                      fontFamily: theme.bodyFontFamily,
                      fontSize: OhmyuiTokens.fontSizeSm,
                      fontWeight: OhmyuiTokens.fontWeightSemibold,
                      height: OhmyuiTokens.fontLineHeightNormal,
                      leadingDistribution: TextLeadingDistribution.even,
                      decoration: TextDecoration.none,
                    ),
                  ),
                ),
              ),
            ),
          ),
        );
      },
    );
  }
}
