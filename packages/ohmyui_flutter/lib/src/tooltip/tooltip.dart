// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file tooltip.dart
// @description OhmyuiTooltip: a short text that describes the control inside
// it, next to it while the mouse is on them, while the control has the focus of
// the keyboard, or with a long press on a phone, in eight colors.

import 'dart:async';

import 'package:flutter/gestures.dart';
import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';

import '../theme/theme.dart';
import '../tokens/colors.dart';
import '../tokens/tokens.dart';
import '../utils/anchored_layout.dart';
import '../utils/css_paint.dart';
import '../utils/motion.dart';
import '../utils/overlay_fit.dart';

/// Side of the control where the text of an [OhmyuiTooltip] is.
enum OhmyuiTooltipSide {
  /// Above the control.
  top,

  /// Below the control.
  bottom,

  /// Before the control: on the left where the text goes from left to right.
  start,

  /// After the control.
  end,
}

/// Color of an [OhmyuiTooltip].
enum OhmyuiTooltipVariant {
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

  /// Color of the texts.
  neutral,
}

/// Short text that describes a control.
///
/// It shows while the mouse is on the control or on the text, while the control
/// has the focus of the keyboard, and with a long press on a phone. Escape
/// hides it. It moves to another side when it does not fit in the screen.
///
/// The [child] is one control, such as a button or an icon: screen readers read
/// it as one, with the [text] as its help. The text does not name it: a button
/// with only an icon still needs its own name.
///
/// ```dart
/// OhmyuiTooltip(
///   text: 'Everyone with the link can see the plan',
///   child: OhmyuiButton(label: 'Copy the link', onPressed: copy),
/// )
/// ```
class OhmyuiTooltip extends StatefulWidget {
  /// Creates the text of a control.
  const OhmyuiTooltip({
    super.key,
    required this.text,
    this.side = OhmyuiTooltipSide.top,
    this.variant = OhmyuiTooltipVariant.neutral,
    this.disabled = false,
    this.showDelay = const Duration(milliseconds: 300),
    this.hideDelay = const Duration(milliseconds: 100),
    required this.child,
  });

  /// Text of the tooltip. When empty, there is no tooltip.
  final String text;

  /// Side of the control where the text is.
  final OhmyuiTooltipSide side;

  /// Color of the tooltip.
  final OhmyuiTooltipVariant variant;

  /// Whether the tooltip is turned off.
  final bool disabled;

  /// Time before the text shows when the mouse goes on the control.
  final Duration showDelay;

  /// Time before the text goes away when the mouse leaves.
  final Duration hideDelay;

  /// Control that the text describes.
  final Widget child;

  @override
  State<OhmyuiTooltip> createState() => _OhmyuiTooltipState();
}

class _OhmyuiTooltipState extends State<OhmyuiTooltip> {
  static const double _width = 280;

  /// Time that the text stays after a long press.
  static const Duration _touchTime = Duration(milliseconds: 1500);

  final OverlayPortalController _overlay = OverlayPortalController();
  Timer? _timer;

  /// Whether the control has the focus and shows it.
  bool _isFocused = false;

  bool get _isActive => widget.text != '' && !widget.disabled;

  @override
  void didUpdateWidget(OhmyuiTooltip oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (_isActive) return;
    // The overlay cannot change during a build.
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (mounted && !_isActive) _hide();
    });
  }

  @override
  void dispose() {
    _timer?.cancel();
    FocusManager.instance.removeEarlyKeyEventHandler(_handleKey);
    super.dispose();
  }

  void _show() {
    _timer?.cancel();
    if (!_isActive || _overlay.isShowing) return;
    _overlay.show();
    // Before the dialog around the control, which closes with Escape too.
    FocusManager.instance.addEarlyKeyEventHandler(_handleKey);
  }

  void _hide() {
    _timer?.cancel();
    if (!_overlay.isShowing) return;
    _overlay.hide();
    FocusManager.instance.removeEarlyKeyEventHandler(_handleKey);
  }

  void _hideAfter(Duration delay) {
    _timer?.cancel();
    if (!_isFocused) _timer = Timer(delay, _hide);
  }

  KeyEventResult _handleKey(KeyEvent event) {
    if (event is! KeyDownEvent ||
        event.logicalKey != LogicalKeyboardKey.escape) {
      return KeyEventResult.ignored;
    }
    _hide();
    return KeyEventResult.handled;
  }

  void _handleMouseEntered(PointerEnterEvent event) {
    _timer?.cancel();
    if (_isActive) _timer = Timer(widget.showDelay, _show);
  }

  void _handleFocusChanged(bool hasFocus) {
    _isFocused =
        hasFocus &&
        FocusManager.instance.highlightMode == FocusHighlightMode.traditional;
    if (_isFocused) {
      _show();
    } else {
      _hide();
    }
  }

  void _handleLongPress() {
    if (!_isActive) return;
    // Vibration of the platform.
    Feedback.forLongPress(context);
    _show();
  }

  @override
  Widget build(BuildContext context) {
    return OverlayPortal.overlayChildLayoutBuilder(
      controller: _overlay,
      overlayChildBuilder: _panel,
      child: MouseRegion(
        onEnter: _handleMouseEntered,
        onExit: (PointerExitEvent event) => _hideAfter(widget.hideDelay),
        child: GestureDetector(
          excludeFromSemantics: true,
          supportedDevices: const <PointerDeviceKind>{
            PointerDeviceKind.touch,
            PointerDeviceKind.stylus,
          },
          onLongPress: _isActive ? _handleLongPress : null,
          onLongPressUp: _isActive ? () => _hideAfter(_touchTime) : null,
          child: Focus(
            canRequestFocus: false,
            skipTraversal: true,
            includeSemantics: false,
            onFocusChange: _handleFocusChanged,
            child: MergeSemantics(
              child: Semantics(
                hint: _isActive ? widget.text : null,
                child: widget.child,
              ),
            ),
          ),
        ),
      ),
    );
  }

  Widget _panel(BuildContext context, OverlayChildLayoutInfo info) {
    if (!_isActive) return const SizedBox.shrink();
    final OhmyuiThemeData theme = OhmyuiTheme.of(context);
    final (Color background, Color color) = _colorsOf(theme.colors);
    final bool isLtr = Directionality.of(context) == TextDirection.ltr;
    return CustomSingleChildLayout(
      delegate: AnchoredLayout(
        anchor: MatrixUtils.transformRect(
          info.childPaintTransform,
          Offset.zero & info.childSize,
        ),
        covered:
            MediaQuery.paddingOf(context) + MediaQuery.viewInsetsOf(context),
        side: switch (widget.side) {
          OhmyuiTooltipSide.top => OverlaySide.top,
          OhmyuiTooltipSide.bottom => OverlaySide.bottom,
          OhmyuiTooltipSide.start =>
            isLtr ? OverlaySide.left : OverlaySide.right,
          OhmyuiTooltipSide.end => isLtr ? OverlaySide.right : OverlaySide.left,
        },
        width: _width,
      ),
      child: TapRegion(
        // On a phone the text goes away with the next touch.
        onTapOutside: (PointerDownEvent event) {
          if (event.kind != PointerDeviceKind.mouse) _hide();
        },
        child: MouseRegion(
          onEnter: (PointerEnterEvent event) => _timer?.cancel(),
          onExit: (PointerExitEvent event) => _hideAfter(widget.hideDelay),
          // Screen readers read the text with the control.
          child: ExcludeSemantics(
            child: TweenAnimationBuilder<double>(
              tween: Tween<double>(begin: 0, end: 1),
              duration: reducesMotionOf(context)
                  ? Duration.zero
                  : OhmyuiTokens.transitionDurationFast,
              curve: OhmyuiTokens.transitionEasingEaseOut,
              builder: (BuildContext context, double opacity, Widget? child) =>
                  Opacity(opacity: opacity, child: child),
              child: CustomPaint(
                painter: SurfacePainter(
                  radius: OhmyuiTokens.radiusSm,
                  color: background,
                  shadows: OhmyuiTokens.shadowMd,
                ),
                child: Padding(
                  padding: const EdgeInsets.symmetric(
                    vertical: OhmyuiTokens.spacing1,
                    horizontal: OhmyuiTokens.spacing2,
                  ),
                  child: Text(
                    widget.text,
                    style: TextStyle(
                      color: color,
                      fontFamily: theme.bodyFontFamily,
                      fontSize: OhmyuiTokens.fontSizeSm,
                      fontWeight: OhmyuiTokens.fontWeightMedium,
                      height: OhmyuiTokens.fontLineHeightSnug,
                      leadingDistribution: TextLeadingDistribution.even,
                      decoration: TextDecoration.none,
                    ),
                  ),
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }

  /// Colors of the background and of the text.
  (Color, Color) _colorsOf(OhmyuiColors colors) {
    final OhmyuiColorSet? color = switch (widget.variant) {
      OhmyuiTooltipVariant.primary => colors.primary,
      OhmyuiTooltipVariant.secondary => colors.secondary,
      OhmyuiTooltipVariant.tertiary => colors.tertiary,
      OhmyuiTooltipVariant.success => colors.success,
      OhmyuiTooltipVariant.warning => colors.warning,
      OhmyuiTooltipVariant.error => colors.error,
      OhmyuiTooltipVariant.info => colors.info,
      OhmyuiTooltipVariant.neutral => null,
    };
    return color == null
        ? (colors.textDefault, colors.surfaceDefault)
        : (color.strong, color.onStrong);
  }
}
