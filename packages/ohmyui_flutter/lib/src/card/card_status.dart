// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file card_status.dart
// @description OhmyuiCardStatus: a card for a state or an outcome, with an
// accent bar, an icon, a title and a description.

import 'package:flutter/widgets.dart';

import '../icons/icons.dart';
import '../theme/theme.dart';
import '../tokens/tokens.dart';
import 'card.dart';
import 'card_parts.dart';

/// State that an [OhmyuiCardStatus] shows.
enum OhmyuiCardStatusVariant {
  /// Something went well.
  success,

  /// Something to pay attention to.
  warning,

  /// Something went wrong.
  error,

  /// Something to know.
  info,

  /// Something without a color.
  neutral,
}

/// Card for a state or an outcome.
///
/// ```dart
/// const OhmyuiCardStatus(
///   variant: .warning,
///   title: 'Payment due',
///   description: 'The second instalment is due on 31 January.',
/// )
/// ```
class OhmyuiCardStatus extends StatelessWidget {
  /// Creates a card.
  const OhmyuiCardStatus({
    super.key,
    this.variant = OhmyuiCardStatusVariant.success,
    this.icon,
    this.title = '',
    this.description = '',
    this.padding = OhmyuiCardPadding.md,
    this.shadow = OhmyuiCardShadow.md,
    this.bordered = true,
    this.hoverable = false,
    this.semanticLabel = '',
    this.onPressed,
    this.child,
  });

  /// State: the colors of the card and its icon.
  final OhmyuiCardStatusVariant variant;

  /// Icon in place of the one of the state, usually an [Icon]. The card gives
  /// it its size and its color.
  final Widget? icon;

  /// Title of the card.
  final String title;

  /// Text below the title.
  final String description;

  /// Space around the content.
  final OhmyuiCardPadding padding;

  /// Shadow.
  final OhmyuiCardShadow shadow;

  /// Whether the card has a border.
  final bool bordered;

  /// Whether the card rises under the mouse also when it is not a button.
  final bool hoverable;

  /// Name that screen readers read for a card that is a button. When empty, its
  /// texts.
  final String semanticLabel;

  /// Called when the card is pressed. When null, the card is not a button.
  final VoidCallback? onPressed;

  /// Content below the description.
  final Widget? child;

  @override
  Widget build(BuildContext context) {
    final (OhmyuiCardVariant color, IconData stateIcon) = switch (variant) {
      OhmyuiCardStatusVariant.success => (
        OhmyuiCardVariant.success,
        OhmyuiIcons.circleCheck,
      ),
      OhmyuiCardStatusVariant.warning => (
        OhmyuiCardVariant.warning,
        OhmyuiIcons.triangleExclamationPoint,
      ),
      OhmyuiCardStatusVariant.error => (
        OhmyuiCardVariant.error,
        OhmyuiIcons.circleX,
      ),
      OhmyuiCardStatusVariant.info => (
        OhmyuiCardVariant.info,
        OhmyuiIcons.info,
      ),
      OhmyuiCardStatusVariant.neutral => (
        OhmyuiCardVariant.neutral,
        OhmyuiIcons.info,
      ),
    };
    return OhmyuiCard(
      variant: color,
      padding: padding,
      shadow: shadow,
      bordered: bordered,
      accentBar: true,
      hoverable: hoverable,
      semanticLabel: semanticLabel,
      onPressed: onPressed,
      child: Row(
        mainAxisSize: MainAxisSize.min,
        crossAxisAlignment: CrossAxisAlignment.start,
        spacing: OhmyuiTokens.spacing4,
        children: <Widget>[
          Padding(
            padding: const EdgeInsets.only(top: OhmyuiTokens.spacing0_5),
            child: CardIcon(
              icon ?? Icon(stateIcon),
              variant: color,
              size: OhmyuiTokens.spacing9,
              radius: 8,
              iconSize: OhmyuiTokens.iconSizeLg,
            ),
          ),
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
                if (description != '')
                  CardText(
                    description,
                    size: OhmyuiTokens.fontSizeSm,
                    height: OhmyuiTokens.fontLineHeightNormal,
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
