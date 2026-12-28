// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file menu_options.dart
// @description Colors and sizes of OhmyuiDropdownMenu and OhmyuiContextMenu.

/// Color of the highlighted item, of the checks and of the focus of a menu, such
/// as an `OhmyuiDropdownMenu` or an `OhmyuiContextMenu`.
enum OhmyuiDropdownMenuVariant {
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

/// Size of the text of a menu.
enum OhmyuiDropdownMenuSize {
  /// 11 pixels.
  xs,

  /// 13 pixels.
  sm,

  /// 15 pixels.
  md,

  /// 17 pixels.
  lg,
}
