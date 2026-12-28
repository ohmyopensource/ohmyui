// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file checkbox_group.dart
// @description OhmyuiCheckboxGroup: related checkboxes under a common label,
// with a description and an error message, one below the other or side by side.

import 'package:flutter/widgets.dart';

import '../field/field_texts.dart';
import '../field/fieldset.dart';
import '../theme/theme.dart';
import '../tokens/colors.dart';
import '../tokens/tokens.dart';
import '../utils/touch_target.dart';

/// Group of checkboxes with a common label.
///
/// ```dart
/// OhmyuiCheckboxGroup(
///   label: 'Notifications',
///   children: <Widget>[
///     OhmyuiCheckbox(label: 'Email', checked: email, onChanged: setEmail),
///     OhmyuiCheckbox(label: 'SMS', checked: sms, onChanged: setSms),
///   ],
/// )
/// ```
class OhmyuiCheckboxGroup extends StatelessWidget {
  /// Creates a group of checkboxes.
  const OhmyuiCheckboxGroup({
    super.key,
    this.label = '',
    this.description = '',
    this.orientation = Axis.vertical,
    this.required = false,
    this.disabled = false,
    this.error = false,
    this.errorMessage = '',
    required this.children,
  });

  static const double _em = OhmyuiTokens.typescaleBodySizeMax;

  /// Text above the checkboxes, also the name of the group.
  final String label;

  /// Help text below the label.
  final String description;

  /// Whether the checkboxes are one below the other or side by side.
  final Axis orientation;

  /// Whether the user has to choose something in the group.
  final bool required;

  /// Whether every checkbox of the group is disabled.
  final bool disabled;

  /// Whether the group shows the error state.
  final bool error;

  /// Message below the checkboxes in the error state.
  final String errorMessage;

  /// Checkboxes of the group.
  final List<Widget> children;

  @override
  Widget build(BuildContext context) {
    final OhmyuiColors colors = OhmyuiTheme.of(context).colors;
    return Semantics(
      container: true,
      explicitChildNodes: true,
      label: label,
      child: FieldsetScope(
        disabled: disabled || FieldsetScope.disabledOf(context),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          spacing: 0.6 * _em,
          children: <Widget>[
            if (label != '')
              FieldLabel(
                label,
                required: required,
                style: TextStyle(
                  color: colors.textDefault,
                  fontSize: OhmyuiTokens.fontSizeMd,
                  fontWeight: OhmyuiTokens.fontWeightSemibold,
                ),
              ),
            if (description != '')
              FieldMessage(description, color: colors.textMuted),
            switch (orientation) {
              Axis.vertical => Column(
                mainAxisSize: MainAxisSize.min,
                crossAxisAlignment: CrossAxisAlignment.start,
                spacing: 0.5 * _em,
                children: children,
              ),
              Axis.horizontal => Wrap(
                spacing: 1.25 * _em,
                // On a phone the touch areas already keep the rows apart.
                runSpacing: (isTouchPlatform ? 0.5 : 1.25) * _em,
                children: children,
              ),
            },
            if (error && errorMessage != '')
              FieldMessage(
                errorMessage,
                color: colors.error.strong,
                isAlert: true,
              ),
          ],
        ),
      ),
    );
  }
}
