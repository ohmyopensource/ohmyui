// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file card_team.dart
// @description OhmyuiCardTeam: a card for a member of a team, with the avatar,
// the name, the role and a description.

import 'package:flutter/widgets.dart';

import '../avatar/avatar.dart';
import '../theme/theme.dart';
import '../tokens/tokens.dart';
import 'card.dart';
import 'card_parts.dart';

/// Member of a team that an [OhmyuiCardTeam] shows.
@immutable
class OhmyuiCardTeamMember {
  /// Creates a member.
  const OhmyuiCardTeamMember({
    required this.name,
    required this.role,
    this.image,
  });

  /// Name of the member, also the source of the initials of the avatar.
  final String name;

  /// Role of the member in the team.
  final String role;

  /// Image of the avatar.
  final ImageProvider<Object>? image;
}

/// Card for a member of a team.
///
/// ```dart
/// const OhmyuiCardTeam(
///   member: .new(name: 'Grace Hopper', role: 'Compiler engineer'),
///   description: 'She wrote the first compiler.',
/// )
/// ```
class OhmyuiCardTeam extends StatelessWidget {
  /// Creates a card.
  const OhmyuiCardTeam({
    super.key,
    required this.member,
    this.description = '',
    this.padding = OhmyuiCardPadding.md,
    this.shadow = OhmyuiCardShadow.md,
    this.bordered = true,
    this.hoverable = false,
    this.child,
  });

  /// Member of the team.
  final OhmyuiCardTeamMember member;

  /// Text below the name and the role.
  final String description;

  /// Space around the content.
  final OhmyuiCardPadding padding;

  /// Shadow.
  final OhmyuiCardShadow shadow;

  /// Whether the card has a border.
  final bool bordered;

  /// Whether the card rises under the mouse.
  final bool hoverable;

  /// Content below the description.
  final Widget? child;

  @override
  Widget build(BuildContext context) {
    final Color muted = OhmyuiTheme.of(context).colors.textMuted;
    return OhmyuiCard(
      padding: padding,
      shadow: shadow,
      bordered: bordered,
      hoverable: hoverable,
      child: Column(
        mainAxisSize: MainAxisSize.min,
        crossAxisAlignment: CrossAxisAlignment.start,
        spacing: OhmyuiTokens.spacing4,
        children: <Widget>[
          Row(
            mainAxisSize: MainAxisSize.min,
            spacing: OhmyuiTokens.spacing3_5,
            children: <Widget>[
              // The name is next to it.
              ExcludeSemantics(
                child: OhmyuiAvatar(name: member.name, image: member.image),
              ),
              Flexible(
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  crossAxisAlignment: CrossAxisAlignment.start,
                  spacing: OhmyuiTokens.spacing0_5,
                  children: <Widget>[
                    CardText(
                      member.name,
                      size: OhmyuiTokens.fontSizeMd,
                      weight: OhmyuiTokens.fontWeightBold,
                    ),
                    CardText(
                      member.role,
                      size: OhmyuiTokens.fontSizeSm,
                      color: muted,
                    ),
                  ],
                ),
              ),
            ],
          ),
          if (description != '')
            CardText(
              description,
              size: OhmyuiTokens.fontSizeSm,
              height: OhmyuiTokens.fontLineHeightRelaxed,
              color: muted,
            ),
          ?child,
        ],
      ),
    );
  }
}
