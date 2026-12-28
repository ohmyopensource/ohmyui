// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file rating.dart
// @description OhmyuiRating: a rating with stars or another icon, also with
// half values, with the texts of the values, a label and messages, in eight
// colors and five sizes. The user can change it, or only read it.

import 'dart:math' as math;

import 'package:flutter/gestures.dart';
import 'package:flutter/semantics.dart';
import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';

import '../card/review_stars.dart';
import '../field/field_feedback.dart';
import '../field/field_frame.dart';
import '../field/fieldset.dart';
import '../i18n/i18n.dart';
import '../i18n/messages.dart';
import '../theme/theme.dart';
import '../tokens/colors.dart';
import '../tokens/tokens.dart';
import '../utils/css_paint.dart';
import '../utils/motion.dart';
import '../utils/touch_target.dart';
import 'rating_values.dart';

/// Color of the filled icons of an [OhmyuiRating].
enum OhmyuiRatingVariant {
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

/// Size of the icons of an [OhmyuiRating].
enum OhmyuiRatingSize {
  /// 16 pixels.
  xs,

  /// 20 pixels.
  sm,

  /// 24 pixels.
  md,

  /// 32 pixels.
  lg,

  /// 40 pixels.
  xl,
}

/// Rating with stars, or with another icon.
///
/// The application keeps the value: [onChanged] gets the new one, and the
/// rating shows it when it is built again with it. The user presses an icon or
/// moves the finger along them, as on a slider; screen readers read it as one
/// too. With the keyboard, the arrows change the value and Space clears it.
///
/// ```dart
/// OhmyuiRating(
///   label: 'How was the course?',
///   value: rating,
///   onChanged: (double? value) => setState(() => rating = value),
/// )
/// ```
class OhmyuiRating extends StatefulWidget {
  /// Creates a rating that the user can change.
  const OhmyuiRating({
    super.key,
    required this.value,
    this.max = 5,
    this.allowHalf = false,
    this.icon,
    this.filledIcon,
    this.labels = const <String>[],
    this.showValue = false,
    this.clearable = true,
    this.label = '',
    this.semanticLabel = '',
    this.hint = '',
    this.errorMessage = '',
    this.successMessage = '',
    this.variant = OhmyuiRatingVariant.warning,
    this.size = OhmyuiRatingSize.md,
    this.required = false,
    this.disabled = false,
    required this.onChanged,
  }) : assert(max > 0, 'A rating has at least one icon.'),
       readOnly = false;

  /// Creates a rating that the user can only read, such as an average: any part
  /// of an icon can be filled.
  const OhmyuiRating.readOnly({
    super.key,
    required this.value,
    this.max = 5,
    this.icon,
    this.filledIcon,
    this.labels = const <String>[],
    this.showValue = false,
    this.label = '',
    this.semanticLabel = '',
    this.hint = '',
    this.variant = OhmyuiRatingVariant.warning,
    this.size = OhmyuiRatingSize.md,
  }) : assert(max > 0, 'A rating has at least one icon.'),
       readOnly = true,
       allowHalf = false,
       clearable = false,
       errorMessage = '',
       successMessage = '',
       required = false,
       disabled = false,
       onChanged = null;

  /// The rating, or null without one.
  final double? value;

  /// Number of icons, which is the highest rating.
  final int max;

  /// Whether the first half of each icon is a value, such as 3.5.
  final bool allowHalf;

  /// Icon of the rating, usually an [Icon]. The rating gives it its size and
  /// its color. When null, a star.
  final Widget? icon;

  /// Icon of the filled part. When null, the [icon] with the color of the
  /// rating.
  final Widget? filledIcon;

  /// Texts of the values, one for each icon, such as from "Poor" to
  /// "Excellent". The one of the current value is next to the icons.
  final List<String> labels;

  /// Whether the value is also a number next to the icons.
  final bool showValue;

  /// Whether pressing the chosen value clears the rating.
  final bool clearable;

  /// Whether the user can only read the rating.
  final bool readOnly;

  /// Text above the icons.
  final String label;

  /// Name that screen readers read without a [label]. When empty, "Rating" in
  /// the language of the application.
  final String semanticLabel;

  /// Help text below the icons. An error or success message replaces it.
  final String hint;

  /// Error message below the icons. When set, the rating is in the error state.
  final String errorMessage;

  /// Success message below the icons. When set without an error message, the
  /// rating is in the success state.
  final String successMessage;

  /// Color of the filled icons.
  final OhmyuiRatingVariant variant;

  /// Size of the icons.
  final OhmyuiRatingSize size;

  /// Whether a rating is required.
  final bool required;

  /// Whether the rating is disabled. It is also disabled when its group is, or
  /// without [onChanged].
  final bool disabled;

  /// Called with the rating when the user changes it, or with null when the
  /// user clears it.
  final ValueChanged<double?>? onChanged;

  @override
  State<OhmyuiRating> createState() => _OhmyuiRatingState();
}

class _OhmyuiRatingState extends State<OhmyuiRating> {
  final FocusNode _focusNode = FocusNode();

  /// Value under the mouse or the finger, shown in place of the rating.
  double? _preview;

  /// Whether the mouse is on the icons: the one below it grows.
  bool _isHovered = false;

  @override
  void dispose() {
    _focusNode.dispose();
    super.dispose();
  }

  void _setPreview(double? value, {bool isHovered = false}) {
    if (value == _preview && isHovered == _isHovered) return;
    setState(() {
      _preview = value;
      _isHovered = isHovered;
    });
  }

  double _step(int direction) => stepRating(
    widget.value,
    direction,
    max: widget.max,
    allowHalf: widget.allowHalf,
  );

  void _change(double? value) {
    if (value != widget.value) widget.onChanged!(value);
  }

  /// Chooses a value, or clears it when it is already the chosen one.
  void _press(double value) =>
      _change(widget.clearable && value == widget.value ? null : value);

  KeyEventResult _handleKey(FocusNode node, KeyEvent event) {
    if (event is KeyUpEvent) return KeyEventResult.ignored;
    final bool isLtr = Directionality.of(context) == TextDirection.ltr;
    switch (event.logicalKey) {
      case LogicalKeyboardKey.arrowUp:
        _change(_step(1));
      case LogicalKeyboardKey.arrowDown:
        _change(_step(-1));
      case LogicalKeyboardKey.arrowRight:
        _change(_step(isLtr ? 1 : -1));
      case LogicalKeyboardKey.arrowLeft:
        _change(_step(isLtr ? -1 : 1));
      case LogicalKeyboardKey.home:
        _change(widget.allowHalf ? 0.5 : 1);
      case LogicalKeyboardKey.end:
        _change(widget.max.toDouble());
      case LogicalKeyboardKey.space when event is KeyDownEvent:
        // Without a rating, it chooses the first value.
        _press(widget.value ?? _step(1));
      default:
        return KeyEventResult.ignored;
    }
    return KeyEventResult.handled;
  }

  @override
  Widget build(BuildContext context) {
    final OhmyuiThemeData theme = OhmyuiTheme.of(context);
    final OhmyuiRatingMessages texts = OhmyuiI18n.of(context).rating;
    final _RatingMetrics metrics = _metricsOf(widget.size);
    final bool isDisabled =
        !widget.readOnly &&
        (widget.disabled ||
            widget.onChanged == null ||
            FieldsetScope.disabledOf(context));
    final FieldFeedback message = FieldFeedback(
      hint: widget.hint,
      errorMessage: widget.errorMessage,
      successMessage: widget.successMessage,
      hintColor: theme.colors.textSubtle,
    );
    final Widget? caption = _caption(theme, metrics);
    return FieldFrame(
      label: widget.label,
      required: widget.required,
      inset: widget.readOnly
          ? 0
          : math.max(0, (touchTargetSize - metrics.icon) / 2),
      fillsWidth: false,
      footer: message.isNotEmpty ? message : null,
      child: IgnorePointer(
        ignoring: isDisabled,
        child: Opacity(
          opacity: isDisabled ? 0.6 : 1,
          child: Wrap(
            spacing: OhmyuiTokens.spacing3,
            runSpacing: OhmyuiTokens.spacing2,
            crossAxisAlignment: WrapCrossAlignment.center,
            children: <Widget>[
              if (widget.readOnly)
                _image(theme, metrics, texts)
              else
                _control(theme, metrics, texts, isDisabled: isDisabled),
              ?caption,
            ],
          ),
        ),
      ),
    );
  }

  /// The icons as an image.
  Widget _image(
    OhmyuiThemeData theme,
    _RatingMetrics metrics,
    OhmyuiRatingMessages texts,
  ) {
    return Semantics(
      container: true,
      image: true,
      label: <String>[
        if (widget.label != '') widget.label else widget.semanticLabel,
        ratingImageName(
          widget.value,
          max: widget.max,
          texts: texts,
          language: OhmyuiI18n.languageOf(context),
        ),
        ratingLabel(widget.value, widget.labels),
      ].where((String text) => text != '').join(', '),
      child: ExcludeSemantics(child: _icons(theme, metrics)),
    );
  }

  /// The icons that the user can press.
  Widget _control(
    OhmyuiThemeData theme,
    _RatingMetrics metrics,
    OhmyuiRatingMessages texts, {
    required bool isDisabled,
  }) {
    final double? value = widget.value;
    final double width =
        widget.max * metrics.icon + (widget.max - 1) * metrics.gap;
    final bool isLtr = Directionality.of(context) == TextDirection.ltr;
    double valueAt(Offset position) => ratingAt(
      isLtr ? position.dx : math.max(width, touchTargetSize) - position.dx,
      size: metrics.icon,
      gap: metrics.gap,
      max: widget.max,
      allowHalf: widget.allowHalf,
    );
    String nameOf(double? value) => value == null
        ? texts.notRated
        : <String>[
            ratingValueName(
              value,
              max: widget.max,
              isStar: widget.icon == null,
              texts: texts,
              language: OhmyuiI18n.languageOf(context),
            ),
            ratingLabel(value, widget.labels),
          ].where((String text) => text != '').join(', ');

    final bool canIncrease =
        !isDisabled && (value == null || value < widget.max);
    // With a screen reader, a step below the lowest value clears the rating.
    final double? lower = value == null || _step(-1) < value ? _step(-1) : null;
    final bool canDecrease =
        !isDisabled && value != null && (lower != null || widget.clearable);

    return Semantics(
      container: true,
      slider: true,
      enabled: !isDisabled,
      label: <String>[
        widget.label,
        widget.semanticLabel,
        texts.label,
      ].firstWhere((String text) => text != ''),
      value: nameOf(value),
      increasedValue: canIncrease ? nameOf(_step(1)) : null,
      decreasedValue: canDecrease ? nameOf(lower) : null,
      hint: <String>[
        widget.errorMessage,
        widget.successMessage,
        widget.hint,
      ].firstWhere((String text) => text != '', orElse: () => ''),
      isRequired: widget.required,
      validationResult: widget.errorMessage != ''
          ? SemanticsValidationResult.invalid
          : SemanticsValidationResult.none,
      onIncrease: canIncrease ? () => _change(_step(1)) : null,
      onDecrease: canDecrease ? () => _change(lower) : null,
      child: Focus(
        focusNode: _focusNode,
        canRequestFocus: !isDisabled,
        onFocusChange: (bool hasFocus) => setState(() {}),
        onKeyEvent: _handleKey,
        child: MouseRegion(
          cursor: WidgetStateMouseCursor.adaptiveClickable.resolve(
            const <WidgetState>{},
          ),
          onHover: (PointerHoverEvent event) =>
              _setPreview(valueAt(event.localPosition), isHovered: true),
          onExit: (PointerExitEvent event) => _setPreview(null),
          child: GestureDetector(
            behavior: HitTestBehavior.opaque,
            excludeFromSemantics: true,
            dragStartBehavior: DragStartBehavior.down,
            // Two fingers on a trackpad scroll the page.
            supportedDevices: const <PointerDeviceKind>{
              PointerDeviceKind.touch,
              PointerDeviceKind.mouse,
              PointerDeviceKind.stylus,
              PointerDeviceKind.invertedStylus,
              PointerDeviceKind.unknown,
            },
            onTapUp: (TapUpDetails details) =>
                _press(valueAt(details.localPosition)),
            onHorizontalDragStart: (DragStartDetails details) =>
                _setPreview(valueAt(details.localPosition)),
            onHorizontalDragUpdate: (DragUpdateDetails details) =>
                _setPreview(valueAt(details.localPosition)),
            onHorizontalDragEnd: (DragEndDetails details) {
              final double? value = _preview;
              _setPreview(null);
              if (value != null) _change(value);
            },
            onHorizontalDragCancel: () => _setPreview(null),
            child: SizedBox(
              width: math.max(width, touchTargetSize),
              height: math.max(metrics.icon, touchTargetSize),
              child: Align(
                alignment: AlignmentDirectional.centerStart,
                child: ExcludeSemantics(child: _icons(theme, metrics)),
              ),
            ),
          ),
        ),
      ),
    );
  }

  Widget _icons(OhmyuiThemeData theme, _RatingMetrics metrics) {
    final double? shown = _preview ?? widget.value;
    final int hovered = _isHovered && !isTouchPlatform && _preview != null
        ? _preview!.ceil() - 1
        : -1;
    final int focused =
        _focusNode.hasFocus &&
            FocusManager.instance.highlightMode ==
                FocusHighlightMode.traditional
        ? math.max(0, (widget.value ?? 0).ceil() - 1)
        : -1;
    final bool reducesMotion = reducesMotionOf(context);
    return Row(
      mainAxisSize: MainAxisSize.min,
      spacing: metrics.gap,
      children: <Widget>[
        for (final (int index, double fill) in ratingFills(
          shown,
          widget.max,
        ).indexed)
          AnimatedScale(
            scale: index == hovered && !reducesMotion ? 1.15 : 1,
            duration: OhmyuiTokens.transitionDurationFast,
            curve: OhmyuiTokens.transitionEasingEaseInOut,
            child: CustomPaint(
              painter: SurfacePainter(
                radius: OhmyuiTokens.radiusXs,
                ringColor: index == focused
                    ? _focusColorOf(theme.colors)
                    : null,
                ringOffset: 0,
              ),
              child: SizedBox.square(
                dimension: metrics.icon,
                child: _icon(theme, metrics.icon, fill),
              ),
            ),
          ),
      ],
    );
  }

  /// The empty icon and, over it, the part of the filled one.
  Widget _icon(OhmyuiThemeData theme, double size, double fill) {
    final OhmyuiColors colors = theme.colors;
    final Color line = widget.errorMessage != ''
        ? colors.error.strong
        : widget.successMessage != ''
        ? colors.success.strong
        : colors.borderControl;
    final OhmyuiColorSet? color = _colorOf(colors);
    final Color accent = color?.strong ?? colors.neutral.shade700;
    final Widget? icon = widget.icon;
    Widget colored(Widget icon, Color color) => IconTheme.merge(
      data: IconThemeData(color: color, size: size),
      child: Center(child: icon),
    );
    final Widget filled = icon == null
        ? FilledStar(
            size: size,
            color: accent,
            fill: color == null
                ? colors.neutral.shade400
                : theme.isDark
                ? color.light
                : color.dark,
          )
        : colored(widget.filledIcon ?? icon, accent);
    return Stack(
      fit: StackFit.expand,
      children: <Widget>[
        if (icon == null)
          FilledStar(size: size, color: line, fill: colors.neutral.shade100)
        else
          colored(icon, line),
        TweenAnimationBuilder<double>(
          tween: Tween<double>(end: fill),
          duration: reducesMotionOf(context)
              ? Duration.zero
              : OhmyuiTokens.transitionDurationFast,
          curve: OhmyuiTokens.transitionEasingEaseInOut,
          builder: (BuildContext context, double fill, Widget? child) =>
              ClipRect(
                clipper: _FillClipper(
                  fill,
                  isLtr: Directionality.of(context) == TextDirection.ltr,
                ),
                child: child,
              ),
          child: filled,
        ),
      ],
    );
  }

  /// The number and the text of the value, next to the icons.
  Widget? _caption(OhmyuiThemeData theme, _RatingMetrics metrics) {
    final double? shown = _preview ?? widget.value;
    final String number = widget.showValue && shown != null
        ? ratingNumber(shown, OhmyuiI18n.languageOf(context))
        : '';
    final String text = ratingLabel(shown, widget.labels);
    if (number == '' && text == '') return null;
    final TextStyle style = TextStyle(
      fontSize: metrics.text,
      height: OhmyuiTokens.fontLineHeightTight,
      leadingDistribution: TextLeadingDistribution.even,
      decoration: TextDecoration.none,
    );
    return ExcludeSemantics(
      child: Row(
        mainAxisSize: MainAxisSize.min,
        crossAxisAlignment: CrossAxisAlignment.baseline,
        textBaseline: TextBaseline.alphabetic,
        spacing: OhmyuiTokens.spacing2,
        children: <Widget>[
          if (number != '')
            Text(
              number,
              style: style.copyWith(
                color: theme.colors.textDefault,
                fontFamily: theme.headingFontFamily,
                fontWeight: OhmyuiTokens.fontWeightSemibold,
                fontFeatures: const <FontFeature>[FontFeature.tabularFigures()],
              ),
            ),
          if (text != '')
            Flexible(
              child: Text(
                text,
                style: style.copyWith(
                  color: theme.colors.textMuted,
                  fontFamily: theme.bodyFontFamily,
                  fontWeight: OhmyuiTokens.fontWeightMedium,
                ),
              ),
            ),
        ],
      ),
    );
  }

  Color _focusColorOf(OhmyuiColors colors) =>
      _colorOf(colors)?.focus ?? colors.borderControlHover;

  /// Colors of the filled icons, null for gray.
  OhmyuiColorSet? _colorOf(OhmyuiColors colors) => switch (widget.variant) {
    OhmyuiRatingVariant.primary => colors.primary,
    OhmyuiRatingVariant.secondary => colors.secondary,
    OhmyuiRatingVariant.tertiary => colors.tertiary,
    OhmyuiRatingVariant.success => colors.success,
    OhmyuiRatingVariant.warning => colors.warning,
    OhmyuiRatingVariant.error => colors.error,
    OhmyuiRatingVariant.info => colors.info,
    OhmyuiRatingVariant.neutral => null,
  };
}

/// Shows the first part of an icon.
class _FillClipper extends CustomClipper<Rect> {
  const _FillClipper(this.fill, {required this.isLtr});

  final double fill;
  final bool isLtr;

  @override
  Rect getClip(Size size) {
    final double width = fill * size.width;
    return Rect.fromLTWH(isLtr ? 0 : size.width - width, 0, width, size.height);
  }

  @override
  bool shouldReclip(_FillClipper oldClipper) =>
      fill != oldClipper.fill || isLtr != oldClipper.isLtr;
}

/// Size of the icons and of the texts, and space between the icons.
typedef _RatingMetrics = ({double icon, double gap, double text});

_RatingMetrics _metricsOf(OhmyuiRatingSize size) => switch (size) {
  OhmyuiRatingSize.xs => (
    icon: OhmyuiTokens.iconSizeMd,
    gap: OhmyuiTokens.spacing0_5,
    text: OhmyuiTokens.fontSizeXs,
  ),
  OhmyuiRatingSize.sm => (
    icon: OhmyuiTokens.iconSizeXl,
    gap: OhmyuiTokens.spacing0_5,
    text: OhmyuiTokens.fontSizeSm,
  ),
  OhmyuiRatingSize.md => (
    icon: OhmyuiTokens.spacing6,
    gap: OhmyuiTokens.spacing1,
    text: OhmyuiTokens.fontSizeMd,
  ),
  OhmyuiRatingSize.lg => (
    icon: OhmyuiTokens.spacing8,
    gap: OhmyuiTokens.spacing1,
    text: OhmyuiTokens.fontSizeLg,
  ),
  OhmyuiRatingSize.xl => (
    icon: OhmyuiTokens.spacing10,
    gap: OhmyuiTokens.spacing1_5,
    text: OhmyuiTokens.fontSizeXl,
  ),
};
