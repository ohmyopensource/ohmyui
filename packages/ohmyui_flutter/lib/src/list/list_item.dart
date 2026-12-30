// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file list_item.dart
// @description Row of OhmyuiList, with its avatar or its icon, its texts and
// its badge.

import 'package:flutter/widgets.dart';

import '../avatar/avatar.dart';
import '../badge/badge.dart';
import '../link/link.dart';

/// Avatar at the start of a row of an `OhmyuiList`.
@immutable
class OhmyuiListItemAvatar {
  /// Creates an avatar.
  const OhmyuiListItemAvatar({
    this.image,
    this.name = '',
    this.status = OhmyuiAvatarDotStatus.none,
  });

  /// Image, such as a [NetworkImage] or an [AssetImage].
  final ImageProvider<Object>? image;

  /// Name for the initials. When empty, the title of the row.
  final String name;

  /// Presence that the dot shows. Screen readers read it after the title.
  final OhmyuiAvatarDotStatus status;
}

/// Row of an `OhmyuiList`.
///
/// With an [href] it is a link, with [onPressed] a button.
@immutable
class OhmyuiListItem {
  /// Creates a row.
  const OhmyuiListItem({
    this.id,
    required this.title,
    this.description = '',
    this.meta = '',
    this.icon,
    this.avatar,
    this.badge = '',
    this.badgeVariant,
    this.href = '',
    this.linkMode = OhmyuiLinkMode.internal,
    this.disabled = false,
    this.onPressed,
    this.child,
  });

  /// Key of the row, for the selection and for the current row. When null, the
  /// position of the row, from 0.
  final Object? id;

  /// Title of the row. The user can type its first letters to go to the row.
  final String title;

  /// Text under the title, on two lines at most.
  final String description;

  /// Short text at the end of the row, such as a time.
  final String meta;

  /// Icon in a colored square at the start of the row, usually an [Icon]. The
  /// list gives it its size and its color.
  final Widget? icon;

  /// Avatar at the start of the row, in place of the [icon].
  final OhmyuiListItemAvatar? avatar;

  /// Text of a badge at the end of the row.
  final String badge;

  /// Color of the badge. When null, the one of the list.
  final OhmyuiBadgeVariant? badgeVariant;

  /// Where the row leads: a path of the application, or an address when the
  /// [linkMode] is external.
  final String href;

  /// Whether [href] is a path of the application or an address.
  final OhmyuiLinkMode linkMode;

  /// Whether the row cannot be used.
  final bool disabled;

  /// Called when the row is pressed, also before it opens its [href].
  final VoidCallback? onPressed;

  /// Content of the row, in place of its avatar, its texts and its badge.
  final Widget? child;
}
