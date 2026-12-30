// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file speed_dial_action.dart
// @description Action of OhmyuiSpeedDial.

import 'package:flutter/widgets.dart';

/// Action of an `OhmyuiSpeedDial`.
///
/// The actions close before [onPressed].
@immutable
class OhmyuiSpeedDialAction {
  /// Creates an action.
  const OhmyuiSpeedDialAction({
    required this.label,
    required this.icon,
    this.disabled = false,
    required this.onPressed,
  });

  /// Name of the action.
  final String label;

  /// Icon of the action, usually an [Icon]. The speed dial gives it its size
  /// and its color.
  final Widget icon;

  /// Whether the action is disabled. It is also disabled when [onPressed] is
  /// null.
  final bool disabled;

  /// Called when the action is chosen.
  final VoidCallback? onPressed;
}
