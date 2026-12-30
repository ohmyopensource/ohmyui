// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file card_surface.dart
// @description Surface that the cards share: the background, the border, the
// shadow and the accent bar, and the behavior of a button or of a link.

import 'package:flutter/foundation.dart';
import 'package:flutter/semantics.dart';
import 'package:flutter/widgets.dart';

import '../i18n/i18n.dart';
import '../link/link.dart';
import '../router/router.dart';
import '../theme/theme.dart';
import '../tokens/colors.dart';
import '../tokens/tokens.dart';
import '../utils/css_paint.dart';
import '../utils/fill_width.dart';
import '../utils/motion.dart';
import '../utils/pressable.dart';
import '../utils/touch_target.dart';
import 'card.dart';

/// Surface of a card, whose content can follow its states.
class CardSurface extends StatefulWidget {
  /// Creates a surface.
  const CardSurface({
    super.key,
    this.variant = OhmyuiCardVariant.standard,
    this.padding = OhmyuiCardPadding.md,
    this.shadow = OhmyuiCardShadow.md,
    this.radius = OhmyuiCardRadius.md,
    this.bordered = true,
    this.accentBar = false,
    this.hoverable = false,
    this.href = '',
    this.linkMode = OhmyuiLinkMode.internal,
    this.semanticLabel = '',
    this.onPressed,
    required this.builder,
  });

  /// Color variant.
  final OhmyuiCardVariant variant;

  /// Space around the content.
  final OhmyuiCardPadding padding;

  /// Shadow.
  final OhmyuiCardShadow shadow;

  /// Radius of the corners.
  final OhmyuiCardRadius radius;

  /// Whether there is a border.
  final bool bordered;

  /// Whether there is a bar in the accent color at the start.
  final bool accentBar;

  /// Whether the card rises under the mouse also when it does not respond.
  final bool hoverable;

  /// Destination of a card that is a link.
  final String href;

  /// Kind of link.
  final OhmyuiLinkMode linkMode;

  /// Name of a card that responds. When empty, the texts of its content.
  final String semanticLabel;

  /// Called when the card is pressed, in place of opening [href].
  final VoidCallback? onPressed;

  /// Builds the content from the states of the card.
  final PressableBuilder builder;

  @override
  State<CardSurface> createState() => _CardSurfaceState();
}

class _CardSurfaceState extends State<CardSurface> {
  static const double _borderWidth = 1.5;

  bool _isHovered = false;

  void _press() {
    if (widget.onPressed case final VoidCallback onPressed) {
      onPressed();
    } else if (widget.linkMode == OhmyuiLinkMode.external) {
      openUrl(context, Uri.parse(widget.href));
    } else {
      openPath(context, widget.href);
    }
  }

  void _setHovered(bool value) => setState(() => _isHovered = value);

  @override
  Widget build(BuildContext context) {
    final bool isLink = widget.href != '';
    if (isLink || widget.onPressed != null) {
      return Pressable(
        label: widget.semanticLabel == '' ? null : widget.semanticLabel,
        semantics: isLink
            ? SemanticsProperties(
                link: true,
                linkUrl: Uri.parse(widget.href),
                // An external link opens a new tab of the browser, or another
                // application on a phone, which tells it by itself.
                hint: kIsWeb && widget.linkMode == OhmyuiLinkMode.external
                    ? OhmyuiI18n.of(context).card.newTab
                    : null,
              )
            : const SemanticsProperties(button: true),
        onPressed: (Offset? position) => _press(),
        builder: _buildSurface,
      );
    }
    final Widget surface = _buildSurface(context, <WidgetState>{
      if (widget.hoverable && _isHovered) WidgetState.hovered,
    });
    // Without it, screen readers would read the texts of more cards as one.
    return Semantics(
      container: true,
      child: widget.hoverable
          ? MouseRegion(
              onEnter: (_) => _setHovered(true),
              onExit: (_) => _setHovered(false),
              child: surface,
            )
          : surface,
    );
  }

  Widget _buildSurface(BuildContext context, Set<WidgetState> states) {
    final OhmyuiThemeData theme = OhmyuiTheme.of(context);
    final OhmyuiColors colors = theme.colors;
    final OhmyuiColorSet? color = colorOfCard(colors, widget.variant);
    final bool isNeutral = widget.variant == OhmyuiCardVariant.neutral;
    final Color accent = color == null
        ? isNeutral
              ? colors.neutral.shade400
              : colors.primary.dark
        : theme.isDark
        ? color.light
        : color.dark;
    final Color surface = switch ((theme.isDark, isNeutral)) {
      (false, false) => colors.neutral.shade0,
      (true, true) => colors.neutral.shade200,
      _ => colors.neutral.shade100,
    };
    final double radius = switch (widget.radius) {
      OhmyuiCardRadius.sm => OhmyuiTokens.radiusSm,
      OhmyuiCardRadius.md => OhmyuiTokens.radiusMd,
      OhmyuiCardRadius.lg => OhmyuiTokens.radiusLg,
    };
    final double padding = switch (widget.padding) {
      OhmyuiCardPadding.none => 0,
      OhmyuiCardPadding.sm => OhmyuiTokens.spacing3,
      OhmyuiCardPadding.md => OhmyuiTokens.spacing5,
      OhmyuiCardPadding.lg => OhmyuiTokens.spacing8,
    };

    return TweenAnimationBuilder<_CardMotion>(
      tween: _CardMotionTween(_motionOf(theme, color, accent, states)),
      duration: states.contains(WidgetState.pressed)
          ? OhmyuiTokens.transitionDurationInstant
          : OhmyuiTokens.transitionDurationNormal,
      curve: OhmyuiTokens.transitionEasingEaseInOut,
      builder: (BuildContext context, _CardMotion motion, Widget? child) {
        return Transform.translate(
          offset: Offset(0, motion.lift),
          child: CustomPaint(
            painter: SurfacePainter(
              radius: radius,
              color: surface,
              gradient: color == null
                  ? null
                  : DiagonalGradient(
                      Color.lerp(
                        surface,
                        color.light,
                        theme.isDark ? 0.2 : 0.3,
                      )!,
                      surface,
                    ),
              borderColor: widget.bordered ? motion.border : null,
              borderWidth: _borderWidth,
              shadows: motion.shadows,
              ringColor: states.contains(WidgetState.focused)
                  ? colors.primary.focus
                  : null,
            ),
            foregroundPainter: widget.accentBar
                ? _AccentBarPainter(
                    color: accent,
                    radius: radius - _borderWidth,
                    direction: Directionality.of(context),
                  )
                : null,
            child: child,
          ),
        );
      },
      child: FillWidth(
        child: Padding(
          padding: EdgeInsets.all(padding + _borderWidth),
          child: DefaultTextStyle.merge(
            style: TextStyle(
              color: colors.textDefault,
              decoration: TextDecoration.none,
            ),
            child: IconTheme.merge(
              data: IconThemeData(color: colors.textDefault),
              child: widget.builder(context, states),
            ),
          ),
        ),
      ),
    );
  }

  /// Place, border and shadows of the card in its current states.
  _CardMotion _motionOf(
    OhmyuiThemeData theme,
    OhmyuiColorSet? color,
    Color accent,
    Set<WidgetState> states,
  ) {
    final OhmyuiNeutralColors neutral = theme.colors.neutral;
    final bool isPressed = states.contains(WidgetState.pressed);
    final bool isHovered = states.contains(WidgetState.hovered);
    final bool isStill = reducesMotionOf(context);
    final Color border =
        color?.light ?? (theme.isDark ? neutral.shade300 : neutral.shade200);
    return (
      lift: isStill
          ? 0
          : isPressed
          ? -OhmyuiTokens.spacingPx
          : isHovered && !isTouchPlatform
          ? -3
          : 0,
      border: color != null && (isPressed || isHovered) ? accent : border,
      shadows: isPressed
          ? <BoxShadow>[_shadow(0.09, y: 6, blur: 20)]
          : !isHovered
          ? _restShadows()
          : color != null
          ? <BoxShadow>[cssShadow(color.shadow, y: 12, blur: 36)]
          : theme.isDark
          ? <BoxShadow>[_shadow(0.4, y: 12, blur: 36)]
          : <BoxShadow>[
              _shadow(0.12, y: 12, blur: 36),
              _shadow(0.06, y: 3, blur: 10),
            ],
    );
  }

  List<BoxShadow> _restShadows() => switch (widget.shadow) {
    OhmyuiCardShadow.none => const <BoxShadow>[],
    OhmyuiCardShadow.sm => <BoxShadow>[
      _shadow(0.06, y: 1, blur: 4),
      _shadow(0.04, y: 1, blur: 2),
    ],
    OhmyuiCardShadow.md => <BoxShadow>[
      _shadow(0.08, y: 4, blur: 16),
      _shadow(0.04, y: 1, blur: 4),
    ],
    OhmyuiCardShadow.lg => <BoxShadow>[
      _shadow(0.1, y: 8, blur: 32),
      _shadow(0.05, y: 2, blur: 8),
    ],
  };

  BoxShadow _shadow(
    double opacity, {
    required double y,
    required double blur,
  }) => cssShadow(Color.fromRGBO(0, 0, 0, opacity), y: y, blur: blur);
}

/// Colors of a variant, or null for the ones without a color.
OhmyuiColorSet? colorOfCard(OhmyuiColors colors, OhmyuiCardVariant variant) =>
    switch (variant) {
      OhmyuiCardVariant.standard || OhmyuiCardVariant.neutral => null,
      OhmyuiCardVariant.primary => colors.primary,
      OhmyuiCardVariant.secondary => colors.secondary,
      OhmyuiCardVariant.tertiary => colors.tertiary,
      OhmyuiCardVariant.success => colors.success,
      OhmyuiCardVariant.warning => colors.warning,
      OhmyuiCardVariant.error => colors.error,
      OhmyuiCardVariant.info => colors.info,
    };

/// What changes with a transition when a card is hovered or pressed.
typedef _CardMotion = ({double lift, Color border, List<BoxShadow> shadows});

class _CardMotionTween extends Tween<_CardMotion> {
  _CardMotionTween(_CardMotion end) : super(end: end);

  @override
  _CardMotion lerp(double t) {
    final _CardMotion a = begin!;
    final _CardMotion b = end!;
    return (
      lift: a.lift + (b.lift - a.lift) * t,
      border: Color.lerp(a.border, b.border, t)!,
      shadows: BoxShadow.lerpList(a.shadows, b.shadows, t)!,
    );
  }
}

/// Bar inside the border, at the start of the card.
class _AccentBarPainter extends CustomPainter {
  const _AccentBarPainter({
    required this.color,
    required this.radius,
    required this.direction,
  });

  final Color color;

  /// Radius of the corners inside the border.
  final double radius;
  final TextDirection direction;

  @override
  void paint(Canvas canvas, Size size) {
    const double width = OhmyuiTokens.borderWidthMd;
    final Rect inner = (Offset.zero & size).deflate(
      _CardSurfaceState._borderWidth,
    );
    canvas
      ..save()
      ..clipRRect(RRect.fromRectAndRadius(inner, Radius.circular(radius)))
      ..drawRect(
        direction == TextDirection.ltr
            ? Rect.fromLTWH(inner.left, inner.top, width, inner.height)
            : Rect.fromLTWH(
                inner.right - width,
                inner.top,
                width,
                inner.height,
              ),
        Paint()..color = color,
      )
      ..restore();
  }

  @override
  bool shouldRepaint(_AccentBarPainter oldDelegate) =>
      color != oldDelegate.color ||
      radius != oldDelegate.radius ||
      direction != oldDelegate.direction;
}
