// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file card_minimal.dart
// @description OhmyuiCardMinimal: a compact card with an icon next to a title
// and a subtitle.

import 'package:flutter/widgets.dart';

import '../link/link.dart';
import '../theme/theme.dart';
import '../tokens/tokens.dart';
import 'card.dart';
import 'card_parts.dart';

/// Compact card with an icon next to a title and a subtitle.
///
/// ```dart
/// const OhmyuiCardMinimal(
///   icon: Icon(OhmyuiIcons.graduationCap),
///   title: 'Degree',
///   subtitle: 'Computer science',
/// )
/// ```
class OhmyuiCardMinimal extends StatelessWidget {
  /// Creates a card.
  const OhmyuiCardMinimal({
    super.key,
    this.icon,
    this.title = '',
    this.subtitle = '',
    this.variant = OhmyuiCardVariant.standard,
    this.padding = OhmyuiCardPadding.md,
    this.shadow = OhmyuiCardShadow.md,
    this.bordered = true,
    this.hoverable = false,
    this.href = '',
    this.linkMode = OhmyuiLinkMode.internal,
    this.semanticLabel = '',
    this.onPressed,
    this.child,
  });

  /// Icon before the texts, usually an [Icon]. The card gives it its size and
  /// its color.
  final Widget? icon;

  /// Title of the card.
  final String title;

  /// Text below the title.
  final String subtitle;

  /// Color variant of the card and of the icon.
  final OhmyuiCardVariant variant;

  /// Space around the content.
  final OhmyuiCardPadding padding;

  /// Shadow.
  final OhmyuiCardShadow shadow;

  /// Whether the card has a border.
  final bool bordered;

  /// Whether the card rises under the mouse also when it is not a button or a
  /// link.
  final bool hoverable;

  /// Destination of a card that is a link: a path of the application, or an
  /// address when [linkMode] is [OhmyuiLinkMode.external].
  final String href;

  /// Kind of link.
  final OhmyuiLinkMode linkMode;

  /// Name that screen readers read for a card that is a button or a link. When
  /// empty, its texts.
  final String semanticLabel;

  /// Called when the card is pressed, in place of opening [href].
  final VoidCallback? onPressed;

  /// Content below the subtitle.
  final Widget? child;

  @override
  Widget build(BuildContext context) {
    return OhmyuiCard(
      variant: variant,
      padding: padding,
      shadow: shadow,
      bordered: bordered,
      hoverable: hoverable,
      href: href,
      linkMode: linkMode,
      semanticLabel: semanticLabel,
      onPressed: onPressed,
      child: Row(
        mainAxisSize: MainAxisSize.min,
        spacing: OhmyuiTokens.spacing4,
        children: <Widget>[
          if (icon case final Widget icon)
            CardIcon(icon, variant: variant, size: OhmyuiTokens.spacing11),
          Flexible(
            child: Column(
              mainAxisSize: MainAxisSize.min,
              crossAxisAlignment: CrossAxisAlignment.start,
              spacing: OhmyuiTokens.spacing1,
              children: <Widget>[
                if (title != '')
                  CardText(
                    title,
                    size: OhmyuiTokens.fontSizeMd,
                    weight: OhmyuiTokens.fontWeightBold,
                    height: OhmyuiTokens.fontLineHeightTight,
                  ),
                if (subtitle != '')
                  CardText(
                    subtitle,
                    size: OhmyuiTokens.fontSizeSm,
                    height: OhmyuiTokens.fontLineHeightSnug,
                    color: OhmyuiTheme.of(context).colors.textMuted,
                  ),
                ?child,
              ],
            ),
          ),
        ],
      ),
    );
  }
}
