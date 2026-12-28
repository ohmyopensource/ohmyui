// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file field_size.dart
// @description Measures that the fields with five sizes share, such as Select
// and NumberInput.

import '../tokens/tokens.dart';
import 'field_box.dart';

/// Size of a field, with its measures.
enum FieldSize {
  /// 28 pixels high.
  xs(
    height: OhmyuiTokens.controlHeightXs,
    fontSize: OhmyuiTokens.fontSizeXs,
    iconSize: OhmyuiTokens.iconSizeXs,
    padding: 0.65,
  ),

  /// 34 pixels high.
  sm(
    height: OhmyuiTokens.controlHeightSm,
    fontSize: OhmyuiTokens.fontSizeSm,
    iconSize: OhmyuiTokens.iconSizeSm,
    padding: 0.75,
  ),

  /// 42 pixels high.
  md(
    height: OhmyuiTokens.controlHeightMd,
    fontSize: OhmyuiTokens.fontSizeMd,
    iconSize: OhmyuiTokens.iconSizeMd,
    padding: 0.9,
  ),

  /// 52 pixels high.
  lg(
    height: OhmyuiTokens.controlHeightLg,
    fontSize: OhmyuiTokens.fontSizeLg,
    iconSize: OhmyuiTokens.iconSizeLg,
    padding: 1,
  ),

  /// 56 pixels high.
  xl(
    height: 56,
    fontSize: OhmyuiTokens.fontSizeXl,
    iconSize: OhmyuiTokens.iconSizeXl,
    padding: 1,
  );

  const FieldSize({
    required this.height,
    required this.fontSize,
    required this.iconSize,
    required this._padding,
  });

  /// Height of the box.
  final double height;

  /// Size of the text.
  final double fontSize;

  /// Size of the icons.
  final double iconSize;

  /// Space at the ends of the box, as a part of the size of the text.
  final double _padding;

  /// Space at the ends of the box, with the border.
  double get paddingX => _padding * fontSize + FieldBox.borderWidth;

  /// Space between the text and the icons.
  double get gap => 0.4 * fontSize;
}
