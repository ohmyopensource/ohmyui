// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file card_nav.dart
// @description OhmyuiCardNav: a card that leads to another place, with an icon,
// a title, a subtitle and an arrow that moves under the mouse.

import 'package:flutter/widgets.dart';

import '../icons/icons.dart';
import '../link/link.dart';
import '../theme/theme.dart';
import '../tokens/tokens.dart';
import '../utils/motion.dart';
import '../utils/touch_target.dart';
import 'card.dart';
import 'card_parts.dart';
import 'card_surface.dart';

/// Card that leads to another place: a button, or a link that [OhmyuiRouter]
/// opens.
///
/// ```dart
/// const OhmyuiCardNav(
///   icon: Icon(OhmyuiIcons.settings),
///   title: 'Settings',
///   subtitle: 'Language, theme and notifications',
///   href: '/settings',
/// )
/// ```
class OhmyuiCardNav extends StatelessWidget {
  /// Creates a card.
  const OhmyuiCardNav({
    super.key,
    required this.title,
    this.subtitle = '',
    this.icon,
    this.variant = OhmyuiCardVariant.standard,
    this.padding = OhmyuiCardPadding.md,
    this.shadow = OhmyuiCardShadow.md,
    this.bordered = true,
    this.href = '',
    this.linkMode = OhmyuiLinkMode.internal,
    this.semanticLabel = '',
    this.onPressed,
  }) : assert(
         href != '' || onPressed != null,
         'A navigation card needs an href or an onPressed.',
       );

  /// Title of the card.
  final String title;

  /// Text below the title.
  final String subtitle;

  /// Icon before the texts, usually an [Icon]. The card gives it its size and
  /// its color.
  final Widget? icon;

  /// Color variant of the card and of the icon.
  final OhmyuiCardVariant variant;

  /// Space around the content.
  final OhmyuiCardPadding padding;

  /// Shadow.
  final OhmyuiCardShadow shadow;

  /// Whether the card has a border.
  final bool bordered;

  /// Destination of the card: a path of the application, or an address when
  /// [linkMode] is [OhmyuiLinkMode.external].
  final String href;

  /// Kind of link.
  final OhmyuiLinkMode linkMode;

  /// Name that screen readers read. When empty, the title and the subtitle.
  final String semanticLabel;

  /// Called when the card is pressed, in place of opening [href].
  final VoidCallback? onPressed;

  @override
  Widget build(BuildContext context) {
    return CardSurface(
      variant: variant,
      padding: padding,
      shadow: shadow,
      bordered: bordered,
      href: href,
      linkMode: linkMode,
      semanticLabel: semanticLabel,
      onPressed: onPressed,
      builder: (BuildContext context, Set<WidgetState> states) {
        return Row(
          mainAxisSize: MainAxisSize.min,
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          spacing: OhmyuiTokens.spacing4,
          children: <Widget>[
            Flexible(child: _content(context)),
            _arrow(context, states),
          ],
        );
      },
    );
  }

  Widget _content(BuildContext context) {
    return Row(
      mainAxisSize: MainAxisSize.min,
      spacing: OhmyuiTokens.spacing3_5,
      children: <Widget>[
        if (icon case final Widget icon)
          CardIcon(icon, variant: variant, size: OhmyuiTokens.spacing11),
        Flexible(
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.start,
            spacing: OhmyuiTokens.spacing1,
            children: <Widget>[
              CardText(
                title,
                size: OhmyuiTokens.fontSizeMd,
                weight: OhmyuiTokens.fontWeightBold,
              ),
              if (subtitle != '')
                CardText(
                  subtitle,
                  size: OhmyuiTokens.fontSizeSm,
                  color: OhmyuiTheme.of(context).colors.textMuted,
                ),
            ],
          ),
        ),
      ],
    );
  }

  /// Arrow, which takes the accent color and moves when the card is about to be
  /// pressed.
  Widget _arrow(BuildContext context, Set<WidgetState> states) {
    final OhmyuiThemeData theme = OhmyuiTheme.of(context);
    final bool isLtr = Directionality.of(context) == TextDirection.ltr;
    final bool isStill = isTouchPlatform || reducesMotionOf(context);
    return TweenAnimationBuilder<double>(
      tween: Tween<double>(end: states.isEmpty ? 0 : 1),
      duration: OhmyuiTokens.transitionDurationNormal,
      curve: OhmyuiTokens.transitionEasingEaseInOut,
      builder: (BuildContext context, double t, Widget? child) {
        final double shift = isStill ? 0 : t * OhmyuiTokens.spacing1_5;
        return Transform.translate(
          offset: Offset(isLtr ? shift : -shift, 0),
          child: Icon(
            isLtr ? OhmyuiIcons.arrowRight : OhmyuiIcons.arrowLeft,
            size: OhmyuiTokens.iconSizeXl,
            color: Color.lerp(
              theme.colors.textSubtle,
              theme.colors.primary.strong,
              t,
            ),
          ),
        );
      },
    );
  }
}
