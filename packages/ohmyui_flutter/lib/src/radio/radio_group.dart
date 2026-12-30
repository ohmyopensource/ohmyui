// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file radio_group.dart
// @description OhmyuiRadioGroup: a choice between options with a description
// each, plain or as cards, with a label and a message, in eight color variants
// and four sizes, one below the other or side by side.

import 'dart:math' as math;

import 'package:flutter/foundation.dart';
import 'package:flutter/semantics.dart';
import 'package:flutter/widgets.dart';

import '../field/control_colors.dart';
import '../field/field_feedback.dart';
import '../field/field_texts.dart';
import '../field/fieldset.dart';
import '../theme/theme.dart';
import '../tokens/colors.dart';
import '../tokens/tokens.dart';
import '../utils/animated_surface.dart';
import '../utils/flex_wrap.dart';
import '../utils/motion.dart';
import '../utils/pressable.dart';
import '../utils/touch_target.dart';

/// Color of the chosen option of an [OhmyuiRadioGroup].
enum OhmyuiRadioVariant {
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

/// Size of the options of an [OhmyuiRadioGroup].
enum OhmyuiRadioSize {
  /// Radio buttons of 14 pixels.
  xs,

  /// Radio buttons of 16 pixels.
  sm,

  /// Radio buttons of 18 pixels.
  md,

  /// Radio buttons of 20 pixels.
  lg,
}

/// Look of the options of an [OhmyuiRadioGroup].
enum OhmyuiRadioAppearance {
  /// The radio button and its label.
  standard,

  /// Cards with a border.
  card,
}

/// Side of the radio button where the label of an option is.
enum OhmyuiRadioLabelPosition {
  /// Before the radio button: on the left where the text goes from left to
  /// right.
  start,

  /// After the radio button.
  end,
}

/// Option of an [OhmyuiRadioGroup].
@immutable
class OhmyuiRadioOption<T extends Object> {
  /// Creates an option.
  const OhmyuiRadioOption({
    required this.value,
    required this.label,
    this.description = '',
    this.disabled = false,
  });

  /// Value that the group passes to the application.
  final T value;

  /// Text of the option.
  final String label;

  /// Help below the label.
  final String description;

  /// Whether the option cannot be chosen.
  final bool disabled;
}

/// Choice of one option.
///
/// The application keeps the chosen value: [onChanged] gets the new one, and
/// the group shows it when it is built again with it. With the keyboard, the
/// arrows move between the options and choose them.
///
/// ```dart
/// OhmyuiRadioGroup<Plan>(
///   label: 'Plan',
///   options: const <OhmyuiRadioOption<Plan>>[
///     OhmyuiRadioOption<Plan>(value: Plan.free, label: 'Free'),
///     OhmyuiRadioOption<Plan>(value: Plan.pro, label: 'Pro'),
///   ],
///   value: plan,
///   onChanged: (Plan value) => setState(() => plan = value),
/// )
/// ```
class OhmyuiRadioGroup<T extends Object> extends StatelessWidget {
  /// Creates a group of options.
  const OhmyuiRadioGroup({
    super.key,
    required this.options,
    required this.value,
    this.label = '',
    this.hint = '',
    this.errorMessage = '',
    this.successMessage = '',
    this.variant = OhmyuiRadioVariant.primary,
    this.size = OhmyuiRadioSize.md,
    this.orientation = Axis.vertical,
    this.appearance = OhmyuiRadioAppearance.standard,
    this.labelPosition = OhmyuiRadioLabelPosition.end,
    this.required = false,
    this.disabled = false,
    this.semanticLabel = '',
    required this.onChanged,
  }) : assert(
         label != '' || semanticLabel != '',
         'A radio group without a label needs a semanticLabel.',
       );

  static const double _em = OhmyuiTokens.typescaleBodySizeMax;

  /// Options, in order. Their values are all different.
  final List<OhmyuiRadioOption<T>> options;

  /// Value of the chosen option, null when nothing is chosen.
  final T? value;

  /// Text above the options, also the name of the group.
  final String label;

  /// Help below the options.
  final String hint;

  /// Message below the options, which shows the error state.
  final String errorMessage;

  /// Message below the options when the choice is right.
  final String successMessage;

  /// Color of the chosen option.
  final OhmyuiRadioVariant variant;

  /// Size of the radio buttons and of their labels.
  final OhmyuiRadioSize size;

  /// Whether the options are one below the other or side by side.
  final Axis orientation;

  /// Look of the options.
  final OhmyuiRadioAppearance appearance;

  /// Side of the radio button where the label is.
  final OhmyuiRadioLabelPosition labelPosition;

  /// Whether the user has to choose an option.
  final bool required;

  /// Whether every option is disabled. They are also disabled when [onChanged]
  /// is null.
  final bool disabled;

  /// Name that screen readers read. When empty, the label.
  final String semanticLabel;

  /// Called with the value of the option that the user chooses.
  final ValueChanged<T>? onChanged;

  bool get _isCard => appearance == OhmyuiRadioAppearance.card;

  void _choose(T? newValue) {
    if (newValue != null && newValue != value) onChanged!(newValue);
  }

  @override
  Widget build(BuildContext context) {
    final OhmyuiColors colors = OhmyuiTheme.of(context).colors;
    final bool isDisabled =
        disabled || onChanged == null || FieldsetScope.disabledOf(context);
    final FieldFeedback message = FieldFeedback(
      hint: hint,
      errorMessage: errorMessage,
      successMessage: successMessage,
    );
    return RadioGroup<T>(
      groupValue: value,
      onChanged: _choose,
      child: Semantics(
        label: semanticLabel != '' ? semanticLabel : label,
        isRequired: required,
        validationResult: errorMessage != ''
            ? SemanticsValidationResult.invalid
            : SemanticsValidationResult.none,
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
            _options(<Widget>[
              for (final OhmyuiRadioOption<T> option in options)
                _RadioTile<T>(
                  key: ValueKey<T>(option.value),
                  option: option,
                  group: this,
                  disabled: isDisabled || option.disabled,
                ),
            ]),
            if (message.isNotEmpty) message,
          ],
        ),
      ),
    );
  }

  Widget _options(List<Widget> tiles) {
    final double gap = (_isCard ? 0.75 : 0.5) * _em;
    return switch (orientation) {
      Axis.vertical => Column(
        mainAxisSize: MainAxisSize.min,
        crossAxisAlignment: _isCard
            ? CrossAxisAlignment.stretch
            : CrossAxisAlignment.start,
        spacing: gap,
        children: tiles,
      ),
      Axis.horizontal when _isCard => FlexWrap(
        spacing: gap,
        runSpacing: gap,
        stretch: true,
        children: <Widget>[
          for (final Widget tile in tiles)
            FlexWrapItem(basis: _RadioTile.cardBasisOf(size), child: tile),
        ],
      ),
      Axis.horizontal => Wrap(
        spacing: 1.25 * _em,
        // On a phone the touch areas already keep the rows apart.
        runSpacing: (isTouchPlatform ? 0.5 : 1.25) * _em,
        children: tiles,
      ),
    };
  }

  /// Colors of the chosen option, null for gray. The error state wins over the
  /// variant.
  OhmyuiColorSet? _colorOf(OhmyuiColors colors) => errorMessage != ''
      ? colors.error
      : switch (variant) {
          OhmyuiRadioVariant.primary => colors.primary,
          OhmyuiRadioVariant.secondary => colors.secondary,
          OhmyuiRadioVariant.tertiary => colors.tertiary,
          OhmyuiRadioVariant.success => colors.success,
          OhmyuiRadioVariant.warning => colors.warning,
          OhmyuiRadioVariant.error => colors.error,
          OhmyuiRadioVariant.info => colors.info,
          OhmyuiRadioVariant.neutral => null,
        };
}

/// Option of a group: the radio button, the label and the description.
class _RadioTile<T extends Object> extends StatefulWidget {
  const _RadioTile({
    super.key,
    required this.option,
    required this.group,
    required this.disabled,
  });

  static const double _borderWidth = 1.5;

  /// Width from which the cards side by side grow.
  static double cardBasisOf(OhmyuiRadioSize size) =>
      180 + 2 * (_metricsOf(size).fontSize + _borderWidth);

  final OhmyuiRadioOption<T> option;
  final OhmyuiRadioGroup<T> group;
  final bool disabled;

  @override
  State<_RadioTile<T>> createState() => _RadioTileState<T>();
}

/// The [RadioGroup] moves the focus between the options with the arrows, and
/// gives them one stop with Tab. It knows only the ones that can be chosen.
class _RadioTileState<T extends Object> extends State<_RadioTile<T>>
    with RadioClient<T> {
  @override
  final FocusNode focusNode = FocusNode();

  @override
  bool get tristate => false;

  @override
  T get radioValue => widget.option.value;

  @override
  bool get enabled => !widget.disabled;

  bool get _isChosen => widget.option.value == widget.group.value;

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    registry = enabled ? RadioGroup.maybeOf<T>(context) : null;
  }

  @override
  void didUpdateWidget(_RadioTile<T> oldWidget) {
    super.didUpdateWidget(oldWidget);
    registry = enabled ? RadioGroup.maybeOf<T>(context) : null;
  }

  @override
  void dispose() {
    registry = null;
    focusNode.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    // VoiceOver tells the chosen option as the selected one.
    final bool isApple = switch (defaultTargetPlatform) {
      TargetPlatform.iOS || TargetPlatform.macOS => true,
      TargetPlatform.android ||
      TargetPlatform.fuchsia ||
      TargetPlatform.linux ||
      TargetPlatform.windows => false,
    };
    return Pressable(
      label: widget.option.label,
      semantics: SemanticsProperties(
        inMutuallyExclusiveGroup: true,
        checked: _isChosen,
        selected: isApple ? _isChosen : null,
        hint: <String>[
          if (isApple && !_isChosen)
            WidgetsLocalizations.of(context).radioButtonUnselectedLabel,
          if (widget.option.description != '') widget.option.description,
        ].join('\n'),
      ),
      onPressed: widget.disabled
          ? null
          : (Offset? position) => widget.group._choose(radioValue),
      focusNode: focusNode,
      builder: (BuildContext context, Set<WidgetState> states) => Opacity(
        opacity: widget.disabled ? 0.6 : 1,
        child: widget.group._isCard
            ? _card(context, states)
            : _content(context, states),
      ),
    );
  }

  Widget _card(BuildContext context, Set<WidgetState> states) {
    final OhmyuiThemeData theme = OhmyuiTheme.of(context);
    final OhmyuiColors colors = theme.colors;
    final Color accent = controlColorsOf(
      colors,
      widget.group._colorOf(colors),
    ).accent;
    final Color background = theme.isDark
        ? colors.neutral.shade100
        : colors.neutral.shade0;
    final double fontSize = _metricsOf(widget.group.size).fontSize;
    return AnimatedSurface(
      radius: OhmyuiTokens.radiusMd,
      color: _isChosen
          ? Color.alphaBlend(accent.withValues(alpha: 0.08), background)
          : background,
      borderColor: _borderColorOf(colors, accent, states),
      borderWidth: _RadioTile._borderWidth,
      ringColor: accent.withValues(alpha: 0),
      ringWidth: 0,
      ringOffset: 0,
      child: Padding(
        padding: EdgeInsets.symmetric(
          vertical: 0.85 * fontSize + _RadioTile._borderWidth,
          horizontal: fontSize + _RadioTile._borderWidth,
        ),
        child: _content(context, states),
      ),
    );
  }

  /// The radio button and the texts.
  Widget _content(BuildContext context, Set<WidgetState> states) {
    final OhmyuiColors colors = OhmyuiTheme.of(context).colors;
    final (:double dotSize, :double fontSize) = _metricsOf(widget.group.size);
    final bool isCard = widget.group._isCard;
    // The radio button is in the center of the first line of the label.
    final double line =
        MediaQuery.textScalerOf(context).scale(fontSize) *
        OhmyuiTokens.fontLineHeightSnug;
    final Widget dot = SizedBox(
      height: math.max(dotSize, line),
      child: Center(widthFactor: 1, child: _dot(context, colors, states)),
    );
    final Widget texts = Flexible(
      fit: isCard ? FlexFit.tight : FlexFit.loose,
      child: Column(
        mainAxisSize: MainAxisSize.min,
        crossAxisAlignment: CrossAxisAlignment.start,
        spacing: 0.15 * fontSize,
        children: <Widget>[
          FieldLabel(
            widget.option.label,
            required: false,
            style: TextStyle(
              color: colors.textDefault,
              fontSize: fontSize,
              fontWeight: isCard
                  ? OhmyuiTokens.fontWeightSemibold
                  : OhmyuiTokens.fontWeightRegular,
              height: OhmyuiTokens.fontLineHeightSnug,
            ),
          ),
          if (widget.option.description != '')
            FieldMessage(widget.option.description, color: colors.textMuted),
        ],
      ),
    );
    return Row(
      mainAxisSize: isCard ? MainAxisSize.max : MainAxisSize.min,
      crossAxisAlignment: CrossAxisAlignment.start,
      spacing: 0.6 * fontSize,
      children: switch (widget.group.labelPosition) {
        OhmyuiRadioLabelPosition.start => <Widget>[texts, dot],
        OhmyuiRadioLabelPosition.end => <Widget>[dot, texts],
      },
    );
  }

  Widget _dot(
    BuildContext context,
    OhmyuiColors colors,
    Set<WidgetState> states,
  ) {
    final (:Color accent, :Color mark, :Color focus) = controlColorsOf(
      colors,
      widget.group._colorOf(colors),
    );
    return AnimatedSurface(
      radius: OhmyuiTokens.radiusFull,
      color: accent.withValues(alpha: _isChosen ? accent.a : 0),
      borderColor: _borderColorOf(colors, accent, states),
      borderWidth: _RadioTile._borderWidth,
      ringColor: states.contains(WidgetState.focused)
          ? focus
          : focus.withValues(alpha: 0),
      ringWidth: OhmyuiTokens.borderWidthSm,
      ringOffset: OhmyuiTokens.spacing0_5,
      child: Container(
        width: _metricsOf(widget.group.size).dotSize,
        height: _metricsOf(widget.group.size).dotSize,
        padding: const EdgeInsets.all(_RadioTile._borderWidth),
        child: AnimatedScale(
          scale: _isChosen ? 0.4 : 0,
          duration: reducesMotionOf(context)
              ? Duration.zero
              : OhmyuiTokens.transitionDurationFast,
          curve: OhmyuiTokens.transitionEasingEaseInOut,
          child: DecoratedBox(
            decoration: BoxDecoration(color: mark, shape: BoxShape.circle),
          ),
        ),
      ),
    );
  }

  /// Color of the border of the radio button and of the card.
  Color _borderColorOf(
    OhmyuiColors colors,
    Color accent,
    Set<WidgetState> states,
  ) => _isChosen || widget.group.errorMessage != ''
      ? accent
      : states.contains(WidgetState.hovered) ||
            states.contains(WidgetState.pressed)
      ? colors.borderControlHover
      : colors.borderControl;
}

/// Size of the radio button and of the label.
({double dotSize, double fontSize}) _metricsOf(OhmyuiRadioSize size) =>
    switch (size) {
      OhmyuiRadioSize.xs => (
        dotSize: OhmyuiTokens.spacing3_5,
        fontSize: OhmyuiTokens.fontSizeXs,
      ),
      OhmyuiRadioSize.sm => (
        dotSize: OhmyuiTokens.spacing4,
        fontSize: OhmyuiTokens.fontSizeSm,
      ),
      OhmyuiRadioSize.md => (dotSize: 18, fontSize: OhmyuiTokens.fontSizeMd),
      OhmyuiRadioSize.lg => (
        dotSize: OhmyuiTokens.spacing5,
        fontSize: OhmyuiTokens.fontSizeLg,
      ),
    };
