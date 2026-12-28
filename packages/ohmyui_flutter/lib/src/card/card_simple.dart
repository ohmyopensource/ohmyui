// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file card_simple.dart
// @description OhmyuiCardSimple: a card with an icon, a title and a text, one
// below the other.

import 'package:flutter/widgets.dart';

import '../link/link.dart';
import '../theme/theme.dart';
import '../tokens/tokens.dart';
import 'card.dart';
import 'card_parts.dart';

/// Card with an icon, a title and a text, one below the other.
///
/// ```dart
/// const OhmyuiCardSimple(
///   icon: Icon(OhmyuiIcons.bookOpen),
///   title: 'Exam plan',
///   body: 'Choose the exams of the year.',
/// )
/// ```
class OhmyuiCardSimple extends StatelessWidget {
  /// Creates a card.
  const OhmyuiCardSimple({
    super.key,
    this.icon,
    this.title = '',
    this.body = '',
    this.variant = OhmyuiCardVariant.standard,
    this.padding = OhmyuiCardPadding.md,
    this.shadow = OhmyuiCardShadow.md,
    this.bordered = true,
    this.accentBar = false,
    this.hoverable = false,
    this.href = '',
    this.linkMode = OhmyuiLinkMode.internal,
    this.semanticLabel = '',
    this.onPressed,
    this.child,
  });

  /// Icon above the title, usually an [Icon]. The card gives it its size and its
  /// color.
  final Widget? icon;

  /// Title of the card.
  final String title;

  /// Text below the title.
  final String body;

  /// Color variant of the card and of the icon.
  final OhmyuiCardVariant variant;

  /// Space around the content.
  final OhmyuiCardPadding padding;

  /// Shadow.
  final OhmyuiCardShadow shadow;

  /// Whether the card has a border.
  final bool bordered;

  /// Whether the card has a bar in the accent color at its start.
  final bool accentBar;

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

  /// Content below the text.
  final Widget? child;

  @override
  Widget build(BuildContext context) {
    // In a button or in a link the title is a part of the name.
    final bool isHeading = href == '' && onPressed == null;
    final Widget title = CardText(
      this.title,
      size: OhmyuiTokens.fontSizeLg,
      weight: OhmyuiTokens.fontWeightBold,
      height: OhmyuiTokens.fontLineHeightTight,
    );
    return OhmyuiCard(
      variant: variant,
      padding: padding,
      shadow: shadow,
      bordered: bordered,
      accentBar: accentBar,
      hoverable: hoverable,
      href: href,
      linkMode: linkMode,
      semanticLabel: semanticLabel,
      onPressed: onPressed,
      child: Column(
        mainAxisSize: MainAxisSize.min,
        crossAxisAlignment: CrossAxisAlignment.start,
        spacing: OhmyuiTokens.spacing3,
        children: <Widget>[
          if (icon case final Widget icon)
            CardIcon(icon, variant: variant, size: OhmyuiTokens.spacing12),
          if (this.title != '')
            isHeading
                ? Semantics(
                    container: true,
                    header: true,
                    headingLevel: 3,
                    child: title,
                  )
                : title,
          if (body != '')
            CardText(
              body,
              size: OhmyuiTokens.fontSizeMd,
              height: OhmyuiTokens.fontLineHeightRelaxed,
              color: OhmyuiTheme.of(context).colors.textMuted,
            ),
          ?child,
        ],
      ),
    );
  }
}
