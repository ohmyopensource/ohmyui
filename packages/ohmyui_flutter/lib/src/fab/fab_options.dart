// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file fab_options.dart
// @description Colors, sizes and places of OhmyuiFab and OhmyuiSpeedDial.

/// Color of an `OhmyuiFab`, or of an `OhmyuiSpeedDial`.
enum OhmyuiFabVariant {
  /// Primary color.
  primary,

  /// Secondary color.
  secondary,

  /// Tertiary color.
  tertiary,

  /// Success color.
  success,

  /// Warning color.
  warning,

  /// Error color.
  error,

  /// Info color.
  info,

  /// The color of the surfaces, with a border.
  neutral,
}

/// Size of an `OhmyuiFab`, or of the button of an `OhmyuiSpeedDial`.
enum OhmyuiFabSize {
  /// 40 pixels.
  sm,

  /// 56 pixels.
  md,

  /// 64 pixels.
  lg,
}

/// Place of an `OhmyuiFab`, or of an `OhmyuiSpeedDial`.
///
/// In a corner, the button goes in a `Stack` above the page. It stays away from
/// the parts of the screen that the device covers, and from the keyboard of a
/// phone. In a `Scaffold`, which has its own place for it, the button is
/// [inline].
enum OhmyuiFabPlacement {
  /// Where the button is, in the content of the page.
  inline,

  /// At the bottom, on the side where the lines end.
  bottomEnd,

  /// At the bottom, on the side where the lines start.
  bottomStart,

  /// At the top, on the side where the lines end.
  topEnd,

  /// At the top, on the side where the lines start.
  topStart,
}
