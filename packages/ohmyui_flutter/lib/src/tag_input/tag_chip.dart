// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file tag_chip.dart
// @description Tag of OhmyuiTagInput: its text and the button that removes it.

import 'dart:math' as math;

import 'package:flutter/widgets.dart';

import '../icons/icons.dart';
import '../theme/theme.dart';
import '../tokens/colors.dart';
import '../tokens/tokens.dart';
import '../utils/animated_surface.dart';
import '../utils/css_paint.dart';
import '../utils/pressable.dart';
import '../utils/touch_target.dart';

/// Measures of a tag.
typedef TagMetrics = ({double height, double fontSize, double removeSize});

/// Tag with the button that removes it at its end, as large as a finger on a
/// phone.
class TagChip extends StatelessWidget {
  /// Creates a tag.
  const TagChip({
    super.key,
    required this.text,
    required this.metrics,
    required this.color,
    required this.background,
    required this.removeLabel,
    required this.focusNode,
    required this.onKeyEvent,
    required this.onRemoved,
  });

  static const double _border = OhmyuiTokens.borderWidthXs;

  /// Text of the tag.
  final String text;

  /// Measures of the tag.
  final TagMetrics metrics;

  /// Color of the tag with the focus.
  final OhmyuiColorSet color;

  /// Background of the tag.
  final Color background;

  /// Name of the button for screen readers.
  final String removeLabel;

  /// Focus of the button.
  final FocusNode focusNode;

  /// Called with the keys pressed on the button.
  final FocusOnKeyEventCallback onKeyEvent;

  /// Called when the button is pressed, with whether a pointer did it. When
  /// null, there is no button.
  final ValueChanged<bool>? onRemoved;

  @override
  Widget build(BuildContext context) {
    final ValueChanged<bool>? onRemoved = this.onRemoved;
    final double target = touchTargetSize;
    final double end = 0.2 * metrics.fontSize + _border;
    return Stack(
      children: <Widget>[
        Semantics(
          container: true,
          label: text,
          child: ExcludeSemantics(
            child: ConstrainedBox(
              constraints: BoxConstraints(minWidth: target, minHeight: target),
              child: Align(
                alignment: AlignmentDirectional.centerStart,
                widthFactor: 1,
                heightFactor: 1,
                child: ListenableBuilder(
                  listenable: focusNode,
                  builder: (BuildContext context, Widget? child) =>
                      _box(OhmyuiTheme.of(context), end),
                ),
              ),
            ),
          ),
        ),
        if (onRemoved != null)
          PositionedDirectional(
            top: 0,
            bottom: 0,
            end: 0,
            width: math.max(
              math.max(target, OhmyuiTokens.controlTargetMin),
              metrics.removeSize + end,
            ),
            child: Focus(
              canRequestFocus: false,
              skipTraversal: true,
              includeSemantics: false,
              onKeyEvent: onKeyEvent,
              child: Pressable(
                label: removeLabel,
                focusNode: focusNode,
                onPressed: (Offset? position) => onRemoved(position != null),
                builder: (BuildContext context, Set<WidgetState> states) =>
                    Align(
                      alignment: AlignmentDirectional.centerEnd,
                      child: Padding(
                        padding: EdgeInsetsDirectional.only(end: end),
                        child: _icon(OhmyuiTheme.of(context), states),
                      ),
                    ),
              ),
            ),
          ),
      ],
    );
  }

  Widget _box(OhmyuiThemeData theme, double end) {
    final OhmyuiNeutralColors neutral = theme.colors.neutral;
    final bool isFocused = focusNode.hasFocus;
    final double fontSize = metrics.fontSize;
    return AnimatedSurface(
      radius: OhmyuiTokens.radiusFull,
      color: isFocused
          ? Color.lerp(
              theme.isDark ? neutral.shade100 : neutral.shade0,
              color.strong,
              0.12,
            )!
          : background,
      borderColor: isFocused
          ? color.strong
          : theme.isDark
          ? neutral.shade300
          : neutral.shade200,
      borderWidth: _border,
      ringColor: color.focus.withValues(alpha: 0),
      ringWidth: 0,
      ringOffset: 0,
      child: ConstrainedBox(
        constraints: BoxConstraints(
          minWidth: onRemoved == null ? 0 : touchTargetSize,
          minHeight: metrics.height,
        ),
        child: Padding(
          padding: EdgeInsetsDirectional.only(
            start: 0.65 * fontSize + _border,
            end: onRemoved == null ? 0.65 * fontSize + _border : end,
          ),
          child: Row(
            mainAxisSize: MainAxisSize.min,
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            spacing: 0.2 * fontSize,
            children: <Widget>[
              Flexible(
                child: Text(
                  text,
                  maxLines: 1,
                  softWrap: false,
                  overflow: TextOverflow.ellipsis,
                  style: TextStyle(
                    color: neutral.shade800,
                    fontFamily: theme.bodyFontFamily,
                    fontSize: fontSize,
                    fontWeight: OhmyuiTokens.fontWeightRegular,
                    height: OhmyuiTokens.fontLineHeightTight,
                    leadingDistribution: TextLeadingDistribution.even,
                    decoration: TextDecoration.none,
                  ),
                ),
              ),
              // The button is above.
              if (onRemoved != null) SizedBox(width: metrics.removeSize),
            ],
          ),
        ),
      ),
    );
  }

  Widget _icon(OhmyuiThemeData theme, Set<WidgetState> states) {
    final OhmyuiNeutralColors neutral = theme.colors.neutral;
    final bool isActive =
        states.contains(WidgetState.hovered) ||
        states.contains(WidgetState.pressed);
    return CustomPaint(
      painter: SurfacePainter(
        radius: OhmyuiTokens.radiusFull,
        color: !isActive
            ? null
            : theme.isDark
            ? neutral.shade400
            : neutral.shade200,
        ringColor: states.contains(WidgetState.focused) ? color.focus : null,
        ringWidth: OhmyuiTokens.borderWidthSm,
        ringOffset: 0,
      ),
      child: SizedBox.square(
        dimension: metrics.removeSize,
        child: Center(
          child: Icon(
            OhmyuiIcons.x,
            size: 0.7 * metrics.removeSize,
            color: isActive
                ? neutral.shade800
                : theme.isDark
                ? neutral.shade600
                : neutral.shade500,
          ),
        ),
      ),
    );
  }
}
