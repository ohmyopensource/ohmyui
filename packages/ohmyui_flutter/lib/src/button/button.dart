// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file button.dart
// @description OhmyuiButton: a button in eleven color variants and four sizes,
// with an icon on either side or alone, and a loading and a succeeded state.

import 'dart:math' as math;

import 'package:flutter/widgets.dart';

import '../i18n/i18n.dart';
import '../i18n/messages.dart';
import '../icons/icons.dart';
import '../theme/theme.dart';
import '../tokens/colors.dart';
import '../tokens/tokens.dart';
import '../utils/css_paint.dart';
import '../utils/motion.dart';
import '../utils/pressable.dart';
import '../utils/touch_target.dart';

/// Color variant of an [OhmyuiButton].
enum OhmyuiButtonVariant {
  /// Filled with the primary color.
  primary,

  /// Filled with the secondary color.
  secondary,

  /// Filled with the tertiary color.
  tertiary,

  /// Filled with the success color.
  success,

  /// Filled with the warning color.
  warning,

  /// Filled with the error color.
  error,

  /// Filled with the info color.
  info,

  /// Gray text and border on a transparent background.
  ghost,

  /// Primary text and border on a transparent background.
  outline,

  /// Text and border of the error color on a transparent background.
  outlineError,

  /// Primary text without a border.
  flat,
}

/// Size of an [OhmyuiButton].
enum OhmyuiButtonSize {
  /// 28 pixels high.
  xs,

  /// 34 pixels high.
  sm,

  /// 42 pixels high.
  md,

  /// 52 pixels high.
  lg,
}

/// Corner radius of an [OhmyuiButton].
enum OhmyuiButtonRounded {
  /// Square corners.
  none,

  /// Small radius.
  sm,

  /// Radius of the controls.
  md,

  /// Large radius.
  lg,

  /// Round ends.
  full,
}

/// Side of the label where the icon of an [OhmyuiButton] is.
enum OhmyuiButtonIconPosition {
  /// Before the label: on the left where the text goes from left to right.
  start,

  /// After the label.
  end,
}

/// Look of an [OhmyuiButton] in the succeeded state.
enum OhmyuiButtonSucceededStyle {
  /// Filled with the success color.
  filled,

  /// Text and border of the success color on a light tint.
  ghost,
}

/// Button with a label, an icon or both.
///
/// It fills the width of its container, and takes the width of its content
/// where the width has no limit, such as in a [Row]. On Android and iOS it
/// takes at least the touch area of the platform, also when it looks smaller.
///
/// ```dart
/// OhmyuiButton(
///   label: 'Save',
///   icon: const Icon(OhmyuiIcons.save),
///   loading: saving,
///   onPressed: save,
/// )
/// ```
class OhmyuiButton extends StatefulWidget {
  /// Creates a button.
  const OhmyuiButton({
    super.key,
    this.label = '',
    this.variant = OhmyuiButtonVariant.primary,
    this.size = OhmyuiButtonSize.md,
    this.rounded = OhmyuiButtonRounded.md,
    this.icon,
    this.iconPosition = OhmyuiButtonIconPosition.start,
    this.iconOnly = false,
    this.disabled = false,
    this.loading = false,
    this.succeeded = false,
    this.succeededStyle = OhmyuiButtonSucceededStyle.filled,
    this.succeededLabel = '',
    this.semanticLabel = '',
    this.focusNode,
    this.autofocus = false,
    required this.onPressed,
  }) : assert(
         label != '' || semanticLabel != '',
         'A button without a label needs a semanticLabel.',
       ),
       assert(!iconOnly || icon != null, 'An icon-only button needs an icon.');

  /// Text of the button.
  final String label;

  /// Color variant.
  final OhmyuiButtonVariant variant;

  /// Size of the button.
  final OhmyuiButtonSize size;

  /// Corner radius.
  final OhmyuiButtonRounded rounded;

  /// Icon next to the label, usually an [Icon]. The button gives it its size
  /// and its color.
  final Widget? icon;

  /// Side of the label where the icon is.
  final OhmyuiButtonIconPosition iconPosition;

  /// Whether the button shows only the icon, as a square. Its name is
  /// [semanticLabel], or [label] when that is empty.
  final bool iconOnly;

  /// Whether the button is disabled. It is also disabled when [onPressed] is
  /// null.
  final bool disabled;

  /// Whether the button shows a spinner and ignores the taps.
  final bool loading;

  /// Whether the action of the button completed successfully. The button then
  /// shows a check icon and ignores the taps.
  final bool succeeded;

  /// Look of the button in the succeeded state.
  final OhmyuiButtonSucceededStyle succeededStyle;

  /// Text shown in the succeeded state. When empty, the label stays.
  final String succeededLabel;

  /// Name that screen readers read. When empty, the visible text.
  final String semanticLabel;

  /// Focus of the button.
  final FocusNode? focusNode;

  /// Whether the button takes the focus when it appears.
  final bool autofocus;

  /// Called when the button is pressed, unless it is disabled, loading or
  /// succeeded.
  final VoidCallback? onPressed;

  @override
  State<OhmyuiButton> createState() => _OhmyuiButtonState();
}

class _OhmyuiButtonState extends State<OhmyuiButton>
    with TickerProviderStateMixin {
  static const double _borderWidth = 1.5;

  final GlobalKey _surfaceKey = GlobalKey();

  late final AnimationController _ripple = AnimationController(
    vsync: this,
    duration: OhmyuiTokens.transitionDurationSlower,
  );
  Offset _rippleCenter = Offset.zero;

  /// Entrance of the succeeded state, at its end while nothing changes.
  late final AnimationController _success = AnimationController(
    vsync: this,
    duration: OhmyuiTokens.transitionDurationSlow,
    value: 1,
  );
  late final Animation<double> _successOpacity = _success.drive(
    Tween<double>(begin: 0.7, end: 1).chain(_easeInOut),
  );
  late final Animation<double> _successScale = _success.drive(
    TweenSequence<double>(<TweenSequenceItem<double>>[
      TweenSequenceItem<double>(
        tween: Tween<double>(begin: 0.97, end: 1.02).chain(_easeInOut),
        weight: 60,
      ),
      TweenSequenceItem<double>(
        tween: Tween<double>(begin: 1.02, end: 1).chain(_easeInOut),
        weight: 40,
      ),
    ]),
  );
  static final CurveTween _easeInOut = CurveTween(
    curve: OhmyuiTokens.transitionEasingEaseInOut,
  );

  bool get _disabled => widget.disabled || widget.onPressed == null;

  bool get _inert => _disabled || widget.loading || widget.succeeded;

  /// Visible text: the succeeded label in the succeeded state, if set.
  String get _displayLabel => widget.succeeded && widget.succeededLabel != ''
      ? widget.succeededLabel
      : widget.label;

  bool get _reducesMotion => reducesMotionOf(context);

  @override
  void didUpdateWidget(OhmyuiButton oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (widget.succeeded && !oldWidget.succeeded && !_reducesMotion) {
      _success.forward(from: 0);
    }
  }

  @override
  void dispose() {
    _ripple.dispose();
    _success.dispose();
    super.dispose();
  }

  void _handlePressed(Offset? position) {
    if (!_reducesMotion) {
      final RenderBox surface =
          _surfaceKey.currentContext!.findRenderObject()! as RenderBox;
      setState(() {
        _rippleCenter = position == null
            ? surface.size.center(Offset.zero)
            : surface.globalToLocal(position);
      });
      _ripple.forward(from: 0);
    }
    widget.onPressed!();
  }

  /// State of the button in words, for screen readers.
  String _stateText(OhmyuiMessages messages) {
    if (widget.loading) return messages.spinner.label;
    if (widget.succeeded && widget.succeededLabel == '') {
      return messages.alert.success;
    }
    return '';
  }

  @override
  Widget build(BuildContext context) {
    final OhmyuiThemeData theme = OhmyuiTheme.of(context);
    final _ButtonLook look = _lookOf(theme.colors);
    final _ButtonMetrics metrics = _metricsOf(
      widget.size,
      compact: MediaQuery.sizeOf(context).width <= 480,
    );

    return Pressable(
      label: widget.semanticLabel != '' ? widget.semanticLabel : _displayLabel,
      value: _stateText(OhmyuiI18n.of(context)),
      onPressed: _inert ? null : _handlePressed,
      // Keep the focus while the button loads.
      focusable: !_disabled,
      focusNode: widget.focusNode,
      autofocus: widget.autofocus,
      builder: (BuildContext context, Set<WidgetState> states) {
        final Widget button = TweenAnimationBuilder<_Motion>(
          tween: _MotionTween(_motionOf(look, states)),
          duration: states.contains(WidgetState.pressed)
              ? OhmyuiTokens.transitionDurationInstant
              : OhmyuiTokens.transitionDurationNormal,
          curve: OhmyuiTokens.transitionEasingEaseInOut,
          builder: (BuildContext context, _Motion motion, Widget? child) {
            return Transform.translate(
              offset: Offset(0, motion.lift),
              child: Transform.scale(
                scale: motion.scale,
                child: _surface(theme, look, metrics, states, motion),
              ),
            );
          },
        );
        return AnimatedBuilder(
          animation: _success,
          builder: (BuildContext context, Widget? child) {
            return Opacity(
              opacity: _successOpacity.value * (_disabled ? 0.75 : 1),
              child: Transform.scale(scale: _successScale.value, child: child),
            );
          },
          // A square also where the container asks to fill the width.
          child: widget.iconOnly
              ? Align(widthFactor: 1, heightFactor: 1, child: button)
              : button,
        );
      },
    );
  }

  Widget _surface(
    OhmyuiThemeData theme,
    _ButtonLook look,
    _ButtonMetrics metrics,
    Set<WidgetState> states,
    _Motion motion,
  ) {
    final double light = motion.brightness;
    final double radius = switch (widget.rounded) {
      OhmyuiButtonRounded.none => OhmyuiTokens.radiusNone,
      OhmyuiButtonRounded.sm => OhmyuiTokens.radiusSm,
      OhmyuiButtonRounded.md => OhmyuiTokens.radiusMd,
      OhmyuiButtonRounded.lg => OhmyuiTokens.radiusLg,
      OhmyuiButtonRounded.full => OhmyuiTokens.radiusFull,
    };
    final Color? background = states.contains(WidgetState.hovered)
        ? look.hoverBackground
        : look.background;
    final Color textColor = brighten(look.text, light);

    return CustomPaint(
      key: _surfaceKey,
      painter: SurfacePainter(
        radius: radius,
        color: background == null ? null : brighten(background, light),
        gradient: switch (look.gradient) {
          (final Color start, final Color end) => DiagonalGradient(
            brighten(start, light),
            brighten(end, light),
          ),
          null => null,
        },
        borderColor: look.border == null ? null : brighten(look.border!, light),
        borderWidth: look.border == null ? 0 : _borderWidth,
        shadows: <BoxShadow>[
          if (look.shadow case final Color shadow when motion.shadowOpacity > 0)
            cssShadow(
              shadow.withValues(alpha: shadow.a * motion.shadowOpacity),
              y: motion.shadowY,
              blur: motion.shadowBlur,
            ),
        ],
        ringColor: states.contains(WidgetState.focused) ? look.focus : null,
      ),
      foregroundPainter: _RipplePainter(
        progress: _ripple,
        center: _rippleCenter,
        color: look.ripple,
        radius: radius,
      ),
      child: IconTheme.merge(
        data: IconThemeData(color: textColor, size: metrics.iconSize),
        child: DefaultTextStyle(
          style: TextStyle(
            color: textColor,
            fontFamily: theme.bodyFontFamily,
            fontSize: metrics.fontSize,
            fontWeight: OhmyuiTokens.fontWeightSemibold,
            letterSpacing: 0.02 * metrics.fontSize,
            height: OhmyuiTokens.fontLineHeightNone,
            leadingDistribution: TextLeadingDistribution.even,
          ),
          child: _box(look, metrics),
        ),
      ),
    );
  }

  /// Size and padding around the content.
  Widget _box(_ButtonLook look, _ButtonMetrics metrics) {
    if (widget.iconOnly) {
      return SizedBox.square(
        dimension: metrics.height,
        child: Center(child: _content(metrics)),
      );
    }
    final double border = look.border == null ? 0 : _borderWidth;
    return ConstrainedBox(
      constraints: BoxConstraints(minHeight: metrics.height),
      child: Padding(
        padding: metrics.padding + EdgeInsets.all(border),
        child: Center(heightFactor: 1, child: _content(metrics)),
      ),
    );
  }

  Widget _content(_ButtonMetrics metrics) {
    final bool atStart =
        widget.iconPosition == OhmyuiButtonIconPosition.start ||
        widget.loading ||
        widget.succeeded;
    final Widget? icon = widget.loading
        ? const _SpinningLoader()
        : widget.succeeded
        ? const Icon(OhmyuiIcons.circleCheck)
        : widget.icon;
    return Row(
      mainAxisSize: MainAxisSize.min,
      spacing: 0.5 * metrics.fontSize,
      children: <Widget>[
        if (icon != null && atStart) icon,
        if (!widget.iconOnly && _displayLabel != '')
          Flexible(
            child: Text(
              _displayLabel,
              maxLines: 1,
              softWrap: false,
              overflow: TextOverflow.ellipsis,
            ),
          ),
        if (icon != null && !atStart) icon,
      ],
    );
  }

  /// Movement, light and shadow of the button in the current states.
  _Motion _motionOf(_ButtonLook look, Set<WidgetState> states) {
    final bool still = _reducesMotion;
    final bool touch = isTouchPlatform;
    final bool pressed = states.contains(WidgetState.pressed);
    final bool hovered = states.contains(WidgetState.hovered) && !pressed;
    final bool filled = look.gradient != null;
    final double hoverLift = filled
        ? -OhmyuiTokens.spacing0_5
        : look.shadow != null
        ? -OhmyuiTokens.spacingPx
        : 0;
    final bool lifted = hovered && filled;
    return (
      lift: still || touch
          ? 0
          : pressed
          ? OhmyuiTokens.spacingPx
          : hovered
          ? hoverLift
          : 0,
      scale: !pressed || still
          ? 1
          : touch
          ? 0.96
          : 0.97,
      brightness: pressed
          ? 0.95
          : lifted
          ? 1.07
          : 1,
      shadowY: lifted
          ? 8
          : filled
          ? 4
          : 2,
      shadowBlur: lifted
          ? 24
          : filled
          ? 14
          : 8,
      shadowOpacity: pressed ? 0 : 1,
    );
  }

  _ButtonLook _lookOf(OhmyuiColors colors) {
    if (_disabled) {
      return _ButtonLook(
        gradient: (colors.disabledG1, colors.disabledG2),
        text: colors.disabledText,
        focus: colors.ghostFocus,
      );
    }
    if (widget.succeeded) {
      final OhmyuiColorSet success = colors.success;
      return switch (widget.succeededStyle) {
        OhmyuiButtonSucceededStyle.filled => _ButtonLook.filled(success),
        OhmyuiButtonSucceededStyle.ghost => _ButtonLook(
          background: success.strong.withValues(alpha: 0.08),
          text: success.strong,
          border: success.strong,
          focus: success.focus,
        ),
      };
    }
    return switch (widget.variant) {
      OhmyuiButtonVariant.primary => _ButtonLook.filled(colors.primary),
      OhmyuiButtonVariant.secondary => _ButtonLook.filled(colors.secondary),
      OhmyuiButtonVariant.tertiary => _ButtonLook.filled(colors.tertiary),
      OhmyuiButtonVariant.success => _ButtonLook.filled(colors.success),
      OhmyuiButtonVariant.warning => _ButtonLook.filled(colors.warning),
      OhmyuiButtonVariant.error => _ButtonLook.filled(colors.error),
      OhmyuiButtonVariant.info => _ButtonLook.filled(colors.info),
      OhmyuiButtonVariant.ghost => _ButtonLook(
        hoverBackground: colors.ghostHoverBg,
        text: colors.ghostText,
        border: colors.ghostBorder,
        shadow: colors.ghostShadow,
        focus: colors.ghostFocus,
      ),
      OhmyuiButtonVariant.outline => _ButtonLook(
        hoverBackground: colors.outlineHoverBg,
        text: colors.outlineText,
        border: colors.outlineBorder,
        shadow: colors.outlineShadow,
        focus: colors.outlineFocus,
      ),
      OhmyuiButtonVariant.outlineError => _ButtonLook(
        hoverBackground: colors.error.strong.withValues(alpha: 0.12),
        text: colors.error.strong,
        border: colors.error.strong,
        shadow: colors.error.shadow,
        focus: colors.error.focus,
      ),
      OhmyuiButtonVariant.flat => _ButtonLook(
        hoverBackground: colors.flatHoverBg,
        text: colors.flatText,
        focus: colors.flatFocus,
      ),
    };
  }
}

/// Colors of a button.
class _ButtonLook {
  const _ButtonLook({
    this.gradient,
    this.background,
    Color? hoverBackground,
    required this.text,
    this.border,
    this.shadow,
    required this.focus,
  }) : hoverBackground = hoverBackground ?? background,
       ripple = const Color.fromRGBO(80, 100, 130, 0.18);

  _ButtonLook.filled(OhmyuiColorSet colors)
    : gradient = (colors.light, colors.dark),
      background = null,
      hoverBackground = null,
      text = colors.text,
      border = null,
      shadow = colors.shadow,
      focus = colors.focus,
      ripple = const Color.fromRGBO(255, 255, 255, 0.35);

  final (Color, Color)? gradient;
  final Color? background;
  final Color? hoverBackground;
  final Color text;
  final Color? border;
  final Color? shadow;
  final Color focus;
  final Color ripple;
}

/// Measures of a button.
typedef _ButtonMetrics = ({
  double height,
  double fontSize,
  double iconSize,
  EdgeInsets padding,
});

/// Measures of a size. The padding is smaller on a [compact] screen.
_ButtonMetrics _metricsOf(OhmyuiButtonSize size, {required bool compact}) {
  final (
    double height,
    double font,
    double icon,
    double y,
    double x,
  ) = switch (size) {
    OhmyuiButtonSize.xs => (
      OhmyuiTokens.controlHeightXs,
      OhmyuiTokens.fontSizeXs,
      OhmyuiTokens.iconSizeSm,
      0.35,
      0.75,
    ),
    OhmyuiButtonSize.sm => (
      OhmyuiTokens.controlHeightSm,
      OhmyuiTokens.fontSizeSm,
      OhmyuiTokens.iconSizeMd,
      0.45,
      1,
    ),
    OhmyuiButtonSize.md => (
      OhmyuiTokens.controlHeightMd,
      OhmyuiTokens.fontSizeMd,
      OhmyuiTokens.iconSizeLg,
      compact ? 0.55 : 0.6,
      compact ? 1.1 : 1.4,
    ),
    OhmyuiButtonSize.lg => (
      OhmyuiTokens.controlHeightLg,
      OhmyuiTokens.fontSizeLg,
      OhmyuiTokens.iconSizeXl,
      compact ? 0.65 : 0.75,
      compact ? 1.4 : 1.8,
    ),
  };
  return (
    height: height,
    fontSize: font,
    iconSize: icon,
    padding: EdgeInsets.symmetric(vertical: y * font, horizontal: x * font),
  );
}

/// What changes with a transition when a button is hovered or pressed.
typedef _Motion = ({
  double lift,
  double scale,
  double brightness,
  double shadowY,
  double shadowBlur,
  double shadowOpacity,
});

class _MotionTween extends Tween<_Motion> {
  _MotionTween(_Motion end) : super(end: end);

  @override
  _Motion lerp(double t) {
    final _Motion a = begin!;
    final _Motion b = end!;
    double mix(double from, double to) => from + (to - from) * t;
    return (
      lift: mix(a.lift, b.lift),
      scale: mix(a.scale, b.scale),
      brightness: mix(a.brightness, b.brightness),
      shadowY: mix(a.shadowY, b.shadowY),
      shadowBlur: mix(a.shadowBlur, b.shadowBlur),
      shadowOpacity: mix(a.shadowOpacity, b.shadowOpacity),
    );
  }
}

/// Circle that grows and fades from the point of the tap.
class _RipplePainter extends CustomPainter {
  _RipplePainter({
    required this.progress,
    required this.center,
    required this.color,
    required this.radius,
  }) : super(repaint: progress);

  final Animation<double> progress;
  final Offset center;
  final Color color;
  final double radius;

  @override
  void paint(Canvas canvas, Size size) {
    if (!progress.isAnimating) return;
    final double t = progress.value;
    canvas.save();
    canvas.clipRRect(
      RRect.fromRectAndRadius(Offset.zero & size, Radius.circular(radius)),
    );
    canvas.drawCircle(
      center,
      math.max(size.width, size.height) / 2 * 3.5 * t,
      Paint()..color = color.withValues(alpha: color.a * (1 - t)),
    );
    canvas.restore();
  }

  @override
  bool shouldRepaint(_RipplePainter oldDelegate) =>
      center != oldDelegate.center ||
      color != oldDelegate.color ||
      radius != oldDelegate.radius;
}

/// Loader icon that turns. It also turns when the user reduces the motion,
/// because it tells that the button is loading.
class _SpinningLoader extends StatefulWidget {
  const _SpinningLoader();

  @override
  State<_SpinningLoader> createState() => _SpinningLoaderState();
}

class _SpinningLoaderState extends State<_SpinningLoader>
    with SingleTickerProviderStateMixin {
  late final AnimationController _turns = AnimationController(
    vsync: this,
    duration: const Duration(milliseconds: 800),
  );

  @override
  void initState() {
    super.initState();
    _turns.repeat();
  }

  @override
  void dispose() {
    _turns.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return RotationTransition(
      turns: _turns,
      child: const Icon(OhmyuiIcons.loaderCircle),
    );
  }
}
