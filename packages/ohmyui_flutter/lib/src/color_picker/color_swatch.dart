// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file color_swatch.dart
// @description Suggested color of OhmyuiColorPicker.

import 'package:flutter/widgets.dart';

/// Suggested color of an `OhmyuiColorPicker`.
@immutable
class OhmyuiColorSwatch {
  /// Creates a suggested color.
  const OhmyuiColorSwatch(this.color, {this.label = ''});

  /// The color.
  final Color color;

  /// Name that screen readers read. When empty, the written color.
  final String label;
}
