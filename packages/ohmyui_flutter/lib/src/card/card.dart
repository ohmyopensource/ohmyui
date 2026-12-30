// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file card.dart
// @description OhmyuiCard: a surface for grouped content, a button or a link, in
// nine color variants, with a padding, a shadow, a radius, a border and an accent
// bar.

import 'package:flutter/widgets.dart';

import '../link/link.dart';
import 'card_surface.dart';

/// Color variant of the cards.
enum OhmyuiCardVariant {
  /// Background of the surfaces, without a color.
  standard,

  /// Tint of the primary color.
  primary,

  /// Tint of the secondary color.
  secondary,

  /// Tint of the tertiary color.
  tertiary,

  /// Tint of the success color.
  success,

  /// Tint of the warning color.
  warning,

  /// Tint of the error color.
  error,

  /// Tint of the info color.
  info,

  /// Gray background.
  neutral,
}

/// Space around the content of the cards.
enum OhmyuiCardPadding {
  /// No space.
  none,

  /// 12 pixels.
  sm,

  /// 20 pixels.
  md,

  /// 32 pixels.
  lg,
}

/// Shadow of the cards.
enum OhmyuiCardShadow {
  /// No shadow.
  none,

  /// Small shadow.
  sm,

  /// Medium shadow.
  md,

  /// Large shadow.
  lg,
}

/// Corner radius of an [OhmyuiCard].
enum OhmyuiCardRadius {
  /// Small radius.
  sm,

  /// Medium radius.
  md,

  /// Large radius.
  lg,
}

/// Surface for grouped content.
///
/// With [onPressed] the whole card is a button, with [href] a link that
/// [OhmyuiRouter] opens: screen readers then read its texts as one, so its
/// content has no other controls. The card is as high as its content, or as its
/// container when that sets a height, such as a [Row] that stretches its
/// children.
///
/// ```dart
/// OhmyuiCard(
///   variant: .primary,
///   accentBar: true,
///   onPressed: openExam,
///   child: const Text('Mathematics'),
/// )
/// ```
class OhmyuiCard extends StatelessWidget {
  /// Creates a card.
  const OhmyuiCard({
    super.key,
    this.variant = OhmyuiCardVariant.standard,
    this.padding = OhmyuiCardPadding.md,
    this.shadow = OhmyuiCardShadow.md,
    this.radius = OhmyuiCardRadius.md,
    this.bordered = true,
    this.accentBar = false,
    this.hoverable = false,
    this.href = '',
    this.linkMode = OhmyuiLinkMode.internal,
    this.semanticLabel = '',
    this.onPressed,
    required this.child,
  });

  /// Color variant: background, border and accent bar.
  final OhmyuiCardVariant variant;

  /// Space around the content.
  final OhmyuiCardPadding padding;

  /// Shadow.
  final OhmyuiCardShadow shadow;

  /// Corner radius.
  final OhmyuiCardRadius radius;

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
  /// empty, the texts of its content.
  final String semanticLabel;

  /// Called when the card is pressed, in place of opening [href].
  final VoidCallback? onPressed;

  /// Content of the card.
  final Widget child;

  @override
  Widget build(BuildContext context) {
    return CardSurface(
      variant: variant,
      padding: padding,
      shadow: shadow,
      radius: radius,
      bordered: bordered,
      accentBar: accentBar,
      hoverable: hoverable,
      href: href,
      linkMode: linkMode,
      semanticLabel: semanticLabel,
      onPressed: onPressed,
      builder: (BuildContext context, Set<WidgetState> states) => child,
    );
  }
}
