// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file slider.dart
// @description OhmyuiSlider: a value or a range picked along a track, with a
// label, the current value, marks, a hint and the validation messages, in eight
// colors and four sizes.

import 'dart:math' as math;

import 'package:flutter/foundation.dart';
import 'package:flutter/gestures.dart';
import 'package:flutter/semantics.dart';
import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';

import '../field/control_colors.dart';
import '../field/field_feedback.dart';
import '../field/field_texts.dart';
import '../field/fieldset.dart';
import '../i18n/i18n.dart';
import '../i18n/messages.dart';
import '../number_input/number_text.dart';
import '../theme/theme.dart';
import '../tokens/colors.dart';
import '../tokens/tokens.dart';
import '../utils/animated_surface.dart';
import '../utils/touch_target.dart';
import 'slider_values.dart';

/// Color of the filled part and of the thumbs of an [OhmyuiSlider].
enum OhmyuiSliderVariant {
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

/// Size of the track and of the thumbs of an [OhmyuiSlider].
enum OhmyuiSliderSize {
  /// Thumb of 14 pixels.
  xs,

  /// Thumb of 16 pixels.
  sm,

  /// Thumb of 20 pixels.
  md,

  /// Thumb of 24 pixels.
  lg,
}

/// Start and end of the range of an [OhmyuiSlider.range].
typedef OhmyuiSliderRange = ({double start, double end});

/// Mark on the track of an [OhmyuiSlider].
@immutable
class OhmyuiSliderMark {
  /// Creates a mark.
  const OhmyuiSliderMark(this.value, {this.label = ''});

  /// Value where the mark is.
  final double value;

  /// Text below the mark.
  final String label;
}

/// Value, or range, picked along a track.
///
/// The application keeps the value: `onChanged` gets the new one while the
/// thumb moves, and the slider shows it when it is built again with it. A value
/// between two steps moves to the nearest one.
///
/// The arrows move the focused thumb by one step, Page Up and Page Down by a
/// tenth of the track, Home and End to its ends.
///
/// ```dart
/// OhmyuiSlider(
///   label: 'Volume',
///   value: volume,
///   showValue: true,
///   onChanged: (double value) => setState(() => volume = value),
/// )
/// ```
class OhmyuiSlider extends StatefulWidget {
  /// Creates a slider with one value.
  const OhmyuiSlider({
    super.key,
    this.label = '',
    this.semanticLabel = '',
    this.hint = '',
    this.errorMessage = '',
    this.successMessage = '',
    this.variant = OhmyuiSliderVariant.primary,
    this.size = OhmyuiSliderSize.md,
    this.min = 0,
    this.max = 100,
    this.step = 1,
    this.marks = const <OhmyuiSliderMark>[],
    this.showValue = false,
    this.formatValue,
    this.disabled = false,
    required double this.value,
    required this.onChanged,
    this.onChangeEnd,
  }) : range = null,
       onRangeChanged = null,
       onRangeChangeEnd = null;

  /// Creates a slider with a start and an end.
  const OhmyuiSlider.range({
    super.key,
    this.label = '',
    this.semanticLabel = '',
    this.hint = '',
    this.errorMessage = '',
    this.successMessage = '',
    this.variant = OhmyuiSliderVariant.primary,
    this.size = OhmyuiSliderSize.md,
    this.min = 0,
    this.max = 100,
    this.step = 1,
    this.marks = const <OhmyuiSliderMark>[],
    this.showValue = false,
    this.formatValue,
    this.disabled = false,
    required OhmyuiSliderRange value,
    required ValueChanged<OhmyuiSliderRange>? onChanged,
    ValueChanged<OhmyuiSliderRange>? onChangeEnd,
  }) : range = value,
       value = null,
       onRangeChanged = onChanged,
       onRangeChangeEnd = onChangeEnd,
       onChanged = null,
       onChangeEnd = null;

  /// Name of the value, above the track.
  final String label;

  /// Name that screen readers read without a [label].
  final String semanticLabel;

  /// Help text below the slider. An error or success message replaces it.
  final String hint;

  /// Error message below the slider. When set, the slider is in the error
  /// state.
  final String errorMessage;

  /// Success message below the slider.
  final String successMessage;

  /// Color of the filled part of the track and of the thumbs.
  final OhmyuiSliderVariant variant;

  /// Size of the track and of the thumbs.
  final OhmyuiSliderSize size;

  /// Lowest value.
  final double min;

  /// Highest value.
  final double max;

  /// Distance between two values.
  final double step;

  /// Marks on the track.
  final List<OhmyuiSliderMark> marks;

  /// Whether the current value is above the track, next to the label.
  final bool showValue;

  /// Text of a value, such as `(double value) => '$value €'`, also for screen
  /// readers. When null, the number.
  final String Function(double value)? formatValue;

  /// Whether the slider is disabled. It is also disabled when its group is, or
  /// without the function to call when the value changes.
  final bool disabled;

  /// Current value of a slider with one.
  final double? value;

  /// Current values of a slider with a start and an end.
  final OhmyuiSliderRange? range;

  /// Called with the new value while the user moves the thumb.
  final ValueChanged<double>? onChanged;

  /// Called with the new value when the user releases the thumb, or changes it
  /// with the keyboard.
  final ValueChanged<double>? onChangeEnd;

  /// Called with the new range while the user moves a thumb.
  final ValueChanged<OhmyuiSliderRange>? onRangeChanged;

  /// Called with the new range when the user releases a thumb, or changes it
  /// with the keyboard.
  final ValueChanged<OhmyuiSliderRange>? onRangeChangeEnd;

  @override
  State<OhmyuiSlider> createState() => _OhmyuiSliderState();
}

class _OhmyuiSliderState extends State<OhmyuiSlider> {
  final GlobalKey _controlKey = GlobalKey();
  final List<FocusNode> _nodes = <FocusNode>[FocusNode(), FocusNode()];

  /// Values of the thumbs while the user moves one of them.
  List<double>? _moved;

  /// Index of the thumb that a pointer moves, that is under the mouse, that has
  /// the focus of the keyboard and that moved last.
  int? _dragged;
  int? _hovered;
  int? _focused;
  int _last = 1;

  /// Space between the pointer and the center of the thumb that it moves.
  double _grab = 0;

  SliderLimits get _limits =>
      (min: widget.min, max: widget.max, step: widget.step);

  bool get _isRange => widget.range != null;

  /// Values of the thumbs: one, or the start and the end.
  List<double> get _thumbs => sliderThumbs(switch (widget.range) {
    null => <double>[widget.value!],
    (:final double start, :final double end) => <double>[start, end],
  }, _limits);

  double get _thumbSize => _metricsOf(widget.size).thumb;

  bool get _isLtr => Directionality.of(context) == TextDirection.ltr;

  @override
  void dispose() {
    for (final FocusNode node in _nodes) {
      node.dispose();
    }
    super.dispose();
  }

  /// Moves a thumb, and tells it to the application when its value changes.
  void _move(int index, double value) {
    final List<double> thumbs = _moved ?? _thumbs;
    final List<double> next = moveThumb(thumbs, index, value, _limits);
    if (next[index] == thumbs[index]) return;
    _moved = next;
    if (_isRange) {
      widget.onRangeChanged!((start: next.first, end: next.last));
    } else {
      widget.onChanged!(next.first);
    }
  }

  /// Tells to the application that the user finished to move a thumb.
  void _finish() {
    final List<double>? moved = _moved;
    if (moved == null) return;
    _moved = null;
    if (_isRange) {
      widget.onRangeChangeEnd?.call((start: moved.first, end: moved.last));
    } else {
      widget.onChangeEnd?.call(moved.first);
    }
  }

  /// Width that the center of a thumb can cross.
  double get _reach => _controlKey.currentContext!.size!.width - _thumbSize;

  /// Value at a distance from the left of the slider.
  double _valueAt(double x) {
    final double reach = _reach;
    final double share = reach <= 0
        ? 0
        : ((x - _thumbSize / 2) / reach).clamp(0, 1);
    return widget.min +
        (_isLtr ? share : 1 - share) * (widget.max - widget.min);
  }

  /// Moves the nearest thumb to the pointer, which can go on from there.
  void _press(double x, {required bool takesFocus}) {
    final List<double> thumbs = _thumbs;
    final int index = nearestThumb(thumbs, _valueAt(x), _limits);
    final double share = shareOf(thumbs[index], _limits);
    final double center =
        _thumbSize / 2 + (_isLtr ? share : 1 - share) * _reach;
    // A thumb taken by its edge does not jump.
    _grab = (x - center).abs() <= _thumbSize / 2 ? x - center : 0;
    setState(() {
      _dragged = index;
      _last = index;
      _focused = null;
    });
    if (takesFocus) _nodes[index].requestFocus();
    _move(index, _valueAt(x - _grab));
  }

  void _drag(double x) {
    if (_dragged case final int index) _move(index, _valueAt(x - _grab));
  }

  void _release() {
    if (_dragged == null) return;
    setState(() => _dragged = null);
    _finish();
  }

  void _handleFocusChanged(int index, bool hasFocus) {
    setState(() {
      if (hasFocus) {
        _last = index;
        // A thumb pressed with the mouse has the focus without the ring.
        _focused = _dragged == null ? index : null;
      } else if (_focused == index) {
        _focused = null;
      }
    });
  }

  KeyEventResult _handleKey(int index, KeyEvent event) {
    if (event is KeyUpEvent) return KeyEventResult.ignored;
    final double value = _thumbs[index];
    final double step = widget.step;
    final double page = math.max(step, (widget.max - widget.min) / 10);
    final double? next = switch (event.logicalKey) {
      LogicalKeyboardKey.arrowUp => value + step,
      LogicalKeyboardKey.arrowDown => value - step,
      LogicalKeyboardKey.arrowRight => value + (_isLtr ? step : -step),
      LogicalKeyboardKey.arrowLeft => value - (_isLtr ? step : -step),
      LogicalKeyboardKey.pageUp => value + page,
      LogicalKeyboardKey.pageDown => value - page,
      LogicalKeyboardKey.home => widget.min,
      LogicalKeyboardKey.end => widget.max,
      _ => null,
    };
    if (next == null) return KeyEventResult.ignored;
    if (_focused != index) setState(() => _focused = index);
    _move(index, next);
    _finish();
    return KeyEventResult.handled;
  }

  @override
  Widget build(BuildContext context) {
    final bool isDisabled =
        widget.disabled ||
        (_isRange ? widget.onRangeChanged == null : widget.onChanged == null) ||
        FieldsetScope.disabledOf(context);
    final OhmyuiThemeData theme = OhmyuiTheme.of(context);
    final _SliderMetrics metrics = _metricsOf(widget.size);
    final List<double> thumbs = _thumbs;
    final double height = math.max(
      metrics.thumb,
      OhmyuiTokens.controlTargetMin,
    );
    // On a phone the space around the slider responds to the fingers too.
    final double inset = math.max(0, (touchTargetSize - height) / 2);
    final double gap = math.max(0, OhmyuiTokens.spacing1_5 - inset);
    final List<_Mark> marks = _marksOf(thumbs);
    final FieldFeedback message = FieldFeedback(
      hint: widget.hint,
      errorMessage: widget.errorMessage,
      successMessage: widget.successMessage,
      hintColor: theme.colors.textSubtle,
    );

    return Column(
      mainAxisSize: MainAxisSize.min,
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: <Widget>[
        if (widget.label != '' || widget.showValue)
          Padding(
            padding: EdgeInsets.only(bottom: gap),
            child: _header(theme, thumbs, isDisabled: isDisabled),
          ),
        IgnorePointer(
          ignoring: isDisabled,
          child: Opacity(
            opacity: isDisabled ? 0.6 : 1,
            child: Stack(
              children: <Widget>[
                SizedBox(
                  height: height + 2 * inset,
                  child: _control(
                    theme,
                    metrics,
                    thumbs,
                    marks,
                    isDisabled: isDisabled,
                  ),
                ),
                if (marks.isNotEmpty)
                  Padding(
                    padding: EdgeInsets.only(
                      top: height + inset,
                      left: metrics.thumb / 2,
                      right: metrics.thumb / 2,
                    ),
                    child: IgnorePointer(child: _markLabels(theme, marks)),
                  ),
              ],
            ),
          ),
        ),
        if (message.isNotEmpty)
          Padding(
            padding: EdgeInsets.only(
              top: marks.isEmpty ? gap : OhmyuiTokens.spacing1_5,
            ),
            child: message,
          ),
      ],
    );
  }

  /// The label and the current value.
  Widget _header(
    OhmyuiThemeData theme,
    List<double> thumbs, {
    required bool isDisabled,
  }) {
    const TextStyle style = TextStyle(
      fontSize: OhmyuiTokens.fontSizeSm,
      fontWeight: OhmyuiTokens.fontWeightSemibold,
      height: OhmyuiTokens.fontLineHeightTight,
    );
    return Row(
      crossAxisAlignment: CrossAxisAlignment.baseline,
      textBaseline: TextBaseline.alphabetic,
      spacing: OhmyuiTokens.spacing3,
      children: <Widget>[
        Expanded(
          child: GestureDetector(
            excludeFromSemantics: true,
            onTap: isDisabled ? null : _nodes.first.requestFocus,
            child: FieldLabel(
              widget.label,
              required: false,
              style: style.copyWith(color: theme.colors.neutral.shade600),
            ),
          ),
        ),
        if (widget.showValue)
          ExcludeSemantics(
            child: Text(
              thumbs.map(_textOf).join(' – '),
              maxLines: 1,
              style: style.copyWith(
                color: theme.colors.textDefault,
                fontFamily: theme.bodyFontFamily,
                fontFeatures: const <FontFeature>[FontFeature.tabularFigures()],
                leadingDistribution: TextLeadingDistribution.even,
                decoration: TextDecoration.none,
              ),
            ),
          ),
      ],
    );
  }

  /// The track with its thumbs.
  Widget _control(
    OhmyuiThemeData theme,
    _SliderMetrics metrics,
    List<double> thumbs,
    List<_Mark> marks, {
    required bool isDisabled,
  }) {
    final ControlColors colors = controlColorsOf(
      theme.colors,
      _colorOf(theme.colors),
    );
    final int top = topThumb(thumbs, _last, _limits);
    return MouseRegion(
      cursor: WidgetStateMouseCursor.adaptiveClickable.resolve(<WidgetState>{
        if (isDisabled) WidgetState.disabled,
      }),
      // The whole track belongs to a single thumb.
      onEnter: _isRange ? null : (_) => setState(() => _hovered = 0),
      onExit: _isRange ? null : (_) => setState(() => _hovered = null),
      child: Listener(
        onPointerDown: (PointerDownEvent event) {
          if (event.kind == PointerDeviceKind.mouse &&
              event.buttons == kPrimaryButton) {
            _press(event.localPosition.dx, takesFocus: true);
          }
        },
        onPointerUp: (PointerUpEvent event) {
          if (event.kind == PointerDeviceKind.mouse) _release();
        },
        child: GestureDetector(
          key: _controlKey,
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
          // A finger can also scroll the page: the slider waits for a tap or
          // for a move along the track.
          onTapUp: (TapUpDetails details) {
            if (details.kind == PointerDeviceKind.mouse) return;
            _press(details.localPosition.dx, takesFocus: false);
            _release();
          },
          onHorizontalDragStart: (DragStartDetails details) {
            if (_dragged == null) {
              _press(details.localPosition.dx, takesFocus: false);
            }
          },
          onHorizontalDragUpdate: (DragUpdateDetails details) =>
              _drag(details.localPosition.dx),
          onHorizontalDragEnd: (DragEndDetails details) => _release(),
          onHorizontalDragCancel: _release,
          child: CustomPaint(
            painter: _TrackPainter(
              thumb: metrics.thumb,
              height: metrics.track,
              start: _isRange ? shareOf(thumbs.first, _limits) : null,
              end: shareOf(thumbs.last, _limits),
              track: theme.colors.borderControl,
              accent: colors.accent,
              tick: theme.colors.neutral.shade0,
              activeTick: colors.mark,
              marks: marks,
              isLtr: _isLtr,
            ),
            child: Stack(
              children: <Widget>[
                for (final int index in <int>[if (_isRange) 1 - top, top])
                  Positioned.fill(
                    key: ValueKey<int>(index),
                    child: _thumb(
                      theme,
                      colors,
                      index,
                      thumbs,
                      isDisabled: isDisabled,
                    ),
                  ),
              ],
            ),
          ),
        ),
      ),
    );
  }

  /// Thumb with its focus and what screen readers read.
  Widget _thumb(
    OhmyuiThemeData theme,
    ControlColors colors,
    int index,
    List<double> thumbs, {
    required bool isDisabled,
  }) {
    final double size = _thumbSize;
    final bool isFocused =
        _focused == index &&
        FocusManager.instance.highlightMode == FocusHighlightMode.traditional;
    final bool isActive = _hovered == index || _dragged == index;
    final Widget circle = AnimatedSurface(
      radius: OhmyuiTokens.radiusFull,
      color: theme.colors.neutral.shade0,
      borderColor: colors.accent,
      borderWidth: OhmyuiTokens.borderWidthSm,
      ringColor: isFocused
          ? colors.focus
          : colors.accent.withValues(alpha: isActive ? 0.16 : 0),
      ringWidth: isFocused
          ? 3
          : isActive
          ? 6
          : 0,
      ringOffset: 0,
      shadows: OhmyuiTokens.shadowSm,
      child: SizedBox.square(dimension: size),
    );
    final AlignmentDirectional place = AlignmentDirectional(
      2 * shareOf(thumbs[index], _limits) - 1,
      0,
    );
    // Screen readers find a single thumb on the whole slider, and the two of a
    // range where they are.
    return _isRange
        ? Align(
            alignment: place,
            child: _handle(
              index,
              thumbs,
              isDisabled: isDisabled,
              child: MouseRegion(
                onEnter: (_) => setState(() => _hovered = index),
                onExit: (_) => setState(() => _hovered = null),
                child: circle,
              ),
            ),
          )
        : _handle(
            index,
            thumbs,
            isDisabled: isDisabled,
            child: Align(alignment: place, child: circle),
          );
  }

  Widget _handle(
    int index,
    List<double> thumbs, {
    required bool isDisabled,
    required Widget child,
  }) {
    final OhmyuiSliderMessages texts = OhmyuiI18n.of(context).slider;
    final String name = widget.label != ''
        ? widget.label
        : widget.semanticLabel;
    // As the native sliders, a tenth of the track on iOS and a twentieth on the
    // other platforms.
    final double step = math.max(
      widget.step,
      (widget.max - widget.min) /
          (defaultTargetPlatform == TargetPlatform.iOS ? 10 : 20),
    );
    double after(double change) =>
        moveThumb(thumbs, index, thumbs[index] + change, _limits)[index];
    void adjust(double change) {
      _move(index, after(change));
      _finish();
    }

    return Semantics(
      container: true,
      slider: true,
      enabled: !isDisabled,
      label: <String>[
        name,
        if (_isRange) index == 0 ? texts.start : texts.end,
      ].where((String text) => text != '').join(', '),
      value: _textOf(thumbs[index]),
      increasedValue: isDisabled ? null : _textOf(after(step)),
      decreasedValue: isDisabled ? null : _textOf(after(-step)),
      hint: <String>[
        widget.errorMessage,
        widget.successMessage,
        widget.hint,
      ].firstWhere((String text) => text != '', orElse: () => ''),
      validationResult: widget.errorMessage != ''
          ? SemanticsValidationResult.invalid
          : SemanticsValidationResult.none,
      onIncrease: isDisabled ? null : () => adjust(step),
      onDecrease: isDisabled ? null : () => adjust(-step),
      child: Focus(
        focusNode: _nodes[index],
        canRequestFocus: !isDisabled,
        onFocusChange: (bool hasFocus) => _handleFocusChanged(index, hasFocus),
        onKeyEvent: (FocusNode node, KeyEvent event) =>
            _handleKey(index, event),
        child: child,
      ),
    );
  }

  /// Texts of the marks, below them.
  Widget _markLabels(OhmyuiThemeData theme, List<_Mark> marks) {
    return ExcludeSemantics(
      child: SizedBox(
        height:
            MediaQuery.textScalerOf(context).scale(OhmyuiTokens.fontSizeXs) *
            OhmyuiTokens.fontLineHeightSnug,
        child: Stack(
          children: <Widget>[
            for (final _Mark mark in marks)
              Positioned.fill(
                child: Align(
                  alignment: AlignmentDirectional(2 * mark.share - 1, 0),
                  // Without a width of its own, the text has its center there.
                  child: SizedBox(
                    width: 0,
                    child: OverflowBox(
                      maxWidth: double.infinity,
                      child: Text(
                        mark.label,
                        maxLines: 1,
                        style: TextStyle(
                          color: mark.isActive
                              ? theme.colors.textDefault
                              : theme.colors.textSubtle,
                          fontFamily: theme.bodyFontFamily,
                          fontSize: OhmyuiTokens.fontSizeXs,
                          height: OhmyuiTokens.fontLineHeightSnug,
                          leadingDistribution: TextLeadingDistribution.even,
                          decoration: TextDecoration.none,
                        ),
                      ),
                    ),
                  ),
                ),
              ),
          ],
        ),
      ),
    );
  }

  /// Marks inside the limits. The active ones are in the filled part.
  List<_Mark> _marksOf(List<double> thumbs) => <_Mark>[
    for (final OhmyuiSliderMark mark in widget.marks)
      if (mark.value >= widget.min && mark.value <= widget.max)
        (
          share: shareOf(mark.value, _limits),
          label: mark.label,
          isActive:
              mark.value <= thumbs.last &&
              (!_isRange || mark.value >= thumbs.first),
        ),
  ];

  String _textOf(double value) =>
      widget.formatValue?.call(value) ??
      formatNumber(value, language: OhmyuiI18n.languageOf(context));

  /// Colors of the slider, null for gray. The error state wins over the
  /// variant.
  OhmyuiColorSet? _colorOf(OhmyuiColors colors) => widget.errorMessage != ''
      ? colors.error
      : switch (widget.variant) {
          OhmyuiSliderVariant.primary => colors.primary,
          OhmyuiSliderVariant.secondary => colors.secondary,
          OhmyuiSliderVariant.tertiary => colors.tertiary,
          OhmyuiSliderVariant.success => colors.success,
          OhmyuiSliderVariant.warning => colors.warning,
          OhmyuiSliderVariant.error => colors.error,
          OhmyuiSliderVariant.info => colors.info,
          OhmyuiSliderVariant.neutral => null,
        };
}

/// Mark in its place along the track, from 0 to 1.
typedef _Mark = ({double share, String label, bool isActive});

/// Paints the track, its filled part and its marks. The center of a thumb goes
/// from half a thumb after the start of the track to half a thumb before its
/// end.
class _TrackPainter extends CustomPainter {
  const _TrackPainter({
    required this.thumb,
    required this.height,
    required this.start,
    required this.end,
    required this.track,
    required this.accent,
    required this.tick,
    required this.activeTick,
    required this.marks,
    required this.isLtr,
  });

  static const double _tickSize = OhmyuiTokens.spacing1;

  /// Size of the thumbs.
  final double thumb;

  /// Height of the track.
  final double height;

  /// Start of the filled part, null for the one of the track.
  final double? start;

  /// End of the filled part.
  final double end;

  final Color track;
  final Color accent;
  final Color tick;
  final Color activeTick;
  final List<_Mark> marks;
  final bool isLtr;

  @override
  void paint(Canvas canvas, Size size) {
    if (!isLtr) {
      canvas
        ..translate(size.width, 0)
        ..scale(-1, 1);
    }
    final double middle = size.height / 2;
    double placeOf(double share) => thumb / 2 + share * (size.width - thumb);
    void paintLine(double from, double to, Color color) => canvas.drawRRect(
      RRect.fromLTRBR(
        from,
        middle - height / 2,
        to,
        middle + height / 2,
        Radius.circular(height / 2),
      ),
      Paint()..color = color,
    );

    paintLine(0, size.width, track);
    paintLine(
      switch (start) {
        null => 0,
        final double start => placeOf(start),
      },
      placeOf(end),
      accent,
    );
    for (final _Mark mark in marks) {
      canvas.drawCircle(
        Offset(placeOf(mark.share), middle),
        _tickSize / 2,
        Paint()..color = mark.isActive ? activeTick : tick,
      );
    }
  }

  @override
  bool shouldRepaint(_TrackPainter oldDelegate) =>
      thumb != oldDelegate.thumb ||
      height != oldDelegate.height ||
      start != oldDelegate.start ||
      end != oldDelegate.end ||
      track != oldDelegate.track ||
      accent != oldDelegate.accent ||
      tick != oldDelegate.tick ||
      activeTick != oldDelegate.activeTick ||
      isLtr != oldDelegate.isLtr ||
      !listEquals(marks, oldDelegate.marks);
}

/// Size of the thumbs and height of the track.
typedef _SliderMetrics = ({double thumb, double track});

_SliderMetrics _metricsOf(OhmyuiSliderSize size) => switch (size) {
  OhmyuiSliderSize.xs => (
    thumb: OhmyuiTokens.spacing3_5,
    track: OhmyuiTokens.spacing1,
  ),
  OhmyuiSliderSize.sm => (
    thumb: OhmyuiTokens.spacing4,
    track: OhmyuiTokens.spacing1,
  ),
  OhmyuiSliderSize.md => (
    thumb: OhmyuiTokens.spacing5,
    track: OhmyuiTokens.spacing1_5,
  ),
  OhmyuiSliderSize.lg => (
    thumb: OhmyuiTokens.spacing6,
    track: OhmyuiTokens.spacing2,
  ),
};
