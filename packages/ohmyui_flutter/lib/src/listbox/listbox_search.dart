// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file listbox_search.dart
// @description Search field above the options of a list.

import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';

import '../editing/text_editor.dart';
import '../icons/icons.dart';
import '../theme/theme.dart';
import '../tokens/colors.dart';
import '../tokens/tokens.dart';
import '../utils/motion.dart';
import '../utils/touch_target.dart';

/// Field that searches the options of a list.
class ListboxSearch extends StatelessWidget {
  /// Creates a field.
  const ListboxSearch({
    super.key,
    required this.controller,
    required this.focusNode,
    required this.label,
    required this.placeholder,
    required this.accent,
    required this.fontSize,
    required this.iconSize,
    required this.onChanged,
    required this.onSubmitted,
  });

  /// Text of the search.
  final TextEditingController controller;

  /// Focus of the field.
  final FocusNode focusNode;

  /// Name that screen readers read.
  final String label;

  /// Text shown in the empty field.
  final String placeholder;

  /// Color of the cursor, and of the line below the field with the focus.
  final Color accent;

  /// Size of the text.
  final double fontSize;

  /// Size of the icon.
  final double iconSize;

  /// Called with the text when the user changes it.
  final ValueChanged<String> onChanged;

  /// Called with the text when the user confirms it.
  final ValueChanged<String> onSubmitted;

  @override
  Widget build(BuildContext context) {
    final OhmyuiThemeData theme = OhmyuiTheme.of(context);
    final OhmyuiNeutralColors neutral = theme.colors.neutral;
    return ListenableBuilder(
      listenable: focusNode,
      builder: (BuildContext context, Widget? child) => AnimatedContainer(
        duration: reducesMotionOf(context)
            ? Duration.zero
            : OhmyuiTokens.transitionDurationFast,
        curve: OhmyuiTokens.transitionEasingEaseInOut,
        decoration: BoxDecoration(
          border: Border(
            bottom: BorderSide(
              color: focusNode.hasFocus
                  ? accent
                  : theme.isDark
                  ? neutral.shade300
                  : neutral.shade200,
            ),
          ),
        ),
        child: child,
      ),
      child: TextEditor(
        controller: controller,
        focusNode: focusNode,
        style: TextStyle(
          color: neutral.shade800,
          fontFamily: theme.bodyFontFamily,
          fontSize: fontSize,
          fontWeight: OhmyuiTokens.fontWeightRegular,
          height: OhmyuiTokens.fontLineHeightNormal,
          leadingDistribution: TextLeadingDistribution.even,
        ),
        accent: accent,
        placeholder: placeholder,
        semanticLabel: label,
        corrected: false,
        inputAction: TextInputAction.search,
        onChanged: onChanged,
        onSubmitted: onSubmitted,
        builder: (BuildContext context, Widget text) => ConstrainedBox(
          constraints: BoxConstraints(minHeight: touchTargetSize),
          child: Padding(
            padding: EdgeInsets.symmetric(
              vertical: 0.65 * fontSize,
              horizontal: 0.75 * fontSize,
            ),
            child: Row(
              spacing: 0.5 * fontSize,
              children: <Widget>[
                Icon(
                  OhmyuiIcons.search,
                  size: iconSize,
                  color: theme.colors.textSubtle,
                ),
                Expanded(child: text),
              ],
            ),
          ),
        ),
      ),
    );
  }
}
