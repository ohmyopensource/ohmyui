// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file message_style.dart
// @description Colors and measures of the parts of a message.

import 'package:flutter/widgets.dart';

import '../avatar/avatar.dart';

/// Colors of the parts of a message.
typedef MessageColors = ({
  Color text,
  Color subtle,
  Color accent,
  Color strong,
  Color focus,
  double hover,
});

/// Measures of a message.
typedef MessageMetrics = ({
  double text,
  double small,
  double paddingX,
  double paddingY,
  double avatarBox,
  OhmyuiAvatarSize avatar,
  double tile,
  double icon,
  double status,
  double mediaWidth,
  double mediaHeight,
});

/// Background of a part of a message that can be pressed, in its [states].
Color? pressedLayerOf(MessageColors colors, Set<WidgetState> states) =>
    states.contains(WidgetState.hovered) || states.contains(WidgetState.pressed)
    ? colors.accent.withValues(alpha: colors.accent.a * colors.hover)
    : null;
