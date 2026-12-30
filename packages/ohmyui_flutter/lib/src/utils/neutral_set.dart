// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file neutral_set.dart
// @description Neutral colors of the widgets whose variants are the colors of
// the theme and a gray one.

import '../tokens/colors.dart';

/// Neutral colors, in place of the ones of a color of the theme.
OhmyuiColorSet neutralSetOf(OhmyuiColors colors) {
  final OhmyuiNeutralColors neutral = colors.neutral;
  return OhmyuiColorSet(
    shade50: neutral.shade50,
    shade100: neutral.shade100,
    shade200: neutral.shade200,
    shade300: neutral.shade300,
    shade400: neutral.shade400,
    shade500: neutral.shade500,
    shade600: neutral.shade600,
    shade700: neutral.shade700,
    shade800: neutral.shade800,
    shade900: neutral.shade900,
    light: neutral.shade300,
    dark: neutral.shade300,
    strong: colors.textDefault,
    onStrong: colors.surfaceDefault,
    text: colors.textDefault,
    shadow: colors.ghostShadow,
    focus: colors.ghostFocus,
  );
}
