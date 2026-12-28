// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file checkbox.dart
// @description OhmyuiCheckbox: a checkbox with a label, a description and an
// error message, in eight color variants and four sizes, also indeterminate.

import 'dart:math' as math;

import 'package:flutter/semantics.dart';
import 'package:flutter/widgets.dart';

import '../field/field_texts.dart';
import '../field/fieldset.dart';
import '../icons/icons.dart';
import '../theme/theme.dart';
import '../tokens/colors.dart';
import '../tokens/tokens.dart';
import '../utils/animated_surface.dart';
import '../utils/pressable.dart';

/// Color of an [OhmyuiCheckbox] when it is checked or indeterminate.
enum OhmyuiCheckboxVariant {
  /// Primary color.
  primary,

  /// Secondary color.
  secondary,

  /// Tertiary color.
  tertiary,

  /// Success color.
  success,

  /// Warning color.
  warning,

  /// Error color.
  error,

  /// Info color.
  info,

  /// Gray.
  neutral,
}

/// Size of an [OhmyuiCheckbox].
enum OhmyuiCheckboxSize {
  /// Box of 14 pixels.
  xs,

  /// Box of 16 pixels.
  sm,

  /// Box of 18 pixels.
  md,

  /// Box of 20 pixels.
  lg,
}

/// Side of the box where the label of an [OhmyuiCheckbox] is.
enum OhmyuiCheckboxLabelPosition {
  /// Before the box: on the left where the text goes from left to right.
  start,

  /// After the box.
  end,
}

/// Checkbox with a label.
///
/// The application keeps the state: [onChanged] gets the new one, and the
/// checkbox shows it when it is built again with it.
///
/// ```dart
/// OhmyuiCheckbox(
///   label: 'Send me the news',
///   checked: news,
///   onChanged: (bool checked) => setState(() => news = checked),
/// )
/// ```
class OhmyuiCheckbox extends StatelessWidget {
  /// Creates a checkbox.
  const OhmyuiCheckbox({
    super.key,
    this.label = '',
    this.description = '',
    required this.checked,
    this.indeterminate = false,
    this.variant = OhmyuiCheckboxVariant.primary,
    this.size = OhmyuiCheckboxSize.md,
    this.labelPosition = OhmyuiCheckboxLabelPosition.end,
    this.required = false,
    this.disabled = false,
    this.error = false,
    this.errorMessage = '',
    this.semanticLabel = '',
    this.focusNode,
    this.autofocus = false,
    required this.onChanged,
  }) : assert(
         label != '' || semanticLabel != '',
         'A checkbox without a label needs a semanticLabel.',
       );

  static const double _borderWidth = 1.5;
  static const double _labelGap = 0.6 * OhmyuiTokens.typescaleBodySizeMax;
  static const double _messageGap = 0.35 * OhmyuiTokens.typescaleBodySizeMax;

  /// Text next to the box.
  final String label;

  /// Help text below the label.
  final String description;

  /// Whether the checkbox is checked.
  final bool checked;

  /// Whether the checkbox is indeterminate, as one that selects all when only
  /// some options are checked. It changes only the look.
  final bool indeterminate;

  /// Color of the box when it is checked or indeterminate.
  final OhmyuiCheckboxVariant variant;

  /// Size of the checkbox.
  final OhmyuiCheckboxSize size;

  /// Side of the box where the label is.
  final OhmyuiCheckboxLabelPosition labelPosition;

  /// Whether the checkbox is required.
  final bool required;

  /// Whether the checkbox is disabled. It is also disabled when [onChanged] is
  /// null or its group is disabled.
  final bool disabled;

  /// Whether the checkbox shows the error state.
  final bool error;

  /// Message below the checkbox in the error state.
  final String errorMessage;

  /// Name that screen readers read. When empty, the label.
  final String semanticLabel;

  /// Focus of the checkbox.
  final FocusNode? focusNode;

  /// Whether the checkbox takes the focus when it appears.
  final bool autofocus;

  /// Called with the new state when the user presses the checkbox.
  final ValueChanged<bool>? onChanged;

  bool get _isFilled => checked || indeterminate;

  @override
  Widget build(BuildContext context) {
    final OhmyuiColors colors = OhmyuiTheme.of(context).colors;
    final bool isDisabled =
        disabled || onChanged == null || FieldsetScope.disabledOf(context);
    final (double boxSize, _, _) = _metrics;

    return Column(
      mainAxisSize: MainAxisSize.min,
      crossAxisAlignment: CrossAxisAlignment.start,
      spacing: _messageGap,
      children: <Widget>[
        Pressable(
          label: semanticLabel != '' ? semanticLabel : label,
          semantics: SemanticsProperties(
            checked: checked && !indeterminate,
            mixed: indeterminate,
            hint: description,
            isRequired: required,
            validationResult: error
                ? SemanticsValidationResult.invalid
                : SemanticsValidationResult.none,
          ),
          onPressed: isDisabled
              ? null
              : (Offset? position) => onChanged!(!checked),
          focusNode: focusNode,
          autofocus: autofocus,
          builder: (BuildContext context, Set<WidgetState> states) {
            return Column(
              mainAxisSize: MainAxisSize.min,
              crossAxisAlignment: CrossAxisAlignment.start,
              spacing: _messageGap,
              children: <Widget>[
                Opacity(
                  opacity: isDisabled ? 0.6 : 1,
                  child: _control(context, colors, states),
                ),
                if (description != '')
                  Padding(
                    padding: _besideBox(boxSize),
                    child: FieldMessage(description, color: colors.textMuted),
                  ),
              ],
            );
          },
        ),
        if (error && errorMessage != '')
          Padding(
            padding: _besideBox(boxSize),
            child: FieldMessage(
              errorMessage,
              color: colors.error.strong,
              isAlert: true,
            ),
          ),
      ],
    );
  }

  /// Space that keeps a text below the label, not below the box.
  EdgeInsetsGeometry _besideBox(double boxSize) {
    final double space = label == '' ? 0 : boxSize + _labelGap;
    return switch (labelPosition) {
      OhmyuiCheckboxLabelPosition.start => EdgeInsetsDirectional.only(
        end: space,
      ),
      OhmyuiCheckboxLabelPosition.end => EdgeInsetsDirectional.only(
        start: space,
      ),
    };
  }

  /// The box and the label.
  Widget _control(
    BuildContext context,
    OhmyuiColors colors,
    Set<WidgetState> states,
  ) {
    final (double boxSize, _, double fontSize) = _metrics;
    // The box is in the center of the first line of the label.
    final double line =
        MediaQuery.textScalerOf(context).scale(fontSize) *
        OhmyuiTokens.fontLineHeightSnug;
    final Widget box = SizedBox(
      height: label == '' ? boxSize : math.max(boxSize, line),
      child: Center(widthFactor: 1, child: _box(colors, states)),
    );
    if (label == '') return box;
    final Widget text = Flexible(
      child: FieldLabel(
        label,
        required: required,
        style: TextStyle(
          color: colors.textDefault,
          fontSize: fontSize,
          fontWeight: OhmyuiTokens.fontWeightRegular,
          height: OhmyuiTokens.fontLineHeightSnug,
        ),
      ),
    );
    return Row(
      mainAxisSize: MainAxisSize.min,
      crossAxisAlignment: CrossAxisAlignment.start,
      spacing: _labelGap,
      children: switch (labelPosition) {
        OhmyuiCheckboxLabelPosition.start => <Widget>[text, box],
        OhmyuiCheckboxLabelPosition.end => <Widget>[box, text],
      },
    );
  }

  Widget _box(OhmyuiColors colors, Set<WidgetState> states) {
    final (double boxSize, double iconSize, _) = _metrics;
    final (Color accent, Color mark, Color focus) = _lookOf(colors);
    final bool isActive =
        states.contains(WidgetState.hovered) ||
        states.contains(WidgetState.pressed);
    return AnimatedSurface(
      radius: OhmyuiTokens.radiusSm,
      color: accent.withValues(alpha: _isFilled ? accent.a : 0),
      borderColor: _isFilled || error
          ? accent
          : isActive
          ? colors.borderControlHover
          : colors.borderControl,
      borderWidth: _borderWidth,
      ringColor: states.contains(WidgetState.focused)
          ? focus
          : focus.withValues(alpha: 0),
      ringWidth: OhmyuiTokens.borderWidthSm,
      ringOffset: OhmyuiTokens.spacing0_5,
      child: SizedBox.square(
        dimension: boxSize,
        child: _isFilled
            ? Center(
                child: Icon(
                  indeterminate ? OhmyuiIcons.minus : OhmyuiIcons.check,
                  size: iconSize,
                  color: mark,
                ),
              )
            : null,
      ),
    );
  }

  /// Size of the box, of its icon and of the label.
  (double, double, double) get _metrics => switch (size) {
    OhmyuiCheckboxSize.xs => (
      OhmyuiTokens.spacing3_5,
      OhmyuiTokens.iconSize2xs,
      OhmyuiTokens.fontSizeXs,
    ),
    OhmyuiCheckboxSize.sm => (
      OhmyuiTokens.spacing4,
      OhmyuiTokens.iconSizeXs,
      OhmyuiTokens.fontSizeSm,
    ),
    OhmyuiCheckboxSize.md => (
      18,
      OhmyuiTokens.iconSizeSm,
      OhmyuiTokens.fontSizeMd,
    ),
    OhmyuiCheckboxSize.lg => (
      OhmyuiTokens.spacing5,
      OhmyuiTokens.iconSizeMd,
      OhmyuiTokens.fontSizeLg,
    ),
  };

  /// Color of the box, of its icon and of the focus ring. The error state wins
  /// over the variant.
  (Color, Color, Color) _lookOf(OhmyuiColors colors) {
    final OhmyuiColorSet? set = error
        ? colors.error
        : switch (variant) {
            OhmyuiCheckboxVariant.primary => colors.primary,
            OhmyuiCheckboxVariant.secondary => colors.secondary,
            OhmyuiCheckboxVariant.tertiary => colors.tertiary,
            OhmyuiCheckboxVariant.success => colors.success,
            OhmyuiCheckboxVariant.warning => colors.warning,
            OhmyuiCheckboxVariant.error => colors.error,
            OhmyuiCheckboxVariant.info => colors.info,
            OhmyuiCheckboxVariant.neutral => null,
          };
    return set == null
        ? (
            colors.neutral.shade700,
            colors.neutral.shade50,
            colors.borderControlHover,
          )
        : (set.strong, set.onStrong, set.focus);
  }
}
