// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file kbd.dart
// @description OhmyuiKbd: a key of the keyboard, or a combination of keys,
// drawn as key caps in eight colors and four sizes.

import 'package:flutter/widgets.dart';

import '../theme/theme.dart';
import '../tokens/colors.dart';
import '../tokens/tokens.dart';

/// Color of the keys of an [OhmyuiKbd].
enum OhmyuiKbdVariant {
  /// Primary color.
  primary,

  /// Secondary color.
  secondary,

  /// Tertiary color.
  tertiary,

  /// Success color.
  success,

  /// Warning color.
  warning,

  /// Error color.
  error,

  /// Info color.
  info,

  /// Color of the texts.
  neutral,
}

/// Size of the keys of an [OhmyuiKbd].
enum OhmyuiKbdSize {
  /// 16 pixels high.
  xs,

  /// 20 pixels high.
  sm,

  /// 24 pixels high.
  md,

  /// 28 pixels high.
  lg,
}

/// Keys of the keyboard: one, or a combination.
///
/// ```dart
/// const OhmyuiKbd(<String>['Ctrl', 'K'])
/// ```
class OhmyuiKbd extends StatelessWidget {
  /// Creates the keys.
  const OhmyuiKbd(
    this.keys, {
    super.key,
    this.separator = '+',
    this.variant = OhmyuiKbdVariant.neutral,
    this.size = OhmyuiKbdSize.md,
    this.semanticLabel = '',
  });

  /// Text on each key.
  final List<String> keys;

  /// Text between the keys.
  final String separator;

  /// Color of the keys.
  final OhmyuiKbdVariant variant;

  /// Size of the keys.
  final OhmyuiKbdSize size;

  /// Text that screen readers read in place of the keys, for the ones with a
  /// symbol: "Command K" for `⌘` and `K`.
  final String semanticLabel;

  @override
  Widget build(BuildContext context) {
    final OhmyuiThemeData theme = OhmyuiTheme.of(context);
    final OhmyuiColors colors = theme.colors;
    final (double height, double fontSize) = switch (size) {
      OhmyuiKbdSize.xs => (OhmyuiTokens.spacing4, OhmyuiTokens.fontSize2xs),
      OhmyuiKbdSize.sm => (OhmyuiTokens.spacing5, OhmyuiTokens.fontSizeXs),
      OhmyuiKbdSize.md => (OhmyuiTokens.spacing6, OhmyuiTokens.fontSizeSm),
      OhmyuiKbdSize.lg => (OhmyuiTokens.spacing7, OhmyuiTokens.fontSizeMd),
    };
    final Color? accent = switch (variant) {
      OhmyuiKbdVariant.primary => colors.primary.strong,
      OhmyuiKbdVariant.secondary => colors.secondary.strong,
      OhmyuiKbdVariant.tertiary => colors.tertiary.strong,
      OhmyuiKbdVariant.success => colors.success.strong,
      OhmyuiKbdVariant.warning => colors.warning.strong,
      OhmyuiKbdVariant.error => colors.error.strong,
      OhmyuiKbdVariant.info => colors.info.strong,
      OhmyuiKbdVariant.neutral => null,
    };
    final TextStyle style = TextStyle(
      color: accent ?? colors.textDefault,
      fontFamily: OhmyuiTokens.fontFamilyMono,
      // On the web Flutter does not see the fonts of the device.
      fontFamilyFallback: <String>[
        ...OhmyuiTokens.fontFamilyMonoFallback,
        theme.bodyFontFamily,
      ],
      fontSize: fontSize,
      fontWeight: OhmyuiTokens.fontWeightMedium,
      height: OhmyuiTokens.fontLineHeightNone,
      leadingDistribution: TextLeadingDistribution.even,
      decoration: TextDecoration.none,
    );
    final BorderSide side = BorderSide(
      color: accent?.withValues(alpha: accent.a * 0.45) ?? colors.borderStrong,
    );
    final BoxDecoration cap = BoxDecoration(
      color: accent == null
          ? colors.surfaceDefault
          : Color.lerp(colors.surfaceDefault, accent, 0.1),
      borderRadius: BorderRadius.circular(OhmyuiTokens.radiusSm),
      border: Border(
        top: side,
        left: side,
        right: side,
        bottom: side.copyWith(width: OhmyuiTokens.borderWidthSm),
      ),
    );

    // Keep the size also where the container asks to fill it.
    return Align(
      alignment: AlignmentDirectional.centerStart,
      widthFactor: 1,
      heightFactor: 1,
      child: Semantics(
        container: true,
        label: semanticLabel != '' ? semanticLabel : keys.join(' $separator '),
        child: ExcludeSemantics(
          child: Row(
            mainAxisSize: MainAxisSize.min,
            spacing: OhmyuiTokens.spacing1,
            children: <Widget>[
              for (final (int index, String key) in keys.indexed) ...<Widget>[
                if (index > 0)
                  Text(
                    separator,
                    style: style.copyWith(
                      color: colors.textSubtle,
                      fontFamily: theme.bodyFontFamily,
                    ),
                  ),
                Container(
                  constraints: BoxConstraints(
                    minWidth: height,
                    minHeight: height,
                  ),
                  padding: EdgeInsets.symmetric(horizontal: 0.4 * fontSize),
                  decoration: cap,
                  child: Center(
                    widthFactor: 1,
                    heightFactor: 1,
                    child: Text(key, maxLines: 1, style: style),
                  ),
                ),
              ],
            ],
          ),
        ),
      ),
    );
  }
}
