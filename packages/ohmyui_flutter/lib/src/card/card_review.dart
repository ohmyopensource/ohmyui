// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file card_review.dart
// @description OhmyuiCardReview: a card for a review, with the stars of its
// rating, its text and who wrote it.

import 'package:flutter/widgets.dart';

import '../avatar/avatar.dart';
import '../i18n/i18n.dart';
import '../i18n/interpolate.dart';
import '../i18n/messages.dart';
import '../icons/icons.dart';
import '../theme/theme.dart';
import '../tokens/colors.dart';
import '../tokens/tokens.dart';
import 'card.dart';
import 'card_parts.dart';
import 'review_stars.dart';

/// Author of an [OhmyuiCardReview].
@immutable
class OhmyuiCardReviewer {
  /// Creates an author.
  const OhmyuiCardReviewer({required this.name, this.detail = '', this.image});

  /// Name of the author, also the source of the initials of the avatar.
  final String name;

  /// Text below the name, such as a role or a place.
  final String detail;

  /// Image of the avatar.
  final ImageProvider<Object>? image;
}

/// Card for a review.
///
/// ```dart
/// const OhmyuiCardReview(
///   rating: 4.5,
///   body: 'Clear lessons and a lot of practice.',
///   reviewer: .new(name: 'Ada Lovelace', detail: 'Computer science'),
/// )
/// ```
class OhmyuiCardReview extends StatelessWidget {
  /// Creates a card.
  const OhmyuiCardReview({
    super.key,
    this.rating = 5,
    required this.body,
    required this.reviewer,
    this.verified = false,
    this.showRatingNumber = true,
    this.padding = OhmyuiCardPadding.md,
    this.shadow = OhmyuiCardShadow.md,
    this.bordered = true,
    this.hoverable = false,
  });

  /// Rating from 0 to 5: a fraction shows a half star.
  final double rating;

  /// Text of the review, shown between quotation marks.
  final String body;

  /// Author of the review.
  final OhmyuiCardReviewer reviewer;

  /// Whether the author has a verified mark.
  final bool verified;

  /// Whether the number of the rating is next to the stars.
  final bool showRatingNumber;

  /// Space around the content.
  final OhmyuiCardPadding padding;

  /// Shadow.
  final OhmyuiCardShadow shadow;

  /// Whether the card has a border.
  final bool bordered;

  /// Whether the card rises under the mouse.
  final bool hoverable;

  @override
  Widget build(BuildContext context) {
    final OhmyuiColors colors = OhmyuiTheme.of(context).colors;
    final OhmyuiCardReviewMessages texts = OhmyuiI18n.of(context).cardReview;
    return OhmyuiCard(
      padding: padding,
      shadow: shadow,
      bordered: bordered,
      hoverable: hoverable,
      child: Column(
        mainAxisSize: MainAxisSize.min,
        crossAxisAlignment: CrossAxisAlignment.start,
        // In a card higher than its content the author stays at the bottom.
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        spacing: OhmyuiTokens.spacing3_5,
        children: <Widget>[
          Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.start,
            spacing: OhmyuiTokens.spacing3_5,
            children: <Widget>[
              _rating(colors, texts),
              CardText(
                '“$body”',
                size: OhmyuiTokens.fontSizeMd,
                height: OhmyuiTokens.fontLineHeightRelaxed,
                color: colors.neutral.shade600,
                isItalic: true,
              ),
            ],
          ),
          _reviewer(context, colors, texts),
        ],
      ),
    );
  }

  Widget _rating(OhmyuiColors colors, OhmyuiCardReviewMessages texts) {
    final double shown = clampReviewRating(rating);
    final String number = shown == shown.roundToDouble()
        ? '${shown.toInt()}'
        : '$shown';
    return Semantics(
      container: true,
      image: true,
      label: interpolate(texts.rating, <String, Object>{'rating': number}),
      child: ExcludeSemantics(
        child: Row(
          mainAxisSize: MainAxisSize.min,
          spacing: OhmyuiTokens.spacing0_5,
          children: <Widget>[
            for (final ReviewStar star in reviewStars(rating))
              Opacity(
                opacity: star == ReviewStar.half ? 0.5 : 1,
                child: FilledStar(
                  size: OhmyuiTokens.iconSizeLg,
                  color: star == ReviewStar.empty
                      ? colors.neutral.shade300
                      : colors.warning.strong,
                ),
              ),
            if (showRatingNumber)
              Padding(
                padding: const EdgeInsetsDirectional.only(
                  start: OhmyuiTokens.spacing1_5,
                ),
                child: CardText(
                  number,
                  size: OhmyuiTokens.fontSizeSm,
                  weight: OhmyuiTokens.fontWeightBold,
                  color: colors.textMuted,
                ),
              ),
          ],
        ),
      ),
    );
  }

  Widget _reviewer(
    BuildContext context,
    OhmyuiColors colors,
    OhmyuiCardReviewMessages texts,
  ) {
    const double font = OhmyuiTokens.fontSizeSm;
    return Row(
      mainAxisSize: MainAxisSize.min,
      spacing: OhmyuiTokens.spacing3,
      children: <Widget>[
        // The name is next to it.
        ExcludeSemantics(
          child: OhmyuiAvatar(
            name: reviewer.name,
            image: reviewer.image,
            size: OhmyuiAvatarSize.sm,
          ),
        ),
        Flexible(
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.start,
            spacing: OhmyuiTokens.spacing0_5,
            children: <Widget>[
              Row(
                mainAxisSize: MainAxisSize.min,
                spacing: OhmyuiTokens.spacing1_5,
                children: <Widget>[
                  Flexible(
                    child: CardText(
                      reviewer.name,
                      size: font,
                      weight: OhmyuiTokens.fontWeightBold,
                      color: colors.neutral.shade800,
                    ),
                  ),
                  if (verified)
                    Icon(
                      OhmyuiIcons.badgeCheck,
                      size: MediaQuery.textScalerOf(context).scale(font),
                      color: colors.success.strong,
                      semanticLabel: texts.verified,
                    ),
                ],
              ),
              if (reviewer.detail != '')
                CardText(
                  reviewer.detail,
                  size: OhmyuiTokens.fontSizeXs,
                  color: colors.textMuted,
                  isTruncated: true,
                ),
            ],
          ),
        ),
      ],
    );
  }
}
