// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file table_sort_button.dart
// @description Header of a table that sorts its rows, with an arrow that shows
// the direction.

import 'package:flutter/semantics.dart';
import 'package:flutter/widgets.dart';

import '../icons/icons.dart';
import '../theme/theme.dart';
import '../tokens/colors.dart';
import '../tokens/tokens.dart';
import '../utils/css_paint.dart';
import '../utils/pressable.dart';
import '../utils/touch_target.dart';

/// Button of the header of a column.
class TableSortButton extends StatelessWidget {
  /// Creates a button.
  const TableSortButton({
    super.key,
    required this.label,
    required this.isDescending,
    required this.status,
    required this.color,
    required this.fontSize,
    required this.iconSize,
    required this.alignment,
    required this.onPressed,
  });

  /// Space around the text on one side, as a part of its size.
  static const double paddingX = 0.375;

  /// Space above the text, as a part of its size.
  static const double paddingY = 0.25;

  /// Name of the column.
  final String label;

  /// Whether the column sorts the rows from the last value to the first one, or
  /// null when it does not sort them.
  final bool? isDescending;

  /// What screen readers read when it changes, such as the new sort.
  final String status;

  /// Colors of the table.
  final OhmyuiColorSet color;

  /// Size of the text.
  final double fontSize;

  /// Size of the arrow.
  final double iconSize;

  /// Place of the text in the area for the fingers.
  final AlignmentGeometry alignment;

  /// Called when the button is pressed. When null, it does not respond.
  final VoidCallback? onPressed;

  @override
  Widget build(BuildContext context) {
    final VoidCallback? onPressed = this.onPressed;
    return Pressable(
      label: label,
      value: status,
      semantics: SemanticsProperties(
        button: true,
        liveRegion: status != '' ? true : null,
      ),
      // The area for the fingers does not move the text to its center.
      enlarged: false,
      onPressed: onPressed == null ? null : (Offset? position) => onPressed(),
      builder: (BuildContext context, Set<WidgetState> states) =>
          ConstrainedBox(
            constraints: BoxConstraints(
              minWidth: touchTargetSize,
              minHeight: touchTargetSize,
            ),
            child: Align(
              alignment: alignment,
              widthFactor: 1,
              heightFactor: 1,
              child: CustomPaint(
                painter: SurfacePainter(
                  radius: OhmyuiTokens.radiusSm,
                  ringColor: states.contains(WidgetState.focused)
                      ? color.focus
                      : null,
                  ringOffset: 0,
                ),
                child: Padding(
                  padding: EdgeInsets.symmetric(
                    vertical: paddingY * fontSize,
                    horizontal: paddingX * fontSize,
                  ),
                  child: _content(context),
                ),
              ),
            ),
          ),
    );
  }

  Widget _content(BuildContext context) => Row(
    mainAxisSize: MainAxisSize.min,
    spacing: 0.375 * fontSize,
    children: <Widget>[
      Text(label, softWrap: false),
      Icon(
        switch (isDescending) {
          null => OhmyuiIcons.arrowUpDown,
          false => OhmyuiIcons.arrowUp,
          true => OhmyuiIcons.arrowDown,
        },
        size: iconSize,
        color: isDescending == null
            ? OhmyuiTheme.of(context).colors.textSubtle
            : color.strong,
      ),
    ],
  );
}
