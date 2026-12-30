// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file palette_options.dart
// @description Colors, sizes and filters of OhmyuiCommandPalette.

/// Color of the highlighted command and of the focus of an
/// `OhmyuiCommandPalette`.
enum OhmyuiCommandPaletteVariant {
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

  /// Gray.
  neutral,
}

/// Size of an `OhmyuiCommandPalette`, which is never wider than the screen.
enum OhmyuiCommandPaletteSize {
  /// 480 pixels wide.
  sm,

  /// 640 pixels wide.
  md,

  /// 800 pixels wide.
  lg,
}

/// How the text that the user types filters the commands of an
/// `OhmyuiCommandPalette`.
enum OhmyuiCommandPaletteFilter {
  /// The palette finds the commands and shows the best ones first.
  contains,

  /// The application gives the commands already filtered, as from a server.
  none,
}
