// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file field_feedback.dart
// @description Message below a field: the error, the success or the help, in
// this order.

import 'package:flutter/widgets.dart';

import '../theme/theme.dart';
import '../tokens/colors.dart';
import '../tokens/tokens.dart';
import 'field_box.dart';
import 'field_texts.dart';

/// Shows the message of the state of a field, or its help.
class FieldFeedback extends StatelessWidget {
  /// Creates a message.
  const FieldFeedback({
    super.key,
    required this.hint,
    required this.errorMessage,
    required this.successMessage,
    this.hintColor,
  });

  /// Help, shown without other messages.
  final String hint;

  /// Error, which screen readers read as soon as it appears.
  final String errorMessage;

  /// Success, shown without an error.
  final String successMessage;

  /// Color of the [hint]. When null, the muted one of the texts.
  final Color? hintColor;

  /// Whether there is something to show.
  bool get isNotEmpty =>
      hint != '' || errorMessage != '' || successMessage != '';

  @override
  Widget build(BuildContext context) {
    final OhmyuiColors colors = OhmyuiTheme.of(context).colors;
    return switch (FieldStatus.of(
      errorMessage: errorMessage,
      successMessage: successMessage,
    )) {
      FieldStatus.none => FieldMessage(
        hint,
        color: hintColor ?? colors.textMuted,
      ),
      FieldStatus.success => FieldMessage(
        successMessage,
        color: colors.success.strong,
        weight: OhmyuiTokens.fontWeightMedium,
      ),
      FieldStatus.error => FieldMessage(
        errorMessage,
        color: colors.error.strong,
        weight: OhmyuiTokens.fontWeightMedium,
        isAlert: true,
      ),
    };
  }
}
