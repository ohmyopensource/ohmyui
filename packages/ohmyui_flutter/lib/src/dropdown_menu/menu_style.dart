// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file menu_style.dart
// @description Colors and text size that OhmyuiDropdownMenu and
// OhmyuiContextMenu share.

import '../tokens/colors.dart';
import '../tokens/tokens.dart';
import '../utils/neutral_set.dart';
import 'menu_options.dart';

/// Colors of a [variant].
OhmyuiColorSet menuColorsOf(
  OhmyuiColors colors,
  OhmyuiDropdownMenuVariant variant,
) => switch (variant) {
  OhmyuiDropdownMenuVariant.primary => colors.primary,
  OhmyuiDropdownMenuVariant.secondary => colors.secondary,
  OhmyuiDropdownMenuVariant.tertiary => colors.tertiary,
  OhmyuiDropdownMenuVariant.success => colors.success,
  OhmyuiDropdownMenuVariant.warning => colors.warning,
  OhmyuiDropdownMenuVariant.error => colors.error,
  OhmyuiDropdownMenuVariant.info => colors.info,
  OhmyuiDropdownMenuVariant.neutral => neutralSetOf(colors),
};

/// Size of the text of the items, in pixels.
double menuFontSizeOf(OhmyuiDropdownMenuSize size) => switch (size) {
  OhmyuiDropdownMenuSize.xs => OhmyuiTokens.fontSizeXs,
  OhmyuiDropdownMenuSize.sm => OhmyuiTokens.fontSizeSm,
  OhmyuiDropdownMenuSize.md => OhmyuiTokens.fontSizeMd,
  OhmyuiDropdownMenuSize.lg => OhmyuiTokens.fontSizeLg,
};
