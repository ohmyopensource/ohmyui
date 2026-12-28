// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file switch.dart
// @description OhmyuiSwitch: an on/off switch with a label, a text for each
// state and a message, in eight color variants and four sizes.

import 'package:flutter/semantics.dart';
import 'package:flutter/widgets.dart';

import '../field/control_colors.dart';
import '../field/field_feedback.dart';
import '../field/fieldset.dart';
import '../theme/theme.dart';
import '../tokens/colors.dart';
import '../tokens/tokens.dart';
import '../utils/animated_surface.dart';
import '../utils/css_paint.dart';
import '../utils/motion.dart';
import '../utils/pressable.dart';

/// Color of an [OhmyuiSwitch] when it is on.
enum OhmyuiSwitchVariant {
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

/// Size of an [OhmyuiSwitch].
enum OhmyuiSwitchSize {
  /// Track of 28 × 16 pixels.
  xs,

  /// Track of 32 × 18 pixels.
  sm,

  /// Track of 44 × 24 pixels.
  md,

  /// Track of 56 × 30 pixels.
  lg,
}

/// Side of the track where the label of an [OhmyuiSwitch] is.
enum OhmyuiSwitchLabelPosition {
  /// Before the track: on the left where the text goes from left to right.
  start,

  /// After the track.
  end,
}

/// Switch that turns a setting on or off.
///
/// The application keeps the state: [onChanged] gets the new one, and the
/// switch shows it when it is built again with it.
///
/// ```dart
/// OhmyuiSwitch(
///   label: 'Dark theme',
///   checked: isDark,
///   onChanged: (bool checked) => setState(() => isDark = checked),
/// )
/// ```
class OhmyuiSwitch extends StatelessWidget {
  /// Creates a switch.
  const OhmyuiSwitch({
    super.key,
    this.label = '',
    this.labelOn = '',
    this.labelOff = '',
    this.hint = '',
    this.errorMessage = '',
    this.successMessage = '',
    required this.checked,
    this.variant = OhmyuiSwitchVariant.primary,
    this.size = OhmyuiSwitchSize.md,
    this.labelPosition = OhmyuiSwitchLabelPosition.end,
    this.disabled = false,
    this.semanticLabel = '',
    this.focusNode,
    this.autofocus = false,
    required this.onChanged,
  }) : assert(
         label != '' ||
             semanticLabel != '' ||
             (labelOn != '' && labelOff != ''),
         'A switch without a label needs a semanticLabel.',
       );

  static const double _ringWidth = 1.5;
  static const double _messageGap = 0.35 * OhmyuiTokens.typescaleBodySizeMax;

  /// Name of the setting, next to the track.
  final String label;

  /// Text next to the label while the switch is on, such as "On". Screen
  /// readers already say the state: they read it only without another name.
  final String labelOn;

  /// Text next to the label while the switch is off, such as "Off".
  final String labelOff;

  /// Help below the switch.
  final String hint;

  /// Message below the switch, which shows the error state.
  final String errorMessage;

  /// Message below the switch when the setting is right.
  final String successMessage;

  /// Whether the switch is on.
  final bool checked;

  /// Color of the switch when it is on.
  final OhmyuiSwitchVariant variant;

  /// Size of the track and of the label.
  final OhmyuiSwitchSize size;

  /// Side of the track where the label is.
  final OhmyuiSwitchLabelPosition labelPosition;

  /// Whether the switch is disabled. It is also disabled when [onChanged] is
  /// null.
  final bool disabled;

  /// Name that screen readers read. When empty, the label.
  final String semanticLabel;

  /// Focus of the switch.
  final FocusNode? focusNode;

  /// Whether the switch takes the focus when it appears.
  final bool autofocus;

  /// Called with the new state when the user presses the switch.
  final ValueChanged<bool>? onChanged;

  String get _stateText => checked ? labelOn : labelOff;

  bool get _hasError => errorMessage != '';

  @override
  Widget build(BuildContext context) {
    final bool isDisabled =
        disabled || onChanged == null || FieldsetScope.disabledOf(context);
    final FieldFeedback message = FieldFeedback(
      hint: hint,
      errorMessage: errorMessage,
      successMessage: successMessage,
    );
    final _SwitchMetrics metrics = _metricsOf(size);
    final double beside = metrics.width + _gapOf(metrics);

    return Column(
      mainAxisSize: MainAxisSize.min,
      crossAxisAlignment: CrossAxisAlignment.start,
      spacing: _messageGap,
      children: <Widget>[
        Pressable(
          label: <String>[
            semanticLabel,
            label,
            _stateText,
          ].firstWhere((String text) => text != ''),
          semantics: SemanticsProperties(
            toggled: checked,
            validationResult: _hasError
                ? SemanticsValidationResult.invalid
                : SemanticsValidationResult.none,
          ),
          onPressed: isDisabled
              ? null
              : (Offset? position) => onChanged!(!checked),
          focusNode: focusNode,
          autofocus: autofocus,
          builder: (BuildContext context, Set<WidgetState> states) => Opacity(
            opacity: isDisabled ? 0.6 : 1,
            child: _control(context, metrics, states),
          ),
        ),
        if (message.isNotEmpty)
          Padding(
            // Below the label, not below the track.
            padding: switch (labelPosition) {
              OhmyuiSwitchLabelPosition.start => EdgeInsetsDirectional.only(
                end: beside,
              ),
              OhmyuiSwitchLabelPosition.end => EdgeInsetsDirectional.only(
                start: beside,
              ),
            },
            child: message,
          ),
      ],
    );
  }

  double _gapOf(_SwitchMetrics metrics) => 0.6 * metrics.fontSize;

  /// The track and the texts.
  Widget _control(
    BuildContext context,
    _SwitchMetrics metrics,
    Set<WidgetState> states,
  ) {
    final OhmyuiThemeData theme = OhmyuiTheme.of(context);
    final Widget track = _track(context, theme.colors, metrics, states);
    if (label == '' && _stateText == '') return track;

    final Widget text = Flexible(
      child: Text.rich(
        TextSpan(
          text: label,
          children: <InlineSpan>[
            if (label != '' && _stateText != '')
              WidgetSpan(child: SizedBox(width: 0.4 * metrics.fontSize)),
            if (_stateText != '')
              TextSpan(
                text: _stateText,
                style: TextStyle(
                  color: theme.colors.textMuted,
                  fontSize: 0.9 * metrics.fontSize,
                  fontWeight: OhmyuiTokens.fontWeightMedium,
                ),
              ),
          ],
        ),
        style: TextStyle(
          color: theme.colors.textDefault,
          fontFamily: theme.bodyFontFamily,
          fontSize: metrics.fontSize,
          fontWeight: OhmyuiTokens.fontWeightRegular,
          height: OhmyuiTokens.fontLineHeightSnug,
          leadingDistribution: TextLeadingDistribution.even,
          decoration: TextDecoration.none,
        ),
      ),
    );
    return Row(
      mainAxisSize: MainAxisSize.min,
      spacing: _gapOf(metrics),
      children: switch (labelPosition) {
        OhmyuiSwitchLabelPosition.start => <Widget>[text, track],
        OhmyuiSwitchLabelPosition.end => <Widget>[track, text],
      },
    );
  }

  Widget _track(
    BuildContext context,
    OhmyuiColors colors,
    _SwitchMetrics metrics,
    Set<WidgetState> states,
  ) {
    final (:Color accent, :Color mark, :Color focus) = controlColorsOf(
      colors,
      _colorOf(colors),
    );
    final Duration duration = reducesMotionOf(context)
        ? Duration.zero
        : OhmyuiTokens.transitionDurationNormal;
    final bool isActive =
        states.contains(WidgetState.hovered) ||
        states.contains(WidgetState.pressed);
    return AnimatedSurface(
      duration: duration,
      radius: OhmyuiTokens.radiusFull,
      color: checked
          ? accent
          : isActive
          ? colors.borderControlHover
          : colors.borderControl,
      borderColor: colors.error.strong.withValues(alpha: _hasError ? 1 : 0),
      borderWidth: _ringWidth,
      ringColor: states.contains(WidgetState.focused)
          ? focus
          : focus.withValues(alpha: 0),
      ringWidth: OhmyuiTokens.borderWidthSm,
      ringOffset: OhmyuiTokens.spacing0_5,
      child: Container(
        width: metrics.width,
        height: metrics.height,
        padding: EdgeInsets.all(metrics.inset),
        child: AnimatedAlign(
          duration: duration,
          curve: OhmyuiTokens.transitionEasingEaseInOut,
          alignment: checked
              ? AlignmentDirectional.centerEnd
              : AlignmentDirectional.centerStart,
          child: CustomPaint(
            painter: SurfacePainter(
              radius: OhmyuiTokens.radiusFull,
              color: checked ? mark : colors.neutral.shade0,
              shadows: OhmyuiTokens.shadowSm,
            ),
            child: SizedBox.square(
              dimension: metrics.height - 2 * metrics.inset,
            ),
          ),
        ),
      ),
    );
  }

  /// Colors of the track, null for gray. The error state wins over the variant.
  OhmyuiColorSet? _colorOf(OhmyuiColors colors) => _hasError
      ? colors.error
      : switch (variant) {
          OhmyuiSwitchVariant.primary => colors.primary,
          OhmyuiSwitchVariant.secondary => colors.secondary,
          OhmyuiSwitchVariant.tertiary => colors.tertiary,
          OhmyuiSwitchVariant.success => colors.success,
          OhmyuiSwitchVariant.warning => colors.warning,
          OhmyuiSwitchVariant.error => colors.error,
          OhmyuiSwitchVariant.info => colors.info,
          OhmyuiSwitchVariant.neutral => null,
        };
}

/// Size of the track, space around the thumb and size of the label.
typedef _SwitchMetrics = ({
  double width,
  double height,
  double inset,
  double fontSize,
});

_SwitchMetrics _metricsOf(OhmyuiSwitchSize size) => switch (size) {
  OhmyuiSwitchSize.xs => (
    width: OhmyuiTokens.spacing7,
    height: OhmyuiTokens.spacing4,
    inset: OhmyuiTokens.spacing0_5,
    fontSize: OhmyuiTokens.fontSizeXs,
  ),
  OhmyuiSwitchSize.sm => (
    width: OhmyuiTokens.spacing8,
    height: 18,
    inset: OhmyuiTokens.spacing0_5,
    fontSize: OhmyuiTokens.fontSizeSm,
  ),
  OhmyuiSwitchSize.md => (
    width: OhmyuiTokens.spacing11,
    height: OhmyuiTokens.spacing6,
    inset: 3,
    fontSize: OhmyuiTokens.fontSizeMd,
  ),
  OhmyuiSwitchSize.lg => (
    width: OhmyuiTokens.spacing14,
    height: 30,
    inset: OhmyuiTokens.spacing1,
    fontSize: OhmyuiTokens.fontSizeLg,
  ),
};
