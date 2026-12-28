// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file field_texts.dart
// @description Texts around a field: the label with the mark of a required
// field, and the message below it.

import 'package:flutter/widgets.dart';

import '../theme/theme.dart';
import '../tokens/tokens.dart';

/// Label of a field or of a group, with a red asterisk when it is required.
///
/// Screen readers do not read it here: the field has the same name.
class FieldLabel extends StatelessWidget {
  /// Creates a label.
  const FieldLabel(
    this.text, {
    super.key,
    required this.required,
    required this.style,
  });

  /// Text of the label.
  final String text;

  /// Whether the field is required.
  final bool required;

  /// Style of the text.
  final TextStyle style;

  @override
  Widget build(BuildContext context) {
    final OhmyuiThemeData theme = OhmyuiTheme.of(context);
    return ExcludeSemantics(
      child: Text.rich(
        TextSpan(
          text: text,
          children: <InlineSpan>[
            if (required)
              TextSpan(
                text: ' *',
                style: TextStyle(color: theme.colors.error.strong),
              ),
          ],
        ),
        style: TextStyle(
          fontFamily: theme.bodyFontFamily,
          leadingDistribution: TextLeadingDistribution.even,
          decoration: TextDecoration.none,
        ).merge(style),
      ),
    );
  }
}

/// Message below a field, or the description of a group.
class FieldMessage extends StatelessWidget {
  /// Creates a message.
  const FieldMessage(
    this.text, {
    super.key,
    required this.color,
    this.weight = OhmyuiTokens.fontWeightRegular,
    this.isAlert = false,
  });

  /// Text of the message.
  final String text;

  /// Color of the text.
  final Color color;

  /// Weight of the text.
  final FontWeight weight;

  /// Whether screen readers read the message as soon as it appears.
  final bool isAlert;

  @override
  Widget build(BuildContext context) {
    return Semantics(
      container: true,
      liveRegion: isAlert,
      child: Text(
        text,
        style: TextStyle(
          color: color,
          fontFamily: OhmyuiTheme.of(context).bodyFontFamily,
          fontSize: OhmyuiTokens.fontSizeSm,
          fontWeight: weight,
          height: OhmyuiTokens.fontLineHeightSnug,
          leadingDistribution: TextLeadingDistribution.even,
          decoration: TextDecoration.none,
        ),
      ),
    );
  }
}
