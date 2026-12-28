// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file page_size_select.dart
// @description Choice of the number of items per page of a pagination: a box
// that opens a list of numbers.

import 'package:flutter/widgets.dart';

import '../icons/icons.dart';
import '../theme/theme.dart';
import '../tokens/colors.dart';
import '../tokens/tokens.dart';
import '../utils/animated_surface.dart';
import '../utils/option_menu.dart';

/// Box with a number, which opens the list of the others.
class PageSizeSelect extends StatelessWidget {
  /// Creates a choice between [options].
  const PageSizeSelect({
    super.key,
    required this.label,
    required this.value,
    required this.options,
    required this.fontSize,
    required this.onChanged,
  });

  static const double _borderWidth = 1.5;

  /// Name that screen readers read.
  final String label;

  /// Chosen number.
  final int value;

  /// Numbers to choose from.
  final List<int> options;

  /// Size of the text.
  final double fontSize;

  /// Called with the number that the user chooses. When null, the box does not
  /// respond.
  final ValueChanged<int>? onChanged;

  @override
  Widget build(BuildContext context) {
    return OptionMenu<int>(
      label: label,
      options: <OptionMenuItem<int>>[
        for (final int option in options)
          OptionMenuItem<int>(option, '$option'),
      ],
      value: value,
      fontSize: fontSize,
      onChanged: onChanged,
      builder: _buildBox,
    );
  }

  Widget _buildBox(BuildContext context, String text, bool isActive) {
    final OhmyuiThemeData theme = OhmyuiTheme.of(context);
    final OhmyuiColors colors = theme.colors;
    return AnimatedSurface(
      radius: OhmyuiTokens.radiusSm,
      color: colors.neutral.shade100,
      borderColor: isActive ? colors.primary.strong : colors.borderControl,
      ringColor: isActive
          ? colors.primary.focus
          : colors.primary.focus.withValues(alpha: 0),
      ringWidth: 3,
      ringOffset: 0,
      child: Padding(
        padding: EdgeInsetsDirectional.only(
          start: 0.6 * fontSize + _borderWidth,
          end: 0.5 * fontSize + _borderWidth,
          top: 0.3 * fontSize + _borderWidth,
          bottom: 0.3 * fontSize + _borderWidth,
        ),
        child: Row(
          mainAxisSize: MainAxisSize.min,
          spacing: 1.3 * fontSize - OhmyuiTokens.iconSizeXs,
          children: <Widget>[
            // As wide as the widest number, so that it does not change.
            IndexedStack(
              alignment: AlignmentDirectional.centerStart,
              children: <Widget>[
                for (final int option in <int>{value, ...options})
                  Text(
                    '$option',
                    style: TextStyle(
                      color: colors.neutral.shade600,
                      fontFamily: theme.bodyFontFamily,
                      fontSize: fontSize,
                      fontWeight: OhmyuiTokens.fontWeightSemibold,
                      height: OhmyuiTokens.fontLineHeightTight,
                      leadingDistribution: TextLeadingDistribution.even,
                      decoration: TextDecoration.none,
                    ),
                  ),
              ],
            ),
            Icon(
              OhmyuiIcons.chevronDown,
              size: OhmyuiTokens.iconSizeXs,
              color: colors.textSubtle,
            ),
          ],
        ),
      ),
    );
  }
}
