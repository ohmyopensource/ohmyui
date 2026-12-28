// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file toggle_group.dart
// @description OhmyuiToggleGroup: buttons joined together that choose one
// option, as a segmented control, or turn more options on and off, with a label
// and messages, in eight colors, three looks and four sizes.

import 'dart:math' as math;

import 'package:flutter/foundation.dart';
import 'package:flutter/semantics.dart';
import 'package:flutter/widgets.dart';

import '../field/field_feedback.dart';
import '../field/field_frame.dart';
import '../field/fieldset.dart';
import '../theme/theme.dart';
import '../tokens/colors.dart';
import '../tokens/tokens.dart';
import '../utils/css_paint.dart';
import '../utils/even_row.dart';
import '../utils/pressable.dart';
import '../utils/touch_target.dart';

/// Color of the chosen options of an [OhmyuiToggleGroup].
enum OhmyuiToggleGroupVariant {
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

/// Look of an [OhmyuiToggleGroup].
enum OhmyuiToggleGroupAppearance {
  /// The options on a gray track.
  filled,

  /// The options joined inside a border.
  outline,

  /// The options apart, without a border.
  ghost,
}

/// Size of an [OhmyuiToggleGroup].
enum OhmyuiToggleGroupSize {
  /// 28 pixels high.
  xs,

  /// 34 pixels high.
  sm,

  /// 42 pixels high.
  md,

  /// 52 pixels high.
  lg,
}

/// Option of an [OhmyuiToggleGroup].
@immutable
class OhmyuiToggleOption<T extends Object> {
  /// Creates an option.
  const OhmyuiToggleOption({
    required this.value,
    required this.label,
    this.icon,
    this.disabled = false,
  });

  /// Value that the group passes to the application.
  final T value;

  /// Text of the option.
  final String label;

  /// Icon before the text, usually an [Icon]. The option gives it its size and
  /// its color.
  final Widget? icon;

  /// Whether the option cannot be chosen.
  final bool disabled;
}

/// Buttons joined together, as a segmented control.
///
/// With one choice it is as a group of radio buttons: a view, a period, an
/// alignment. With more choices, [OhmyuiToggleGroup.multiple], each option is
/// on or off: the styles of a text. The application keeps what is chosen:
/// `onChanged` gets it, and the group shows it when it is built again with it.
/// Options that do not fit scroll.
///
/// ```dart
/// OhmyuiToggleGroup<View>(
///   semanticLabel: 'View',
///   options: const <OhmyuiToggleOption<View>>[
///     OhmyuiToggleOption<View>(value: View.list, label: 'List'),
///     OhmyuiToggleOption<View>(value: View.grid, label: 'Grid'),
///   ],
///   value: view,
///   onChanged: (View value) => setState(() => view = value),
/// )
/// ```
class OhmyuiToggleGroup<T extends Object> extends StatelessWidget {
  /// Creates a group with one choice.
  const OhmyuiToggleGroup({
    super.key,
    required this.options,
    required this.value,
    this.iconOnly = false,
    this.fullWidth = false,
    this.label = '',
    this.semanticLabel = '',
    this.hint = '',
    this.errorMessage = '',
    this.successMessage = '',
    this.variant = OhmyuiToggleGroupVariant.primary,
    this.appearance = OhmyuiToggleGroupAppearance.filled,
    this.size = OhmyuiToggleGroupSize.md,
    this.required = false,
    this.disabled = false,
    required this.onChanged,
  }) : assert(
         label != '' || semanticLabel != '',
         'A toggle group without a label needs a semanticLabel.',
       ),
       isMultiple = false,
       values = const <Never>[],
       onValuesChanged = null;

  /// Creates a group where each option is on or off.
  const OhmyuiToggleGroup.multiple({
    super.key,
    required this.options,
    required this.values,
    this.iconOnly = false,
    this.fullWidth = false,
    this.label = '',
    this.semanticLabel = '',
    this.hint = '',
    this.errorMessage = '',
    this.successMessage = '',
    this.variant = OhmyuiToggleGroupVariant.primary,
    this.appearance = OhmyuiToggleGroupAppearance.filled,
    this.size = OhmyuiToggleGroupSize.md,
    this.required = false,
    this.disabled = false,
    required ValueChanged<List<T>>? onChanged,
  }) : assert(
         label != '' || semanticLabel != '',
         'A toggle group without a label needs a semanticLabel.',
       ),
       isMultiple = true,
       value = null,
       onChanged = null,
       onValuesChanged = onChanged;

  /// Options, in order. Their values are all different.
  final List<OhmyuiToggleOption<T>> options;

  /// Whether more options can be on.
  final bool isMultiple;

  /// Value of the chosen option, or null when nothing is chosen.
  final T? value;

  /// Values of the options that are on, in a group with more choices.
  final List<T> values;

  /// Whether the options with an icon show only it. Screen readers still read
  /// their text.
  final bool iconOnly;

  /// Whether the options share the width of the container.
  final bool fullWidth;

  /// Text above the options, also the name of the group.
  final String label;

  /// Name that screen readers read. When empty, the [label].
  final String semanticLabel;

  /// Help text below the options. An error or success message replaces it.
  final String hint;

  /// Error message below the options. When set, the group is in the error
  /// state.
  final String errorMessage;

  /// Success message below the options. When set without an error message, the
  /// group is in the success state.
  final String successMessage;

  /// Color of the chosen options.
  final OhmyuiToggleGroupVariant variant;

  /// Look of the group.
  final OhmyuiToggleGroupAppearance appearance;

  /// Size of the options.
  final OhmyuiToggleGroupSize size;

  /// Whether a choice is required.
  final bool required;

  /// Whether every option is disabled. They are also disabled when the group
  /// around them is, or without the function to call when the choice changes.
  final bool disabled;

  /// Called with the value of the option that the user chooses.
  final ValueChanged<T>? onChanged;

  /// Called with the values of the options that are on, in the order of the
  /// options, when the user turns one on or off.
  final ValueChanged<List<T>>? onValuesChanged;

  bool _isChosen(OhmyuiToggleOption<T> option) =>
      isMultiple ? values.contains(option.value) : option.value == value;

  void _choose(T? newValue) {
    if (newValue != null && newValue != value) onChanged!(newValue);
  }

  /// Chooses an option, or turns it on or off.
  void _press(OhmyuiToggleOption<T> option) {
    if (!isMultiple) {
      _choose(option.value);
      return;
    }
    onValuesChanged!(<T>[
      for (final OhmyuiToggleOption<T> other in options)
        if (_isChosen(other) != (other.value == option.value)) other.value,
    ]);
  }

  @override
  Widget build(BuildContext context) {
    final bool isDisabled =
        disabled ||
        (isMultiple ? onValuesChanged == null : onChanged == null) ||
        FieldsetScope.disabledOf(context);
    final FieldFeedback message = FieldFeedback(
      hint: hint,
      errorMessage: errorMessage,
      successMessage: successMessage,
      hintColor: OhmyuiTheme.of(context).colors.textSubtle,
    );
    final _GroupMetrics metrics = _metricsOf(size, appearance);
    final Widget group = Semantics(
      container: isMultiple,
      explicitChildNodes: isMultiple,
      label: semanticLabel != '' ? semanticLabel : label,
      isRequired: required,
      validationResult: errorMessage != ''
          ? SemanticsValidationResult.invalid
          : SemanticsValidationResult.none,
      child: FieldFrame(
        label: label,
        required: required,
        inset: metrics.inset,
        fillsWidth: fullWidth,
        footer: message.isNotEmpty ? message : null,
        child: _track(context, metrics, isDisabled: isDisabled),
      ),
    );
    if (isMultiple) return group;
    // The arrows move between the options and choose them.
    return RadioGroup<T>(groupValue: value, onChanged: _choose, child: group);
  }

  /// The options, on their background.
  Widget _track(
    BuildContext context,
    _GroupMetrics metrics, {
    required bool isDisabled,
  }) {
    final OhmyuiThemeData theme = OhmyuiTheme.of(context);
    final OhmyuiNeutralColors neutral = theme.colors.neutral;
    final bool isFilled = appearance == OhmyuiToggleGroupAppearance.filled;
    final Color line = errorMessage != ''
        ? theme.colors.error.strong
        : successMessage != ''
        ? theme.colors.success.strong
        : !isFilled
        ? theme.colors.borderControl
        : theme.isDark
        ? neutral.shade500
        : neutral.shade200;
    final double frame = metrics.border + metrics.padding;
    final List<Widget> segments = <Widget>[
      for (final (int index, OhmyuiToggleOption<T> option) in options.indexed)
        _Segment<T>(
          key: ValueKey<T>(option.value),
          option: option,
          group: this,
          metrics: metrics,
          disabled: isDisabled || option.disabled,
          isFirst: index == 0,
          isLast: index == options.length - 1,
          line: line,
        ),
    ];
    Widget scrollable(Widget child) => ScrollConfiguration(
      behavior: ScrollConfiguration.of(context).copyWith(scrollbars: false),
      child: SingleChildScrollView(
        scrollDirection: Axis.horizontal,
        child: child,
      ),
    );

    return Stack(
      fit: StackFit.passthrough,
      children: <Widget>[
        if (appearance != OhmyuiToggleGroupAppearance.ghost)
          Positioned.fill(
            top: metrics.inset,
            bottom: metrics.inset,
            child: CustomPaint(
              painter: SurfacePainter(
                radius: isFilled
                    ? OhmyuiTokens.radiusLg
                    : OhmyuiTokens.radiusMd,
                color: !isFilled
                    ? null
                    : theme.isDark
                    ? neutral.shade200
                    : neutral.shade100,
                borderColor: line,
                borderWidth: metrics.border,
              ),
            ),
          ),
        Padding(
          padding: EdgeInsets.symmetric(horizontal: frame),
          child: !fullWidth
              ? scrollable(
                  Row(
                    mainAxisSize: MainAxisSize.min,
                    spacing: metrics.gap,
                    children: segments,
                  ),
                )
              : LayoutBuilder(
                  builder: (BuildContext context, BoxConstraints constraints) =>
                      scrollable(
                        ConstrainedBox(
                          constraints: BoxConstraints(
                            minWidth: constraints.hasBoundedWidth
                                ? constraints.maxWidth
                                : 0,
                          ),
                          child: EvenRow(
                            spacing: metrics.gap,
                            children: segments,
                          ),
                        ),
                      ),
                ),
        ),
      ],
    );
  }

  /// Colors of the chosen options, null for gray.
  OhmyuiColorSet? _colorOf(OhmyuiColors colors) => switch (variant) {
    OhmyuiToggleGroupVariant.primary => colors.primary,
    OhmyuiToggleGroupVariant.secondary => colors.secondary,
    OhmyuiToggleGroupVariant.tertiary => colors.tertiary,
    OhmyuiToggleGroupVariant.success => colors.success,
    OhmyuiToggleGroupVariant.warning => colors.warning,
    OhmyuiToggleGroupVariant.error => colors.error,
    OhmyuiToggleGroupVariant.info => colors.info,
    OhmyuiToggleGroupVariant.neutral => null,
  };
}

/// Button of an option.
class _Segment<T extends Object> extends StatefulWidget {
  const _Segment({
    super.key,
    required this.option,
    required this.group,
    required this.metrics,
    required this.disabled,
    required this.isFirst,
    required this.isLast,
    required this.line,
  });

  final OhmyuiToggleOption<T> option;
  final OhmyuiToggleGroup<T> group;
  final _GroupMetrics metrics;
  final bool disabled;
  final bool isFirst;
  final bool isLast;

  /// Color of the line between two options.
  final Color line;

  @override
  State<_Segment<T>> createState() => _SegmentState<T>();
}

/// With one choice, the [RadioGroup] moves the focus between the options with
/// the arrows, and gives them one stop with Tab.
class _SegmentState<T extends Object> extends State<_Segment<T>>
    with RadioClient<T> {
  @override
  final FocusNode focusNode = FocusNode();

  @override
  bool get tristate => false;

  @override
  T get radioValue => widget.option.value;

  @override
  bool get enabled => !widget.disabled;

  bool get _isOutline =>
      widget.group.appearance == OhmyuiToggleGroupAppearance.outline;

  void _register() {
    registry = enabled && !widget.group.isMultiple
        ? RadioGroup.maybeOf<T>(context)
        : null;
  }

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    _register();
  }

  @override
  void didUpdateWidget(_Segment<T> oldWidget) {
    super.didUpdateWidget(oldWidget);
    _register();
  }

  @override
  void dispose() {
    registry = null;
    focusNode.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final _GroupMetrics metrics = widget.metrics;
    final bool isChosen = widget.group._isChosen(widget.option);
    final bool hasLine = _isOutline && !widget.isFirst;
    // VoiceOver tells the chosen option as the selected one.
    final bool isApple =
        defaultTargetPlatform == TargetPlatform.iOS ||
        defaultTargetPlatform == TargetPlatform.macOS;
    final bool isRadio = !widget.group.isMultiple;
    return Stack(
      fit: StackFit.passthrough,
      children: <Widget>[
        Padding(
          padding: EdgeInsetsDirectional.only(
            start: hasLine ? metrics.border : 0,
          ),
          child: Pressable(
            label: widget.option.label,
            semantics: SemanticsProperties(
              inMutuallyExclusiveGroup: isRadio,
              checked: isChosen,
              selected: isRadio && isApple ? isChosen : null,
              hint: isRadio && isApple && !isChosen
                  ? WidgetsLocalizations.of(context).radioButtonUnselectedLabel
                  : null,
            ),
            // The option has its own space for the fingers.
            enlarged: false,
            focusNode: focusNode,
            onPressed: widget.disabled
                ? null
                : (Offset? position) => widget.group._press(widget.option),
            builder: (BuildContext context, Set<WidgetState> states) => Opacity(
              opacity: widget.disabled ? 0.5 : 1,
              child: Padding(
                padding: EdgeInsets.symmetric(
                  vertical: metrics.inset + metrics.border + metrics.padding,
                ),
                child: _box(
                  OhmyuiTheme.of(context),
                  isChosen: isChosen,
                  isHovered: states.contains(WidgetState.hovered),
                  isFocused: states.contains(WidgetState.focused),
                ),
              ),
            ),
          ),
        ),
        if (hasLine)
          PositionedDirectional(
            start: 0,
            top: metrics.inset + metrics.border,
            bottom: metrics.inset + metrics.border,
            width: metrics.border,
            child: ColoredBox(color: widget.line),
          ),
      ],
    );
  }

  Widget _box(
    OhmyuiThemeData theme, {
    required bool isChosen,
    required bool isHovered,
    required bool isFocused,
  }) {
    final _GroupMetrics metrics = widget.metrics;
    final OhmyuiColors colors = theme.colors;
    final OhmyuiNeutralColors neutral = colors.neutral;
    final OhmyuiColorSet? color = widget.group._colorOf(colors);
    final bool isFilled =
        widget.group.appearance == OhmyuiToggleGroupAppearance.filled;
    final bool isSquare = widget.group.iconOnly && widget.option.icon != null;

    // On the track the gray option is lighter, elsewhere darker.
    final Color gray = theme.isDark
        ? neutral.shade300
        : isFilled
        ? neutral.shade0
        : neutral.shade200;
    final Color hover = isFilled
        ? (theme.isDark ? neutral.shade300 : neutral.shade200)
        : (theme.isDark ? neutral.shade200 : neutral.shade100);
    final Color text = isChosen
        ? color?.text ?? colors.textDefault
        : isHovered
        ? colors.textDefault
        : colors.textSubtle;
    final Radius corner = Radius.circular(
      OhmyuiTokens.radiusMd - (_isOutline ? metrics.border : 0),
    );
    final BorderRadiusGeometry radius = !_isOutline
        ? BorderRadius.all(corner)
        : BorderRadiusDirectional.horizontal(
            start: widget.isFirst ? corner : Radius.zero,
            end: widget.isLast ? corner : Radius.zero,
          );

    return DecoratedBox(
      decoration: BoxDecoration(
        color: isHovered ? hover : hover.withValues(alpha: 0),
        gradient: isChosen
            ? DiagonalGradient(color?.light ?? gray, color?.dark ?? gray)
            : null,
        borderRadius: radius,
        boxShadow: <BoxShadow>[
          if (isChosen && !_isOutline)
            cssShadow(color?.shadow ?? colors.ghostShadow, y: 2, blur: 8),
        ],
      ),
      child: DecoratedBox(
        position: DecorationPosition.foreground,
        // The ring is inside the options that are joined, outside the others.
        decoration: BoxDecoration(
          borderRadius: radius,
          border: isFocused
              ? Border.all(
                  color: color?.focus ?? colors.ghostFocus,
                  width: 3,
                  strokeAlign: _isOutline
                      ? BorderSide.strokeAlignInside
                      : BorderSide.strokeAlignOutside,
                )
              : null,
        ),
        child: Container(
          height: metrics.option,
          constraints: BoxConstraints(
            minWidth: math.max(isSquare ? metrics.option : 0, touchTargetSize),
          ),
          padding: EdgeInsets.symmetric(
            horizontal: isSquare ? 0 : metrics.paddingX,
          ),
          child: Align(
            widthFactor: 1,
            child: IconTheme.merge(
              data: IconThemeData(color: text, size: metrics.icon),
              child: Row(
                mainAxisSize: MainAxisSize.min,
                spacing: 0.45 * metrics.text,
                children: <Widget>[
                  ?widget.option.icon,
                  if (!isSquare)
                    Flexible(
                      child: Text(
                        widget.option.label,
                        maxLines: 1,
                        softWrap: false,
                        overflow: TextOverflow.ellipsis,
                        style: TextStyle(
                          color: text,
                          fontFamily: theme.bodyFontFamily,
                          fontSize: metrics.text,
                          fontWeight: OhmyuiTokens.fontWeightSemibold,
                          height: OhmyuiTokens.fontLineHeightNone,
                          leadingDistribution: TextLeadingDistribution.even,
                          decoration: TextDecoration.none,
                        ),
                      ),
                    ),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }
}

/// Measures of a group. The [option] is as high as the group without its
/// [border] and its [padding]; the [inset] is the space above and below it that
/// responds to the fingers too.
typedef _GroupMetrics = ({
  double option,
  double inset,
  double border,
  double padding,
  double gap,
  double paddingX,
  double text,
  double icon,
});

_GroupMetrics _metricsOf(
  OhmyuiToggleGroupSize size,
  OhmyuiToggleGroupAppearance appearance,
) {
  final (
    double height,
    double text,
    double icon,
    double paddingX,
  ) = switch (size) {
    OhmyuiToggleGroupSize.xs => (
      OhmyuiTokens.controlHeightXs,
      OhmyuiTokens.fontSizeXs,
      OhmyuiTokens.iconSizeSm,
      0.75,
    ),
    OhmyuiToggleGroupSize.sm => (
      OhmyuiTokens.controlHeightSm,
      OhmyuiTokens.fontSizeSm,
      OhmyuiTokens.iconSizeMd,
      0.9,
    ),
    OhmyuiToggleGroupSize.md => (
      OhmyuiTokens.controlHeightMd,
      OhmyuiTokens.fontSizeSm,
      OhmyuiTokens.iconSizeLg,
      1.1,
    ),
    OhmyuiToggleGroupSize.lg => (
      OhmyuiTokens.controlHeightLg,
      OhmyuiTokens.fontSizeMd,
      OhmyuiTokens.iconSizeXl,
      1.3,
    ),
  };
  final (double border, double padding, double gap) = switch (appearance) {
    OhmyuiToggleGroupAppearance.filled => (
      OhmyuiTokens.borderWidthXs,
      size == OhmyuiToggleGroupSize.xs
          ? OhmyuiTokens.spacing0_5
          : OhmyuiTokens.spacing1,
      OhmyuiTokens.spacing0_5,
    ),
    OhmyuiToggleGroupAppearance.outline => (1.5, 0, 0),
    OhmyuiToggleGroupAppearance.ghost => (0, 0, OhmyuiTokens.spacing1),
  };
  return (
    option: height - 2 * (border + padding),
    inset: math.max(0, (touchTargetSize - height) / 2),
    border: border,
    padding: padding,
    gap: gap,
    paddingX: paddingX * text,
    text: text,
    icon: icon,
  );
}
