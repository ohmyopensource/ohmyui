// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file skeleton_presets.dart
// @description Ready-made skeletons: OhmyuiSkeletonCard in the shape of a simple
// card, OhmyuiSkeletonListItem in the one of a row of a list and
// OhmyuiSkeletonStat in the one of a card for a figure.

import 'package:flutter/widgets.dart';

import '../card/card.dart';
import '../tokens/tokens.dart';
import 'skeleton.dart';
import 'skeleton_status.dart';

/// Placeholder in the shape of an `OhmyuiCardSimple`.
class OhmyuiSkeletonCard extends StatelessWidget {
  /// Creates a placeholder.
  const OhmyuiSkeletonCard({
    super.key,
    this.withIcon = true,
    this.padding = OhmyuiCardPadding.md,
    this.shadow = OhmyuiCardShadow.md,
    this.bordered = true,
    this.semanticLabel = '',
  });

  /// Whether there is an icon above the lines.
  final bool withIcon;

  /// Space around the content.
  final OhmyuiCardPadding padding;

  /// Shadow of the card.
  final OhmyuiCardShadow shadow;

  /// Whether the card has a border.
  final bool bordered;

  /// Loading message that screen readers read. When empty, the one of the
  /// language.
  final String semanticLabel;

  @override
  Widget build(BuildContext context) {
    return OhmyuiCard(
      padding: padding,
      shadow: shadow,
      bordered: bordered,
      child: SkeletonStatus(
        label: semanticLabel,
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          spacing: OhmyuiTokens.spacing3,
          children: <Widget>[
            if (withIcon)
              const OhmyuiSkeleton(
                variant: OhmyuiSkeletonVariant.rect,
                width: OhmyuiTokens.spacing12,
                height: OhmyuiTokens.spacing12,
              ),
            const OhmyuiSkeleton(size: OhmyuiSkeletonSize.lg, widthFactor: 0.6),
            const OhmyuiSkeleton(count: 2),
          ],
        ),
      ),
    );
  }
}

/// Size of the circle of an [OhmyuiSkeletonListItem].
enum OhmyuiSkeletonAvatarSize {
  /// Small.
  sm,

  /// Medium.
  md,

  /// Large.
  lg,
}

/// Placeholder in the shape of a row of a list, with an avatar, a title and a
/// subtitle.
class OhmyuiSkeletonListItem extends StatelessWidget {
  /// Creates a placeholder.
  const OhmyuiSkeletonListItem({
    super.key,
    this.avatarSize = OhmyuiSkeletonAvatarSize.md,
    this.semanticLabel = '',
  });

  /// Size of the avatar.
  final OhmyuiSkeletonAvatarSize avatarSize;

  /// Loading message that screen readers read. When empty, the one of the
  /// language.
  final String semanticLabel;

  @override
  Widget build(BuildContext context) {
    return SkeletonStatus(
      label: semanticLabel,
      child: Row(
        spacing: OhmyuiTokens.spacing3_5,
        children: <Widget>[
          OhmyuiSkeleton(
            variant: OhmyuiSkeletonVariant.circle,
            size: switch (avatarSize) {
              OhmyuiSkeletonAvatarSize.sm => OhmyuiSkeletonSize.sm,
              OhmyuiSkeletonAvatarSize.md => OhmyuiSkeletonSize.md,
              OhmyuiSkeletonAvatarSize.lg => OhmyuiSkeletonSize.lg,
            },
          ),
          const Expanded(
            child: Column(
              mainAxisSize: MainAxisSize.min,
              crossAxisAlignment: CrossAxisAlignment.start,
              spacing: OhmyuiTokens.spacing1_5,
              children: <Widget>[
                OhmyuiSkeleton(widthFactor: 0.45),
                OhmyuiSkeleton(size: OhmyuiSkeletonSize.sm, widthFactor: 0.7),
              ],
            ),
          ),
        ],
      ),
    );
  }
}

/// Placeholder in the shape of an `OhmyuiCardStat`.
class OhmyuiSkeletonStat extends StatelessWidget {
  /// Creates a placeholder.
  const OhmyuiSkeletonStat({
    super.key,
    this.padding = OhmyuiCardPadding.md,
    this.shadow = OhmyuiCardShadow.md,
    this.bordered = true,
    this.semanticLabel = '',
  });

  /// Space around the content.
  final OhmyuiCardPadding padding;

  /// Shadow of the card.
  final OhmyuiCardShadow shadow;

  /// Whether the card has a border.
  final bool bordered;

  /// Loading message that screen readers read. When empty, the one of the
  /// language.
  final String semanticLabel;

  @override
  Widget build(BuildContext context) {
    return OhmyuiCard(
      padding: padding,
      shadow: shadow,
      bordered: bordered,
      child: SkeletonStatus(
        label: semanticLabel,
        child: const Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          spacing: OhmyuiTokens.spacing2,
          children: <Widget>[
            OhmyuiSkeleton(
              variant: OhmyuiSkeletonVariant.rect,
              width: OhmyuiTokens.spacing10,
              height: OhmyuiTokens.spacing10,
            ),
            OhmyuiSkeleton(widthFactor: 0.5, height: OhmyuiTokens.spacing9),
            OhmyuiSkeleton(size: OhmyuiSkeletonSize.sm, widthFactor: 0.65),
          ],
        ),
      ),
    );
  }
}
