// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file thread_parts.dart
// @description Parts of a thread around its messages: the separators, the
// spinner of the older messages and the button that goes to the end.

import 'dart:math' as math;

import 'package:flutter/widgets.dart';

import '../icons/icons.dart';
import '../spinner/spinner.dart';
import '../theme/theme.dart';
import '../tokens/colors.dart';
import '../tokens/tokens.dart';
import '../utils/count_pill.dart';
import '../utils/round_button.dart';
import '../utils/touch_target.dart';

/// Mix of a [color] with the surface behind a separator or a button.
Color _tintOf(OhmyuiThemeData theme, Color color) => Color.alphaBlend(
  color.withValues(alpha: color.a * (theme.isDark ? 0.22 : 0.12)),
  theme.colors.surfaceDefault,
);

/// Text between two lines, before the messages of a day or before the new ones.
class ThreadSeparator extends StatelessWidget {
  /// Creates a separator.
  const ThreadSeparator(this.text, {super.key, this.accent});

  /// The text.
  final String text;

  /// Color of the separator. When null, gray.
  final Color? accent;

  @override
  Widget build(BuildContext context) {
    final OhmyuiThemeData theme = OhmyuiTheme.of(context);
    final Color? accent = this.accent;
    final Widget line = Expanded(
      child: ColoredBox(
        color: accent ?? theme.colors.borderDefault,
        child: const SizedBox(height: OhmyuiTokens.borderWidthXs),
      ),
    );
    return Padding(
      padding: const EdgeInsets.only(
        top: OhmyuiTokens.spacing4,
        bottom: OhmyuiTokens.spacing1,
      ),
      child: Row(
        spacing: OhmyuiTokens.spacing3,
        children: <Widget>[
          line,
          DecoratedBox(
            decoration: ShapeDecoration(
              color: accent == null
                  ? theme.colors.surfaceDefault
                  : _tintOf(theme, accent),
              shape: const StadiumBorder(),
            ),
            child: Padding(
              padding: const EdgeInsets.symmetric(
                vertical: OhmyuiTokens.spacing1,
                horizontal: OhmyuiTokens.spacing2_5,
              ),
              child: Text(
                text,
                style: TextStyle(
                  color: accent ?? theme.colors.textSubtle,
                  fontFamily: theme.bodyFontFamily,
                  fontSize: OhmyuiTokens.fontSizeXs,
                  fontWeight: OhmyuiTokens.fontWeightSemibold,
                  height: OhmyuiTokens.fontLineHeightTight,
                  leadingDistribution: TextLeadingDistribution.even,
                  decoration: TextDecoration.none,
                ),
              ),
            ),
          ),
          line,
        ],
      ),
    );
  }
}

/// Spinner with a text while older messages are loading.
class ThreadLoading extends StatelessWidget {
  /// Creates a spinner.
  const ThreadLoading(this.text, {super.key, required this.variant});

  /// The text.
  final String text;

  /// Color of the spinner.
  final OhmyuiSpinnerVariant variant;

  @override
  Widget build(BuildContext context) {
    final OhmyuiThemeData theme = OhmyuiTheme.of(context);
    // The thread tells it to screen readers.
    return ExcludeSemantics(
      child: Padding(
        padding: const EdgeInsets.symmetric(vertical: OhmyuiTokens.spacing2),
        child: Row(
          mainAxisAlignment: MainAxisAlignment.center,
          spacing: OhmyuiTokens.spacing2,
          children: <Widget>[
            OhmyuiSpinner(size: OhmyuiSpinnerSize.sm, variant: variant),
            Flexible(
              child: Text(
                text,
                style: TextStyle(
                  color: theme.colors.textSubtle,
                  fontFamily: theme.bodyFontFamily,
                  fontSize: OhmyuiTokens.fontSizeSm,
                  fontWeight: OhmyuiTokens.fontWeightRegular,
                  height: OhmyuiTokens.fontLineHeightNormal,
                  leadingDistribution: TextLeadingDistribution.even,
                  decoration: TextDecoration.none,
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }
}

/// Round button that goes to the end, with the number of messages that arrived
/// in the meantime.
class ThreadEndButton extends StatelessWidget {
  /// Creates a button.
  const ThreadEndButton({
    super.key,
    required this.label,
    required this.unseen,
    required this.color,
    required this.onPressed,
  });

  static const double _size = OhmyuiTokens.controlHeightMd;

  /// Name that screen readers read.
  final String label;

  /// Number of messages that arrived.
  final int unseen;

  /// Color of the number and of the focus.
  final OhmyuiColorSet color;

  /// Called when the button is pressed.
  final VoidCallback onPressed;

  /// Space of the touch area on each side of the button.
  static double get inset => math.max(0, touchTargetSize - _size) / 2;

  @override
  Widget build(BuildContext context) {
    final OhmyuiThemeData theme = OhmyuiTheme.of(context);
    return Stack(
      clipBehavior: Clip.none,
      children: <Widget>[
        RoundButton(
          label: label,
          icon: OhmyuiIcons.chevronDown,
          size: _size,
          iconSize: OhmyuiTokens.iconSizeXl,
          iconColor: theme.colors.textDefault,
          color: theme.colors.surfaceDefault,
          activeColor: _tintOf(theme, color.strong),
          borderColor: theme.colors.borderDefault,
          shadows: OhmyuiTokens.shadowMd,
          ringColor: color.focus,
          onPressed: onPressed,
        ),
        if (unseen > 0)
          PositionedDirectional(
            top: inset - OhmyuiTokens.spacing1_5,
            end: inset - OhmyuiTokens.spacing1,
            child: IgnorePointer(
              child: ExcludeSemantics(
                child: CountPill(
                  unseen,
                  color: color.strong,
                  textColor: color.onStrong,
                ),
              ),
            ),
          ),
      ],
    );
  }
}
