// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file alert.dart
// @description OhmyuiAlert: a message inside the page, in eight colors and
// three looks, with an accent bar, an icon, an optional title, other content,
// actions and a dismiss button.

import 'package:flutter/widgets.dart';

import '../card/card.dart';
import '../card/card_parts.dart';
import '../card/card_surface.dart';
import '../i18n/i18n.dart';
import '../i18n/messages.dart';
import '../icons/icons.dart';
import '../theme/theme.dart';
import '../tokens/colors.dart';
import '../tokens/tokens.dart';
import '../utils/announcement.dart';
import '../utils/corner_button.dart';
import '../utils/css_paint.dart';

/// Color of an [OhmyuiAlert], which tells the kind of message.
enum OhmyuiAlertVariant {
  /// Primary color.
  primary,

  /// Secondary color.
  secondary,

  /// Tertiary color.
  tertiary,

  /// Something went well.
  success,

  /// Something needs attention.
  warning,

  /// Something went wrong.
  error,

  /// Something to know.
  info,

  /// Gray.
  neutral,
}

/// Look of an [OhmyuiAlert].
enum OhmyuiAlertAppearance {
  /// Light background in the color of the alert.
  soft,

  /// Border in the color of the alert.
  outline,

  /// Background in the color of the alert.
  filled,
}

/// Message inside the page.
///
/// It has a dismiss button with [onDismissed]: the application takes the alert
/// away.
///
/// ```dart
/// if (isOffline)
///   OhmyuiAlert(
///     variant: .warning,
///     title: 'You are offline',
///     message: 'Your changes are saved on this device.',
///     onDismissed: () => setState(() => isOffline = false),
///   ),
/// ```
class OhmyuiAlert extends StatelessWidget {
  /// Creates a message.
  const OhmyuiAlert({
    super.key,
    this.title = '',
    this.message = '',
    this.child,
    this.variant = OhmyuiAlertVariant.info,
    this.appearance = OhmyuiAlertAppearance.soft,
    this.icon,
    this.showIcon = true,
    this.actions = const <Widget>[],
    this.live = true,
    this.onDismissed,
  });

  static const double _barWidth = OhmyuiTokens.borderWidthMd;
  static const double _padding = OhmyuiTokens.spacing4;

  /// Title above the message.
  final String title;

  /// Text of the alert.
  final String message;

  /// Other content, below the [message].
  final Widget? child;

  /// Color, which tells the kind of message.
  final OhmyuiAlertVariant variant;

  /// Look.
  final OhmyuiAlertAppearance appearance;

  /// Icon, usually an [Icon]. When null, the one of the [variant].
  final Widget? icon;

  /// Whether the alert has an icon.
  final bool showIcon;

  /// Buttons and links below the content, as wide as their labels.
  final List<Widget> actions;

  /// Whether screen readers read the alert as soon as it appears. Turn it off
  /// for an alert that is always in its page.
  final bool live;

  /// Called when the dismiss button is pressed. When null, there is no button.
  final VoidCallback? onDismissed;

  @override
  Widget build(BuildContext context) {
    final OhmyuiThemeData theme = OhmyuiTheme.of(context);
    final OhmyuiAlertMessages texts = OhmyuiI18n.of(context).alert;
    final _AlertLook look = _lookOf(theme);
    final VoidCallback? onDismissed = this.onDismissed;
    const double border = OhmyuiTokens.borderWidthXs;

    return CustomPaint(
      painter: SurfacePainter(
        radius: OhmyuiTokens.radiusMd,
        color: look.background,
        borderColor: look.border,
        borderWidth: look.border == null ? 0 : border,
      ),
      child: Padding(
        padding: const EdgeInsets.all(border),
        child: Stack(
          children: <Widget>[
            if (look.bar case final Color color)
              Positioned.fill(
                child: ClipRRect(
                  borderRadius: BorderRadius.circular(
                    OhmyuiTokens.radiusMd - border,
                  ),
                  child: Align(
                    alignment: AlignmentDirectional.centerStart,
                    child: SizedBox(
                      width: _barWidth,
                      height: double.infinity,
                      child: ColoredBox(color: color),
                    ),
                  ),
                ),
              ),
            Padding(
              padding: EdgeInsetsDirectional.only(
                top: OhmyuiTokens.spacing3,
                bottom: OhmyuiTokens.spacing3,
                start: _padding + _barWidth,
                // Room for the dismiss button.
                end: onDismissed == null
                    ? _padding
                    : _padding + CornerButton.size + OhmyuiTokens.spacing3,
              ),
              child: Row(
                crossAxisAlignment: CrossAxisAlignment.start,
                spacing: OhmyuiTokens.spacing3,
                children: <Widget>[
                  if (showIcon)
                    CardIcon(
                      icon ?? Icon(_iconOf(variant)),
                      variant: _cardVariantOf(variant),
                      size: OhmyuiTokens.spacing8,
                      iconSize: OhmyuiTokens.iconSizeLg,
                    ),
                  Expanded(child: _body(theme, texts, look)),
                ],
              ),
            ),
            if (onDismissed != null)
              PositionedDirectional(
                top: 0,
                end: 0,
                child: CornerButton(
                  label: texts.close,
                  color: look.close,
                  top: OhmyuiTokens.spacing3 + OhmyuiTokens.spacing1,
                  end: _padding,
                  radius: OhmyuiTokens.radiusSm,
                  ringOffset: 0,
                  onPressed: onDismissed,
                ),
              ),
          ],
        ),
      ),
    );
  }

  Widget _body(
    OhmyuiThemeData theme,
    OhmyuiAlertMessages texts,
    _AlertLook look,
  ) {
    final TextStyle messageStyle = TextStyle(
      color: look.message,
      fontFamily: theme.bodyFontFamily,
      fontSize: OhmyuiTokens.fontSizeSm,
      fontWeight: OhmyuiTokens.fontWeightRegular,
      height: OhmyuiTokens.fontLineHeightNormal,
      leadingDistribution: TextLeadingDistribution.even,
      decoration: TextDecoration.none,
    );
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: OhmyuiTokens.spacing1),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        crossAxisAlignment: CrossAxisAlignment.start,
        spacing: OhmyuiTokens.spacing1,
        children: <Widget>[
          Semantics(
            container: true,
            liveRegion: live,
            label: announcementOf(
              kind: switch (variant) {
                OhmyuiAlertVariant.success => texts.success,
                OhmyuiAlertVariant.warning => texts.warning,
                OhmyuiAlertVariant.error => texts.error,
                OhmyuiAlertVariant.info => texts.info,
                OhmyuiAlertVariant.primary ||
                OhmyuiAlertVariant.secondary ||
                OhmyuiAlertVariant.tertiary ||
                OhmyuiAlertVariant.neutral => texts.note,
              },
              title: title,
              message: message,
            ),
            child: ExcludeSemantics(
              child: Column(
                mainAxisSize: MainAxisSize.min,
                crossAxisAlignment: CrossAxisAlignment.start,
                spacing: OhmyuiTokens.spacing1,
                children: <Widget>[
                  if (title != '')
                    Text(
                      title,
                      style: TextStyle(
                        color: look.title,
                        fontFamily: theme.headingFontFamily,
                        fontSize: OhmyuiTokens.fontSizeMd,
                        fontWeight: OhmyuiTokens.fontWeightSemibold,
                        height: OhmyuiTokens.fontLineHeightSnug,
                        leadingDistribution: TextLeadingDistribution.even,
                        decoration: TextDecoration.none,
                      ),
                    ),
                  if (message != '') Text(message, style: messageStyle),
                ],
              ),
            ),
          ),
          if (child case final Widget child)
            IconTheme.merge(
              data: IconThemeData(color: look.message),
              child: DefaultTextStyle(style: messageStyle, child: child),
            ),
          if (actions.isNotEmpty)
            Padding(
              padding: const EdgeInsets.only(top: OhmyuiTokens.spacing2),
              child: Wrap(
                spacing: OhmyuiTokens.spacing2,
                runSpacing: OhmyuiTokens.spacing2,
                children: <Widget>[
                  for (final Widget action in actions)
                    IntrinsicWidth(child: action),
                ],
              ),
            ),
        ],
      ),
    );
  }

  _AlertLook _lookOf(OhmyuiThemeData theme) {
    final OhmyuiColors colors = theme.colors;
    final OhmyuiNeutralColors neutral = colors.neutral;
    final bool isDark = theme.isDark;
    final OhmyuiColorSet? color = colorOfCard(colors, _cardVariantOf(variant));
    final Color tint = color == null
        ? (isDark ? neutral.shade200 : neutral.shade100)
        : (isDark ? color.dark : color.light);
    final Color accent = color == null
        ? (isDark ? neutral.shade500 : neutral.shade400)
        : (isDark ? color.light : color.dark);
    final Color strong = color?.strong ?? neutral.shade700;
    final Color onStrong = color?.onStrong ?? colors.surfaceDefault;
    return switch (appearance) {
      OhmyuiAlertAppearance.soft => (
        background: Color.lerp(colors.surfaceDefault, tint, 0.25)!,
        border: null,
        bar: accent,
        title: color?.text ?? colors.textDefault,
        message: colors.textDefault,
        close: colors.textSubtle,
      ),
      OhmyuiAlertAppearance.outline => (
        background: colors.surfaceDefault,
        border: tint,
        bar: accent,
        title: strong,
        message: colors.textDefault,
        close: colors.textSubtle,
      ),
      OhmyuiAlertAppearance.filled => (
        background: strong,
        border: null,
        bar: null,
        title: onStrong,
        message: onStrong,
        close: onStrong,
      ),
    };
  }
}

/// Colors of an alert.
typedef _AlertLook = ({
  Color background,
  Color? border,
  Color? bar,
  Color title,
  Color message,
  Color close,
});

IconData _iconOf(OhmyuiAlertVariant variant) => switch (variant) {
  OhmyuiAlertVariant.success => OhmyuiIcons.circleCheck,
  OhmyuiAlertVariant.warning => OhmyuiIcons.triangleExclamationPoint,
  OhmyuiAlertVariant.error => OhmyuiIcons.circleX,
  OhmyuiAlertVariant.primary ||
  OhmyuiAlertVariant.secondary ||
  OhmyuiAlertVariant.tertiary ||
  OhmyuiAlertVariant.info ||
  OhmyuiAlertVariant.neutral => OhmyuiIcons.info,
};

/// Variant of the card with the colors of an alert.
OhmyuiCardVariant _cardVariantOf(OhmyuiAlertVariant variant) =>
    switch (variant) {
      OhmyuiAlertVariant.primary => OhmyuiCardVariant.primary,
      OhmyuiAlertVariant.secondary => OhmyuiCardVariant.secondary,
      OhmyuiAlertVariant.tertiary => OhmyuiCardVariant.tertiary,
      OhmyuiAlertVariant.success => OhmyuiCardVariant.success,
      OhmyuiAlertVariant.warning => OhmyuiCardVariant.warning,
      OhmyuiAlertVariant.error => OhmyuiCardVariant.error,
      OhmyuiAlertVariant.info => OhmyuiCardVariant.info,
      OhmyuiAlertVariant.neutral => OhmyuiCardVariant.neutral,
    };
