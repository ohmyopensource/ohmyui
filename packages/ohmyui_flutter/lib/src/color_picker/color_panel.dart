// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file color_panel.dart
// @description Dialog of a color field: the area of the saturation and of the
// brightness, the sliders of the hue and of the opacity, the sample of the
// color, the button that picks one from the screen and the suggested colors.

import 'dart:math' as math;

import 'package:flutter/foundation.dart';
import 'package:flutter/gestures.dart';
import 'package:flutter/rendering.dart' show OverflowBoxFit;
import 'package:flutter/semantics.dart';
import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';

import '../i18n/i18n.dart';
import '../i18n/interpolate.dart';
import '../i18n/messages.dart';
import '../icons/icons.dart';
import '../theme/theme.dart';
import '../tokens/colors.dart';
import '../tokens/tokens.dart';
import '../utils/css_paint.dart';
import '../utils/pressable.dart';
import '../utils/touch_target.dart';
import 'color_paint.dart';

/// Size of the dialog, with its measures.
enum ColorPanelSize {
  /// 190 pixels wide.
  sm(
    width: 190,
    thumb: OhmyuiTokens.spacing4,
    sliderThumb: OhmyuiTokens.spacing4,
    track: OhmyuiTokens.spacing3,
    sample: OhmyuiTokens.spacing8,
    swatch: OhmyuiTokens.spacing6,
  ),

  /// 230 pixels wide.
  md(
    width: 230,
    thumb: OhmyuiTokens.spacing5,
    sliderThumb: OhmyuiTokens.spacing4,
    track: OhmyuiTokens.spacing3,
    sample: OhmyuiTokens.spacing8,
    swatch: OhmyuiTokens.spacing6,
  ),

  /// 270 pixels wide.
  lg(
    width: 270,
    thumb: OhmyuiTokens.spacing6,
    sliderThumb: OhmyuiTokens.spacing5,
    track: OhmyuiTokens.spacing3_5,
    sample: OhmyuiTokens.spacing10,
    swatch: OhmyuiTokens.spacing7,
  );

  const ColorPanelSize({
    required this.width,
    required this.thumb,
    required this.sliderThumb,
    required this.track,
    required this.sample,
    required this.swatch,
  });

  /// Width of the content.
  final double width;

  /// Diameter of the thumb of the area.
  final double thumb;

  /// Diameter of the thumbs of the sliders.
  final double sliderThumb;

  /// Height of the tracks of the sliders.
  final double track;

  /// Diameter of the sample.
  final double sample;

  /// Side of a suggested color.
  final double swatch;
}

/// Suggested color ready to show.
typedef ColorSwatchView = ({Color color, String label, bool isChosen});

/// Controls of a color.
class ColorPanel extends StatefulWidget {
  /// Creates the controls.
  const ColorPanel({
    super.key,
    required this.color,
    required this.hasOpacity,
    required this.swatches,
    required this.accent,
    required this.size,
    required this.onChanged,
    required this.onSwatchChosen,
    required this.onPickedFromScreen,
    required this.onDone,
  });

  /// Color that the area and the sliders show.
  final HSVColor color;

  /// Whether the color has an opacity, with its slider.
  final bool hasOpacity;

  /// Suggested colors.
  final List<ColorSwatchView> swatches;

  /// Colors of the focus and of the chosen suggestion.
  final OhmyuiColorSet accent;

  /// Size.
  final ColorPanelSize size;

  /// Called with the color when the user moves the area or a slider.
  final ValueChanged<HSVColor> onChanged;

  /// Called with the suggested color that the user chooses.
  final ValueChanged<Color> onSwatchChosen;

  /// Called when the user wants to pick a color from the screen. When null,
  /// there is no button for it.
  final VoidCallback? onPickedFromScreen;

  /// Called when the user confirms the color with Enter.
  final VoidCallback onDone;

  @override
  State<ColorPanel> createState() => _ColorPanelState();
}

class _ColorPanelState extends State<ColorPanel> {
  /// Focus of the suggested colors.
  final List<FocusNode> _nodes = <FocusNode>[];

  /// Space above and below a slider that is part of its touch area.
  double get _inset =>
      math.max(0, (touchTargetSize - OhmyuiTokens.controlTargetMin) / 2);

  @override
  void dispose() {
    for (final FocusNode node in _nodes) {
      node.dispose();
    }
    super.dispose();
  }

  /// Focus of the suggested color at an index. Tab stops only on one of them.
  FocusNode _nodeOf(int index, {required bool isCurrent}) {
    while (_nodes.length <= index) {
      _nodes.add(FocusNode());
    }
    return _nodes[index]..skipTraversal = !isCurrent;
  }

  /// Keys of the suggested colors: the arrows choose the next one or the one
  /// before.
  KeyEventResult _handleSwatchKey(FocusNode node, KeyEvent event) {
    final int index = _nodes.indexWhere((FocusNode node) => node.hasFocus);
    if (event is KeyUpEvent || index < 0) return KeyEventResult.ignored;
    final int last = widget.swatches.length - 1;
    final int next;
    switch (event.logicalKey) {
      case LogicalKeyboardKey.arrowRight || LogicalKeyboardKey.arrowDown:
        next = math.min(index + 1, last);
      case LogicalKeyboardKey.arrowLeft || LogicalKeyboardKey.arrowUp:
        next = math.max(index - 1, 0);
      case LogicalKeyboardKey.home:
        next = 0;
      case LogicalKeyboardKey.end:
        next = last;
      case LogicalKeyboardKey.enter || LogicalKeyboardKey.numpadEnter:
        widget.onSwatchChosen(widget.swatches[index].color);
        widget.onDone();
        return KeyEventResult.handled;
      default:
        return KeyEventResult.ignored;
    }
    widget.onSwatchChosen(widget.swatches[next].color);
    _nodes[next].requestFocus();
    return KeyEventResult.handled;
  }

  @override
  Widget build(BuildContext context) {
    final OhmyuiThemeData theme = OhmyuiTheme.of(context);
    final OhmyuiColorPickerMessages texts = OhmyuiI18n.of(context).colorPicker;
    final HSVColor color = widget.color;
    final ColorPanelSize size = widget.size;
    final Color opaque = color.withAlpha(1).toColor();
    return Directionality(
      // The colors go from the left in every language.
      textDirection: TextDirection.ltr,
      child: ConstrainedBox(
        constraints: BoxConstraints(maxWidth: size.width),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: <Widget>[
            AspectRatio(
              aspectRatio: 4 / 3,
              child: _ColorArea(
                color: color,
                thumbSize: size.thumb,
                focusColor: widget.accent.focus,
                onChanged: widget.onChanged,
                onDone: widget.onDone,
              ),
            ),
            SizedBox(height: math.max(0, OhmyuiTokens.spacing3 - _inset)),
            Row(
              spacing: OhmyuiTokens.spacing2,
              children: <Widget>[
                if (widget.onPickedFromScreen case final VoidCallback onPicked)
                  _eyeDropper(theme, texts.eyeDropper, onPicked),
                ColorSample(
                  color: color.toColor(),
                  size: size.sample,
                  radius: OhmyuiTokens.radiusFull,
                ),
                Expanded(
                  child: Column(
                    mainAxisSize: MainAxisSize.min,
                    crossAxisAlignment: CrossAxisAlignment.stretch,
                    children: <Widget>[
                      _ColorSlider(
                        label: texts.hue,
                        value: math.min(color.hue.round(), 359),
                        max: 359,
                        textOf: (int hue) => interpolate(
                          texts.hueValue,
                          <String, Object>{'hue': hue},
                        ),
                        colors: ColorTrackPainter.hues,
                        size: size,
                        focusColor: widget.accent.focus,
                        onChanged: (int hue) =>
                            widget.onChanged(color.withHue(hue.toDouble())),
                        onDone: widget.onDone,
                      ),
                      if (widget.hasOpacity)
                        _ColorSlider(
                          label: texts.alpha,
                          value: (100 * color.alpha).round(),
                          max: 100,
                          textOf: (int opacity) => '$opacity%',
                          colors: <Color>[opaque.withAlpha(0), opaque],
                          size: size,
                          focusColor: widget.accent.focus,
                          onChanged: (int opacity) =>
                              widget.onChanged(color.withAlpha(opacity / 100)),
                          onDone: widget.onDone,
                        ),
                    ],
                  ),
                ),
              ],
            ),
            if (widget.swatches.isNotEmpty) _swatches(texts.swatches),
          ],
        ),
      ),
    );
  }

  Widget _eyeDropper(
    OhmyuiThemeData theme,
    String label,
    VoidCallback onPressed,
  ) {
    final OhmyuiNeutralColors neutral = theme.colors.neutral;
    return Pressable(
      label: label,
      onPressed: (Offset? position) => onPressed(),
      builder: (BuildContext context, Set<WidgetState> states) {
        final bool isActive =
            states.contains(WidgetState.hovered) ||
            states.contains(WidgetState.pressed);
        return CustomPaint(
          painter: SurfacePainter(
            radius: OhmyuiTokens.radiusSm,
            color: !isActive
                ? null
                : theme.isDark
                ? neutral.shade300
                : neutral.shade100,
            ringColor: states.contains(WidgetState.focused)
                ? widget.accent.focus
                : null,
            ringWidth: OhmyuiTokens.borderWidthSm,
            ringOffset: OhmyuiTokens.spacing0_5,
          ),
          child: SizedBox.square(
            dimension: widget.size.sample,
            child: Icon(
              OhmyuiIcons.pipette,
              size: OhmyuiTokens.iconSizeLg,
              color: !isActive
                  ? theme.colors.textSubtle
                  : theme.isDark
                  ? neutral.shade800
                  : neutral.shade600,
            ),
          ),
        );
      },
    );
  }

  /// The suggested colors. On a phone they are larger, for the fingers.
  Widget _swatches(String label) {
    final double target = touchTargetSize;
    final double gap = target > 0
        ? OhmyuiTokens.spacing3
        : OhmyuiTokens.spacing1_5;
    final double side = target > 0 ? target - gap : widget.size.swatch;
    final int chosen = widget.swatches.indexWhere(
      (ColorSwatchView swatch) => swatch.isChosen,
    );
    return Padding(
      padding: EdgeInsets.only(
        top: math.max(0, OhmyuiTokens.spacing3 - gap / 2 - _inset),
      ),
      child: Semantics(
        container: true,
        explicitChildNodes: true,
        label: label,
        child: Focus(
          canRequestFocus: false,
          skipTraversal: true,
          includeSemantics: false,
          onKeyEvent: _handleSwatchKey,
          child: LayoutBuilder(
            builder: (BuildContext context, BoxConstraints constraints) =>
                // Each color has half of the space around it: the first one
                // and the last one stay on the edges.
                OverflowBox(
                  maxWidth: constraints.maxWidth + gap,
                  fit: OverflowBoxFit.deferToChild,
                  child: SizedBox(
                    width: constraints.maxWidth + gap,
                    child: Wrap(
                      children: <Widget>[
                        for (final (int index, ColorSwatchView swatch)
                            in widget.swatches.indexed)
                          _swatch(
                            swatch,
                            _nodeOf(
                              index,
                              isCurrent: index == math.max(chosen, 0),
                            ),
                            side: side,
                            gap: gap,
                          ),
                      ],
                    ),
                  ),
                ),
          ),
        ),
      ),
    );
  }

  Widget _swatch(
    ColorSwatchView swatch,
    FocusNode node, {
    required double side,
    required double gap,
  }) {
    final Color color = swatch.color;
    // The check that is easier to see on the color.
    final bool isDark = color.a > 0.5 && color.computeLuminance() < 0.4;
    return Pressable(
      label: swatch.label,
      semantics: SemanticsProperties(
        button: true,
        selected: swatch.isChosen,
        inMutuallyExclusiveGroup: true,
      ),
      focusNode: node,
      onPressed: (Offset? position) => widget.onSwatchChosen(color),
      builder: (BuildContext context, Set<WidgetState> states) => Padding(
        padding: EdgeInsets.all(gap / 2),
        child: CustomPaint(
          painter: SurfacePainter(
            radius: OhmyuiTokens.radiusSm,
            ringColor: states.contains(WidgetState.focused)
                ? widget.accent.focus
                : swatch.isChosen
                ? widget.accent.strong
                : null,
            ringWidth: OhmyuiTokens.spacing0_5,
            ringOffset: OhmyuiTokens.spacing0_5,
          ),
          child: ColorSample(
            color: color,
            size: side,
            radius: OhmyuiTokens.radiusSm,
            child: !swatch.isChosen
                ? null
                : Icon(
                    OhmyuiIcons.check,
                    size: OhmyuiTokens.iconSizeMd,
                    color: isDark
                        ? const Color(0xFFFFFFFF)
                        : const Color(0xFF000000),
                  ),
          ),
        ),
      ),
    );
  }
}

/// Follows a pointer from when it goes down.
///
/// The content around it does not scroll in the meantime.
class _PointerArea extends StatelessWidget {
  const _PointerArea({required this.onMoved, required this.child});

  /// Called with the place of the pointer, from 0 to 1 on each side.
  final ValueChanged<Offset> onMoved;

  final Widget child;

  @override
  Widget build(BuildContext context) {
    void follow(PointerEvent event) {
      if (event.buttons & kPrimaryButton == 0) return;
      final Size size = context.size!;
      if (size.isEmpty) return;
      onMoved(
        Offset(
          (event.localPosition.dx / size.width).clamp(0, 1),
          (event.localPosition.dy / size.height).clamp(0, 1),
        ),
      );
    }

    return RawGestureDetector(
      excludeFromSemantics: true,
      behavior: HitTestBehavior.opaque,
      gestures: <Type, GestureRecognizerFactory>{
        EagerGestureRecognizer:
            GestureRecognizerFactoryWithHandlers<EagerGestureRecognizer>(
              EagerGestureRecognizer.new,
              (EagerGestureRecognizer recognizer) {},
            ),
      },
      child: Listener(
        behavior: HitTestBehavior.opaque,
        onPointerDown: follow,
        onPointerMove: follow,
        child: child,
      ),
    );
  }
}

/// Control that shows its focus ring after a key, not after a pointer.
mixin _KeyFocus<T extends StatefulWidget> on State<T> {
  final FocusNode node = FocusNode();
  bool _isPressed = false;

  /// Whether the focus ring is visible.
  bool get showsRing =>
      node.hasFocus &&
      !_isPressed &&
      FocusManager.instance.highlightMode == FocusHighlightMode.traditional;

  @override
  void initState() {
    super.initState();
    node.addListener(_update);
  }

  @override
  void dispose() {
    node.dispose();
    super.dispose();
  }

  void _update() => setState(() {
    if (!node.hasFocus) _isPressed = false;
  });

  /// Takes the focus for a pointer.
  void press() {
    if (!_isPressed) setState(() => _isPressed = true);
    node.requestFocus();
  }

  /// Shows the ring again after a key.
  void release() {
    if (_isPressed) setState(() => _isPressed = false);
  }
}

/// Area where the color moves: the saturation from left to right, the
/// brightness from bottom to top.
class _ColorArea extends StatefulWidget {
  const _ColorArea({
    required this.color,
    required this.thumbSize,
    required this.focusColor,
    required this.onChanged,
    required this.onDone,
  });

  final HSVColor color;
  final double thumbSize;
  final Color focusColor;
  final ValueChanged<HSVColor> onChanged;
  final VoidCallback onDone;

  @override
  State<_ColorArea> createState() => _ColorAreaState();
}

class _ColorAreaState extends State<_ColorArea> with _KeyFocus<_ColorArea> {
  /// Part of the area that an arrow moves by; ten times with Shift.
  static const double _step = 0.01;

  HSVColor _moved({double saturation = 0, double value = 0}) {
    final HSVColor color = widget.color;
    return color
        .withSaturation((color.saturation + saturation).clamp(0, 1))
        .withValue((color.value + value).clamp(0, 1));
  }

  KeyEventResult _handleKey(FocusNode node, KeyEvent event) {
    if (event is KeyUpEvent) return KeyEventResult.ignored;
    final double step = HardwareKeyboard.instance.isShiftPressed
        ? 10 * _step
        : _step;
    final HSVColor next;
    switch (event.logicalKey) {
      case LogicalKeyboardKey.arrowLeft:
        next = _moved(saturation: -step);
      case LogicalKeyboardKey.arrowRight:
        next = _moved(saturation: step);
      case LogicalKeyboardKey.arrowDown:
        next = _moved(value: -step);
      case LogicalKeyboardKey.arrowUp:
        next = _moved(value: step);
      case LogicalKeyboardKey.pageDown:
        next = _moved(value: -10 * _step);
      case LogicalKeyboardKey.pageUp:
        next = _moved(value: 10 * _step);
      case LogicalKeyboardKey.home:
        next = _moved(saturation: -1);
      case LogicalKeyboardKey.end:
        next = _moved(saturation: 1);
      case LogicalKeyboardKey.enter || LogicalKeyboardKey.numpadEnter:
        widget.onDone();
        return KeyEventResult.handled;
      default:
        return KeyEventResult.ignored;
    }
    release();
    widget.onChanged(next);
    return KeyEventResult.handled;
  }

  @override
  Widget build(BuildContext context) {
    final OhmyuiColorPickerMessages texts = OhmyuiI18n.of(context).colorPicker;
    String textOf(HSVColor color) =>
        interpolate(texts.areaValue, <String, Object>{
          'saturation': (100 * color.saturation).round(),
          'brightness': (100 * color.value).round(),
        });
    // Screen readers change one thing at a time.
    final HSVColor more = _moved(saturation: 0.1);
    final HSVColor less = _moved(saturation: -0.1);
    return Semantics(
      container: true,
      slider: true,
      label: texts.area,
      hint: texts.areaRole,
      value: textOf(widget.color),
      increasedValue: textOf(more),
      decreasedValue: textOf(less),
      onIncrease: () => widget.onChanged(more),
      onDecrease: () => widget.onChanged(less),
      child: Focus(
        focusNode: node,
        autofocus: true,
        onKeyEvent: _handleKey,
        child: MouseRegion(
          cursor: SystemMouseCursors.precise,
          child: _PointerArea(
            onMoved: (Offset place) {
              press();
              widget.onChanged(
                widget.color.withSaturation(place.dx).withValue(1 - place.dy),
              );
            },
            child: CustomPaint(
              size: Size.infinite,
              painter: ColorAreaPainter(
                color: widget.color,
                thumbSize: widget.thumbSize,
                ringColor: showsRing ? widget.focusColor : null,
                isDark: OhmyuiTheme.of(context).isDark,
              ),
            ),
          ),
        ),
      ),
    );
  }
}

/// Slider with the colors on its track.
class _ColorSlider extends StatefulWidget {
  const _ColorSlider({
    required this.label,
    required this.value,
    required this.max,
    required this.textOf,
    required this.colors,
    required this.size,
    required this.focusColor,
    required this.onChanged,
    required this.onDone,
  });

  final String label;

  /// Current value, from 0 to [max].
  final int value;
  final int max;

  /// Text of a value, for screen readers.
  final String Function(int value) textOf;
  final List<Color> colors;
  final ColorPanelSize size;
  final Color focusColor;
  final ValueChanged<int> onChanged;
  final VoidCallback onDone;

  @override
  State<_ColorSlider> createState() => _ColorSliderState();
}

class _ColorSliderState extends State<_ColorSlider>
    with _KeyFocus<_ColorSlider> {
  int _after(int change) => (widget.value + change).clamp(0, widget.max);

  KeyEventResult _handleKey(FocusNode node, KeyEvent event) {
    if (event is KeyUpEvent) return KeyEventResult.ignored;
    final int page = (widget.max / 10).round();
    final int next;
    switch (event.logicalKey) {
      case LogicalKeyboardKey.arrowRight || LogicalKeyboardKey.arrowUp:
        next = _after(1);
      case LogicalKeyboardKey.arrowLeft || LogicalKeyboardKey.arrowDown:
        next = _after(-1);
      case LogicalKeyboardKey.pageUp:
        next = _after(page);
      case LogicalKeyboardKey.pageDown:
        next = _after(-page);
      case LogicalKeyboardKey.home:
        next = 0;
      case LogicalKeyboardKey.end:
        next = widget.max;
      case LogicalKeyboardKey.enter || LogicalKeyboardKey.numpadEnter:
        widget.onDone();
        return KeyEventResult.handled;
      default:
        return KeyEventResult.ignored;
    }
    release();
    widget.onChanged(next);
    return KeyEventResult.handled;
  }

  @override
  Widget build(BuildContext context) {
    final double thumb = widget.size.sliderThumb;
    // As the native sliders, a tenth of the track on iOS and a twentieth on the
    // other platforms.
    final int step =
        (widget.max / (defaultTargetPlatform == TargetPlatform.iOS ? 10 : 20))
            .round();
    return Semantics(
      container: true,
      slider: true,
      label: widget.label,
      value: widget.textOf(widget.value),
      increasedValue: widget.textOf(_after(step)),
      decreasedValue: widget.textOf(_after(-step)),
      onIncrease: () => widget.onChanged(_after(step)),
      onDecrease: () => widget.onChanged(_after(-step)),
      child: Focus(
        focusNode: node,
        onKeyEvent: _handleKey,
        child: MouseRegion(
          cursor: WidgetStateMouseCursor.adaptiveClickable,
          child: LayoutBuilder(
            builder: (BuildContext context, BoxConstraints constraints) {
              final double width = constraints.maxWidth;
              return _PointerArea(
                onMoved: (Offset place) {
                  press();
                  // The center of the thumb does not reach the ends.
                  final double share =
                      (place.dx * width - thumb / 2) /
                      math.max(1, width - thumb);
                  widget.onChanged((share.clamp(0, 1) * widget.max).round());
                },
                child: CustomPaint(
                  painter: ColorTrackPainter(
                    colors: widget.colors,
                    share: widget.value / widget.max,
                    height: widget.size.track,
                    thumbSize: thumb,
                    ringColor: showsRing ? widget.focusColor : null,
                    isDark: OhmyuiTheme.of(context).isDark,
                  ),
                  size: Size(
                    double.infinity,
                    math.max(OhmyuiTokens.controlTargetMin, touchTargetSize),
                  ),
                ),
              );
            },
          ),
        ),
      ),
    );
  }
}
