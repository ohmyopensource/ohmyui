// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file control_colors.dart
// @description Colors that the checkbox, the radio button and the switch share
// when they are on.

import 'dart:ui';

import '../tokens/colors.dart';

/// Color of a control that is on, of the mark inside it and of its focus ring.
typedef ControlColors = ({Color accent, Color mark, Color focus});

/// Colors of a control of the color [set], or gray without a set.
ControlColors controlColorsOf(OhmyuiColors colors, OhmyuiColorSet? set) =>
    set == null
    ? (
        accent: colors.neutral.shade700,
        mark: colors.neutral.shade50,
        focus: colors.borderControlHover,
      )
    : (accent: set.strong, mark: set.onStrong, focus: set.focus);
