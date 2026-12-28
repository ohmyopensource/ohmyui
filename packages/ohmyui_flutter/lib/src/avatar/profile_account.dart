// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file profile_account.dart
// @description What OhmyuiAvatarProfilePanel shows: the accounts, the actions
// and the side where they are.

import 'package:flutter/widgets.dart';

import '../badge/badge.dart';
import 'avatar.dart';

/// Alignment of the panel of an `OhmyuiAvatarProfilePanel`, or of its content.
enum OhmyuiProfilePanelAlign {
  /// At the start, or at the top for a panel next to the avatar.
  start,

  /// In the center.
  center,

  /// At the end, or at the bottom for a panel next to the avatar.
  end,
}

/// Account of an `OhmyuiAvatarProfilePanel`.
@immutable
class OhmyuiProfileAccount {
  /// Creates an account.
  const OhmyuiProfileAccount({
    required this.id,
    required this.name,
    this.email = '',
    this.description = '',
    this.caption = '',
    this.image,
    this.variant = OhmyuiAvatarVariant.primary,
    this.presence = OhmyuiAvatarDotStatus.none,
    this.badge = '',
    this.badgeVariant = OhmyuiBadgeVariant.neutral,
    this.current = false,
  });

  /// Identifier, different for each account.
  final String id;

  /// Name of the person or of the entity.
  final String name;

  /// Text below the name, usually the email address.
  final String email;

  /// Text below the email, such as a role or a team.
  final String description;

  /// Short context, such as the organization.
  final String caption;

  /// Image of the avatar. Without it, the initials of the name.
  final ImageProvider<Object>? image;

  /// Color of the avatar and of its ring.
  final OhmyuiAvatarVariant variant;

  /// Presence that the dot of the avatar shows.
  final OhmyuiAvatarDotStatus presence;

  /// Short label next to the account, such as a plan.
  final String badge;

  /// Color of the [badge].
  final OhmyuiBadgeVariant badgeVariant;

  /// Whether the account is the one in use. When none is, the first one.
  final bool current;
}

/// Action of an `OhmyuiAvatarProfilePanel`, in addition to its own ones.
@immutable
class OhmyuiProfileAction {
  /// Creates an action.
  const OhmyuiProfileAction({
    required this.label,
    this.icon,
    this.danger = false,
    required this.onPressed,
  });

  /// Text of the action.
  final String label;

  /// Icon next to the text, usually an [Icon]. The panel gives it its size and
  /// its color.
  final Widget? icon;

  /// Whether the action is destructive.
  final bool danger;

  /// Called when the action is pressed. When null, the action is disabled.
  final VoidCallback? onPressed;
}
