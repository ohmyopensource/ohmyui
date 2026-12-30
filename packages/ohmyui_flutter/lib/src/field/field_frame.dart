// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file field_frame.dart
// @description What is around a field: its label above and its message below.

import 'dart:math' as math;

import 'package:flutter/widgets.dart';

import '../theme/theme.dart';
import '../tokens/tokens.dart';
import 'field_texts.dart';

/// Field with its label and its message.
class FieldFrame extends StatelessWidget {
  /// Creates the texts around a field.
  const FieldFrame({
    super.key,
    this.label = '',
    this.required = false,
    this.onLabelPressed,
    this.inset = 0,
    this.fillsWidth = true,
    this.footer,
    required this.child,
  });

  /// Text above the field.
  final String label;

  /// Whether the field is required.
  final bool required;

  /// Called when the label is pressed, to give the focus to the field.
  final VoidCallback? onLabelPressed;

  /// Invisible space above and below the field that is part of its touch area.
  /// The texts are closer to the field by it.
  final double inset;

  /// Whether the field is as wide as its container.
  final bool fillsWidth;

  /// Message below the field.
  final Widget? footer;

  /// The field.
  final Widget child;

  @override
  Widget build(BuildContext context) {
    return Column(
      mainAxisSize: MainAxisSize.min,
      crossAxisAlignment: fillsWidth
          ? CrossAxisAlignment.stretch
          : CrossAxisAlignment.start,
      spacing: math.max(0, OhmyuiTokens.spacing1_5 - inset),
      children: <Widget>[
        if (label != '')
          GestureDetector(
            excludeFromSemantics: true,
            onTap: onLabelPressed,
            child: FieldLabel(
              label,
              required: required,
              style: TextStyle(
                color: OhmyuiTheme.of(context).colors.neutral.shade600,
                fontSize: OhmyuiTokens.fontSizeSm,
                fontWeight: OhmyuiTokens.fontWeightSemibold,
                height: OhmyuiTokens.fontLineHeightTight,
              ),
            ),
          ),
        child,
        ?footer,
      ],
    );
  }
}
