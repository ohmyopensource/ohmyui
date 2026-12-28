// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file toast_item.dart
// @description One toast: the icon of its variant, a title, a message, an
// action, a close button and a bar with the time that is left. A swipe or
// Escape closes it.

import 'dart:math' as math;

import 'package:flutter/services.dart';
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
import 'toast.dart';

/// Text that screen readers read for a toast: the name of the variant, the
/// title and the message.
String toastAnnouncement(OhmyuiToast toast, OhmyuiToastMessages texts) {
  final String variant = switch (toast.variant) {
    OhmyuiToastVariant.success => texts.success,
    OhmyuiToastVariant.error => texts.error,
    OhmyuiToastVariant.warning => texts.warning,
    OhmyuiToastVariant.info => texts.info,
    OhmyuiToastVariant.neutral => texts.neutral,
  };
  final String title = toast.title.trim();
  if (title == '') return '$variant: ${toast.message}';
  final String end = title.contains(RegExp(r'[.!?:;…]$')) ? '' : '.';
  return '$variant: $title$end ${toast.message}';
}

/// Toast that appears, waits for its time to end and goes away.
class ToastItem extends StatefulWidget {
  /// Creates a toast.
  const ToastItem({
    super.key,
    required this.toast,
    required this.controller,
    required this.origin,
  });

  /// Toast to show.
  final OhmyuiToast toast;

  /// Controller that closes the toast.
  final OhmyuiToastController controller;

  /// Place where the toast comes from and goes to, from its own one.
  final Offset origin;

  @override
  State<ToastItem> createState() => _ToastItemState();
}

class _ToastItemState extends State<ToastItem> with TickerProviderStateMixin {
  /// Distance that closes a toast when it is released.
  static const double _swipeDistance = 80;

  /// Distance at which a dragged toast is transparent.
  static const double _fadeDistance = 150;

  /// Speed that closes a toast from any distance.
  static const double _flingSpeed = 700;

  static const double _borderWidth = 1.5;

  /// Milliseconds of the exit: the toast fades, and its space closes after a
  /// moment.
  static const int _exitTime = 350;

  late final AnimationController _entrance = AnimationController(
    vsync: this,
    duration: OhmyuiTokens.transitionDurationNormal,
  );
  late final AnimationController _exit = AnimationController(
    vsync: this,
    duration: const Duration(milliseconds: _exitTime),
  );

  /// Part of the time that is over.
  late final AnimationController _time = AnimationController(
    vsync: this,
    duration: widget.toast.duration,
    // It is not a decoration: it does not get shorter without animations.
    animationBehavior: AnimationBehavior.preserve,
  );

  /// Horizontal distance of the dragged toast from its place.
  late final AnimationController _drag = AnimationController.unbounded(
    vsync: this,
  );

  late final CurvedAnimation _appearing = CurvedAnimation(
    parent: _entrance,
    curve: OhmyuiTokens.transitionEasingEaseInOut,
  );
  late final CurvedAnimation _fading = CurvedAnimation(
    parent: _exit,
    curve: const Interval(
      0,
      200 / _exitTime,
      curve: OhmyuiTokens.transitionEasingEaseInOut,
    ),
  );
  late final CurvedAnimation _closing = CurvedAnimation(
    parent: _exit,
    curve: const Interval(
      150 / _exitTime,
      1,
      curve: OhmyuiTokens.transitionEasingEaseInOut,
    ),
  );

  bool _hasStarted = false;
  bool _isHovered = false;
  bool _isFocused = false;
  bool _isDragged = false;
  bool _isSwipedOut = false;

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (!_hasStarted) {
      _hasStarted = true;
      if (reducesMotionOf(context)) {
        _entrance.value = 1;
      } else {
        _entrance.forward();
      }
      if (widget.toast.isLeaving) _leave();
    }
    _updateTime();
  }

  @override
  void didUpdateWidget(ToastItem oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (widget.toast.isLeaving && !oldWidget.toast.isLeaving) _leave();
    _updateTime();
  }

  @override
  void dispose() {
    _appearing.dispose();
    _fading.dispose();
    _closing.dispose();
    _entrance.dispose();
    _exit.dispose();
    _time.dispose();
    _drag.dispose();
    super.dispose();
  }

  void _leave() {
    final OhmyuiToastController controller = widget.controller;
    final String id = widget.toast.id;
    if (reducesMotionOf(context)) _exit.duration = Duration.zero;
    _exit.forward().whenComplete(() => controller.remove(id));
  }

  /// Stops the time while the user reads or handles the toast, and starts it
  /// again from where it stopped.
  void _updateTime() {
    final OhmyuiToast toast = widget.toast;
    if (toast.duration <= Duration.zero) return;
    final bool isStopped =
        toast.isPaused ||
        toast.isLeaving ||
        _isHovered ||
        _isFocused ||
        _isDragged ||
        // With a screen reader the action takes longer to reach.
        (toast.action != null && MediaQuery.accessibleNavigationOf(context));
    if (isStopped) {
      _time.stop();
    } else if (!_time.isAnimating && !_time.isCompleted) {
      _time.forward().whenComplete(_dismiss);
    }
  }

  void _dismiss() => widget.controller.dismiss(widget.toast.id);

  void _hover(bool isHovered) {
    setState(() => _isHovered = isHovered);
    _updateTime();
  }

  void _focus(bool isFocused) {
    setState(() => _isFocused = isFocused);
    _updateTime();
  }

  KeyEventResult _handleKey(FocusNode node, KeyEvent event) {
    if (event is! KeyDownEvent ||
        event.logicalKey != LogicalKeyboardKey.escape ||
        !widget.toast.dismissible) {
      return KeyEventResult.ignored;
    }
    _dismiss();
    return KeyEventResult.handled;
  }

  void _startDrag() {
    _drag.stop();
    setState(() => _isDragged = true);
    _updateTime();
  }

  /// Closes the toast when it is far enough or fast enough, otherwise brings it
  /// back.
  void _endDrag(double speed) {
    final double distance = _drag.value;
    final bool isOut =
        distance.abs() > _swipeDistance ||
        (speed.abs() > _flingSpeed && speed.sign == distance.sign);
    _drag.animateTo(
      isOut ? distance.sign * 1.1 * context.size!.width : 0,
      duration: reducesMotionOf(context)
          ? Duration.zero
          : OhmyuiTokens.transitionDurationNormal,
      curve: OhmyuiTokens.transitionEasingEaseInOut,
    );
    setState(() {
      _isDragged = false;
      _isSwipedOut = isOut;
    });
    _updateTime();
    if (isOut) _dismiss();
  }

  @override
  Widget build(BuildContext context) {
    final OhmyuiToast toast = widget.toast;
    final bool isDismissible = toast.dismissible;
    return ClipRect(
      // Only the space that closes cuts the shadows.
      clipBehavior: toast.isLeaving ? Clip.hardEdge : Clip.none,
      child: AnimatedBuilder(
        animation: _closing,
        builder: (BuildContext context, Widget? child) => Align(
          alignment: Alignment.topCenter,
          heightFactor: 1 - _closing.value,
          child: child,
        ),
        child: IgnorePointer(
          ignoring: toast.isLeaving,
          child: Padding(
            padding: const EdgeInsets.symmetric(
              vertical: OhmyuiTokens.spacing2 / 2,
            ),
            child: _moving(
              MouseRegion(
                cursor: !isDismissible
                    ? MouseCursor.defer
                    : _isDragged
                    ? SystemMouseCursors.grabbing
                    : SystemMouseCursors.grab,
                onEnter: (PointerEnterEvent event) => _hover(true),
                onExit: (PointerExitEvent event) => _hover(false),
                child: Focus(
                  canRequestFocus: false,
                  skipTraversal: true,
                  onFocusChange: _focus,
                  onKeyEvent: _handleKey,
                  child: GestureDetector(
                    behavior: HitTestBehavior.opaque,
                    excludeFromSemantics: true,
                    onHorizontalDragStart: isDismissible
                        ? (DragStartDetails details) => _startDrag()
                        : null,
                    onHorizontalDragUpdate: isDismissible
                        ? (DragUpdateDetails details) =>
                              _drag.value += details.delta.dx
                        : null,
                    onHorizontalDragEnd: isDismissible
                        ? (DragEndDetails details) =>
                              _endDrag(details.velocity.pixelsPerSecond.dx)
                        : null,
                    onHorizontalDragCancel: isDismissible && _isDragged
                        ? () => _endDrag(0)
                        : null,
                    child: _surface(context),
                  ),
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }

  /// The toast while it appears, goes away and follows the finger.
  Widget _moving(Widget child) {
    return AnimatedBuilder(
      animation: Listenable.merge(<Listenable>[_entrance, _exit, _drag]),
      builder: (BuildContext context, Widget? child) {
        final double presence =
            _appearing.value * (_isSwipedOut ? 1 : 1 - _fading.value);
        final double distance = _drag.value;
        final double drag = math.max(0, 1 - distance.abs() / _fadeDistance);
        return Opacity(
          opacity: presence * drag,
          child: Transform.translate(
            offset: widget.origin * (1 - presence) + Offset(distance, 0),
            child: Transform.scale(scale: 0.97 + 0.03 * presence, child: child),
          ),
        );
      },
      child: child,
    );
  }

  Widget _surface(BuildContext context) {
    final OhmyuiThemeData theme = OhmyuiTheme.of(context);
    final _ToastLook look = _lookOf(theme, widget.toast.variant);
    final bool isStill = reducesMotionOf(context);
    return TweenAnimationBuilder<double>(
      tween: Tween<double>(end: _isHovered ? 1 : 0),
      duration: isStill ? Duration.zero : OhmyuiTokens.transitionDurationFast,
      curve: OhmyuiTokens.transitionEasingEaseInOut,
      builder: (BuildContext context, double hover, Widget? child) =>
          Transform.translate(
            offset: Offset(0, isStill ? 0 : -hover),
            child: CustomPaint(
              painter: SurfacePainter(
                radius: OhmyuiTokens.radiusMd,
                gradient: DiagonalGradient(
                  look.tint,
                  Color.lerp(
                    theme.isDark
                        ? theme.colors.neutral.shade100
                        : theme.colors.neutral.shade0,
                    look.tint,
                    0.25,
                  )!,
                ),
                borderColor: look.accent,
                borderWidth: _borderWidth,
                shadows: _shadowsOf(theme, hover),
              ),
              child: child,
            ),
          ),
      child: Padding(
        padding: const EdgeInsets.all(_borderWidth),
        child: ClipRRect(
          borderRadius: BorderRadius.circular(
            OhmyuiTokens.radiusMd - _borderWidth,
          ),
          child: _content(context, theme, look),
        ),
      ),
    );
  }

  Widget _content(
    BuildContext context,
    OhmyuiThemeData theme,
    _ToastLook look,
  ) {
    final OhmyuiToast toast = widget.toast;
    final OhmyuiToastMessages texts = OhmyuiI18n.of(context).toast;
    const double fontSize = OhmyuiTokens.fontSizeSm;
    TextStyle styleOf(FontWeight weight, double height) => TextStyle(
      color: look.text,
      fontFamily: theme.bodyFontFamily,
      fontSize: fontSize,
      fontWeight: weight,
      height: height,
      leadingDistribution: TextLeadingDistribution.even,
      decoration: TextDecoration.none,
    );
    // On a phone the touch area of the action takes the space around it.
    final double actionInset = toast.action == null
        ? 0
        : math.max(
            0,
            (touchTargetSize -
                    MediaQuery.textScalerOf(context).scale(fontSize) *
                        OhmyuiTokens.fontLineHeightTight) /
                2,
          );

    return Stack(
      children: <Widget>[
        Padding(
          padding: EdgeInsetsDirectional.fromSTEB(
            OhmyuiTokens.spacing4,
            OhmyuiTokens.spacing3_5,
            // Room for the close button.
            toast.dismissible
                ? OhmyuiTokens.spacing4 +
                      OhmyuiTokens.spacing5 +
                      OhmyuiTokens.spacing2_5
                : OhmyuiTokens.spacing4,
            math.max(0, OhmyuiTokens.spacing5 - actionInset),
          ),
          child: Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            spacing: OhmyuiTokens.spacing2_5,
            children: <Widget>[
              Icon(look.icon, size: OhmyuiTokens.iconSizeLg, color: look.text),
              Expanded(
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: <Widget>[
                    Semantics(
                      container: true,
                      liveRegion: true,
                      label: toastAnnouncement(toast, texts),
                      onDismiss: toast.dismissible ? _dismiss : null,
                      child: ExcludeSemantics(
                        child: Column(
                          mainAxisSize: MainAxisSize.min,
                          crossAxisAlignment: CrossAxisAlignment.start,
                          spacing: OhmyuiTokens.spacing0_5,
                          children: <Widget>[
                            if (toast.title != '')
                              Text(
                                toast.title,
                                style: styleOf(
                                  OhmyuiTokens.fontWeightBold,
                                  OhmyuiTokens.fontLineHeightTight,
                                ),
                              ),
                            Text(
                              toast.message,
                              style: styleOf(
                                OhmyuiTokens.fontWeightRegular,
                                OhmyuiTokens.fontLineHeightSnug,
                              ),
                            ),
                          ],
                        ),
                      ),
                    ),
                    if (toast.action case final OhmyuiToastAction action)
                      Padding(
                        padding: EdgeInsets.only(
                          top: math.max(0, OhmyuiTokens.spacing2 - actionInset),
                        ),
                        child: _action(
                          action,
                          styleOf(
                            OhmyuiTokens.fontWeightBold,
                            OhmyuiTokens.fontLineHeightTight,
                          ),
                        ),
                      ),
                  ],
                ),
              ),
            ],
          ),
        ),
        if (toast.dismissible)
          PositionedDirectional(
            top: 0,
            end: 0,
            child: _closeButton(theme, look, texts.close),
          ),
        if (toast.duration > Duration.zero)
          Positioned(
            left: 0,
            right: 0,
            bottom: 0,
            height: 3,
            child: _bar(theme, look),
          ),
      ],
    );
  }

  Widget _action(OhmyuiToastAction action, TextStyle style) {
    return Pressable(
      label: action.label,
      onPressed: (Offset? position) {
        action.onPressed();
        _dismiss();
      },
      builder: (BuildContext context, Set<WidgetState> states) => CustomPaint(
        painter: _ringOf(states, style.color!),
        child: Opacity(
          opacity: states.isEmpty ? 0.85 : 1,
          child: Text(
            action.label,
            style: style.copyWith(
              decoration: TextDecoration.underline,
              decorationColor: style.color,
            ),
          ),
        ),
      ),
    );
  }

  /// Button in the corner, whose touch area reaches the edges of the toast.
  Widget _closeButton(OhmyuiThemeData theme, _ToastLook look, String label) {
    const double size = OhmyuiTokens.spacing6;
    const double top = OhmyuiTokens.spacing2_5;
    const double end = OhmyuiTokens.spacing3;
    return Pressable(
      label: label,
      onPressed: (Offset? position) => _dismiss(),
      builder: (BuildContext context, Set<WidgetState> states) => SizedBox(
        width: math.max(size + end, touchTargetSize),
        height: math.max(size + top, touchTargetSize),
        child: Align(
          alignment: AlignmentDirectional.topEnd,
          child: Padding(
            padding: const EdgeInsetsDirectional.only(top: top, end: end),
            child: CustomPaint(
              painter: _ringOf(
                states,
                look.text,
                color:
                    states.contains(WidgetState.hovered) ||
                        states.contains(WidgetState.pressed)
                    ? (theme.isDark
                          ? const Color.fromRGBO(255, 255, 255, 0.12)
                          : const Color.fromRGBO(0, 0, 0, 0.08))
                    : null,
              ),
              child: SizedBox.square(
                dimension: size,
                child: Center(
                  child: Opacity(
                    opacity: states.isEmpty ? 0.7 : 1,
                    child: Icon(
                      OhmyuiIcons.x,
                      size: OhmyuiTokens.iconSizeSm,
                      color: look.text,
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

  /// Background of a button, with the focus ring in the color of the text.
  SurfacePainter _ringOf(
    Set<WidgetState> states,
    Color ringColor, {
    Color? color,
  }) => SurfacePainter(
    radius: OhmyuiTokens.radiusXs,
    color: color,
    ringColor: states.contains(WidgetState.focused) ? ringColor : null,
    ringWidth: 2,
    ringOffset: 2,
  );

  /// Time that is left.
  Widget _bar(OhmyuiThemeData theme, _ToastLook look) {
    return RepaintBoundary(
      child: ColoredBox(
        color: theme.isDark
            ? const Color.fromRGBO(255, 255, 255, 0.1)
            : const Color.fromRGBO(0, 0, 0, 0.08),
        child: AnimatedBuilder(
          animation: _time,
          builder: (BuildContext context, Widget? child) =>
              FractionallySizedBox(
                alignment: AlignmentDirectional.centerStart,
                widthFactor: 1 - _time.value,
                child: child,
              ),
          child: ColoredBox(color: look.bar),
        ),
      ),
    );
  }

  /// Shadows of the toast, [hover] of the way to the ones under the mouse.
  List<BoxShadow> _shadowsOf(OhmyuiThemeData theme, double hover) {
    List<BoxShadow> pair(
      (double, double, double) large,
      (double, double, double) small,
    ) => <BoxShadow>[
      for (final (double y, double blur, double opacity)
          in <(double, double, double)>[large, small])
        cssShadow(Color.fromRGBO(0, 0, 0, opacity), y: y, blur: blur),
    ];
    return theme.isDark
        ? BoxShadow.lerpList(
            pair((4, 20, 0.35), (1, 6, 0.2)),
            pair((8, 30, 0.45), (2, 8, 0.25)),
            hover,
          )!
        : BoxShadow.lerpList(
            pair((4, 20, 0.12), (1, 6, 0.06)),
            pair((8, 30, 0.16), (2, 8, 0.08)),
            hover,
          )!;
  }
}

/// Icon and colors of a variant.
typedef _ToastLook = ({
  IconData icon,
  Color tint,
  Color accent,
  Color bar,
  Color text,
});

_ToastLook _lookOf(OhmyuiThemeData theme, OhmyuiToastVariant variant) {
  final OhmyuiColors colors = theme.colors;
  final OhmyuiNeutralColors neutral = colors.neutral;
  _ToastLook lookOf(IconData icon, OhmyuiColorSet color) => (
    icon: icon,
    tint: theme.isDark ? color.dark : color.light,
    accent: color.strong,
    bar: color.strong,
    text: color.text,
  );
  return switch (variant) {
    OhmyuiToastVariant.success => lookOf(
      OhmyuiIcons.circleCheck,
      colors.success,
    ),
    OhmyuiToastVariant.error => lookOf(OhmyuiIcons.circleX, colors.error),
    OhmyuiToastVariant.warning => lookOf(
      OhmyuiIcons.triangleExclamationPoint,
      colors.warning,
    ),
    OhmyuiToastVariant.info => lookOf(OhmyuiIcons.info, colors.info),
    OhmyuiToastVariant.neutral => (
      icon: OhmyuiIcons.messageSquare,
      tint: theme.isDark ? neutral.shade200 : neutral.shade100,
      accent: theme.isDark ? neutral.shade400 : neutral.shade300,
      bar: theme.isDark ? neutral.shade500 : neutral.shade400,
      text: neutral.shade600,
    ),
  };
}
