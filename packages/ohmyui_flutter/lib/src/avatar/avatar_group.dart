// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file avatar_group.dart
// @description OhmyuiAvatarGroup: a row of avatars, one above the edge of the
// other, with the number of the ones that are not shown.

import 'dart:math' as math;

import 'package:flutter/semantics.dart';
import 'package:flutter/widgets.dart';

import '../i18n/i18n.dart';
import '../i18n/interpolate.dart';
import '../theme/theme.dart';
import '../tokens/tokens.dart';
import '../utils/css_paint.dart';
import 'avatar.dart';

/// Avatar of an [OhmyuiAvatarGroup].
@immutable
class OhmyuiAvatarGroupItem {
  /// Creates an avatar.
  const OhmyuiAvatarGroupItem({
    this.name = '',
    this.image,
    this.variant = OhmyuiAvatarVariant.primary,
    this.semanticLabel = '',
  });

  /// Name of the person or of the entity: the source of the initials and what
  /// screen readers read.
  final String name;

  /// Image, such as a [NetworkImage] or an [AssetImage].
  final ImageProvider<Object>? image;

  /// Color of the initials and of the icon.
  final OhmyuiAvatarVariant variant;

  /// Name that screen readers read, in place of the [name].
  final String semanticLabel;
}

/// Avatars of a group, such as the members of a team.
///
/// Screen readers read a list, with the number of the avatars that are not
/// shown as its last item.
///
/// ```dart
/// OhmyuiAvatarGroup(
///   semanticLabel: 'Members of the team',
///   avatars: <OhmyuiAvatarGroupItem>[
///     for (final Member member in members)
///       OhmyuiAvatarGroupItem(name: member.name),
///   ],
/// )
/// ```
class OhmyuiAvatarGroup extends StatelessWidget {
  /// Creates a group of avatars.
  const OhmyuiAvatarGroup({
    super.key,
    required this.avatars,
    this.max = 4,
    this.size = OhmyuiAvatarSize.md,
    this.shape = OhmyuiAvatarShape.circle,
    this.semanticLabel = '',
  });

  /// Part of an avatar that the next one covers.
  static const double _overlap = 0.25;

  /// Avatars, in order.
  final List<OhmyuiAvatarGroupItem> avatars;

  /// Highest number of avatars shown. A counter replaces the others.
  final int max;

  /// Size of the avatars and of the counter.
  final OhmyuiAvatarSize size;

  /// Shape of the avatars and of the counter.
  final OhmyuiAvatarShape shape;

  /// Name of the list for screen readers, such as "Members of the team".
  final String semanticLabel;

  @override
  Widget build(BuildContext context) {
    final OhmyuiThemeData theme = OhmyuiTheme.of(context);
    final (double box, double fontSize) = switch (size) {
      OhmyuiAvatarSize.xs => (OhmyuiTokens.spacing6, OhmyuiTokens.fontSize2xs),
      OhmyuiAvatarSize.sm => (OhmyuiTokens.spacing8, OhmyuiTokens.fontSize2xs),
      OhmyuiAvatarSize.md => (OhmyuiTokens.spacing10, OhmyuiTokens.fontSizeSm),
      OhmyuiAvatarSize.lg => (52, OhmyuiTokens.fontSizeMd),
      OhmyuiAvatarSize.xl => (68, OhmyuiTokens.fontSizeLg),
      OhmyuiAvatarSize.xxl => (88, OhmyuiTokens.fontSizeXl),
    };
    final double radius = switch (shape) {
      OhmyuiAvatarShape.circle => OhmyuiTokens.radiusFull,
      OhmyuiAvatarShape.rounded => OhmyuiTokens.radiusMd,
      OhmyuiAvatarShape.square => OhmyuiTokens.radiusSm,
    };
    final int shown = math.min(avatars.length, math.max(0, max));
    final int hidden = avatars.length - shown;
    final List<Widget> items = <Widget>[
      for (final OhmyuiAvatarGroupItem avatar in avatars.take(shown))
        OhmyuiAvatar(
          name: avatar.name,
          image: avatar.image,
          variant: avatar.variant,
          semanticLabel: avatar.semanticLabel,
          size: size,
          shape: shape,
        ),
      if (hidden > 0)
        _counter(context, theme, hidden, fontSize: fontSize, radius: radius),
    ];
    if (items.isEmpty) return const SizedBox.shrink();

    // Keep the size also where the container asks to fill it.
    return Align(
      alignment: AlignmentDirectional.centerStart,
      widthFactor: 1,
      heightFactor: 1,
      child: Semantics(
        container: true,
        explicitChildNodes: true,
        role: SemanticsRole.list,
        label: semanticLabel,
        child: SizedBox(
          width: box + (items.length - 1) * box * (1 - _overlap),
          height: box,
          child: Stack(
            clipBehavior: Clip.none,
            children: <Widget>[
              for (final (int index, Widget item) in items.indexed)
                PositionedDirectional(
                  start: index * box * (1 - _overlap),
                  width: box,
                  height: box,
                  child: Semantics(
                    container: true,
                    explicitChildNodes: true,
                    role: SemanticsRole.listItem,
                    child: CustomPaint(
                      // Edge in the color of the surface, above the avatar
                      // before.
                      painter: SurfacePainter(
                        radius: radius,
                        ringColor: theme.colors.surfaceDefault,
                        ringWidth: OhmyuiTokens.borderWidthSm,
                        ringOffset: 0,
                      ),
                      child: item,
                    ),
                  ),
                ),
            ],
          ),
        ),
      ),
    );
  }

  /// Number of the avatars that are not shown.
  Widget _counter(
    BuildContext context,
    OhmyuiThemeData theme,
    int count, {
    required double fontSize,
    required double radius,
  }) {
    return Semantics(
      container: true,
      label: interpolate(
        OhmyuiI18n.of(context).avatarGroup.more,
        <String, Object>{'count': count},
      ),
      child: ExcludeSemantics(
        child: CustomPaint(
          painter: SurfacePainter(
            radius: radius,
            color: theme.isDark
                ? theme.colors.neutral.shade300
                : theme.colors.neutral.shade200,
          ),
          child: Center(
            child: Text(
              '+$count',
              maxLines: 1,
              // As the initials, which do not grow with the text.
              textScaler: TextScaler.noScaling,
              style: TextStyle(
                color: theme.colors.textDefault,
                fontFamily: theme.bodyFontFamily,
                fontSize: fontSize,
                fontWeight: OhmyuiTokens.fontWeightBold,
                height: OhmyuiTokens.fontLineHeightNone,
                leadingDistribution: TextLeadingDistribution.even,
                decoration: TextDecoration.none,
              ),
            ),
          ),
        ),
      ),
    );
  }
}
