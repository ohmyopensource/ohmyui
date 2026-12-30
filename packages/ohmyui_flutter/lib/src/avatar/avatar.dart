// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file avatar.dart
// @description OhmyuiAvatar: the image of a person or of an entity, or its
// initials, in six sizes, three shapes and eight colors, with a ring, a presence
// dot and an action.

import 'package:flutter/widgets.dart';

import '../i18n/i18n.dart';
import '../i18n/interpolate.dart';
import '../i18n/messages.dart';
import '../icons/icons.dart';
import '../theme/theme.dart';
import '../tokens/colors.dart';
import '../tokens/tokens.dart';
import '../utils/css_paint.dart';
import '../utils/motion.dart';
import '../utils/pressable.dart';
import '../utils/touch_target.dart';
import 'initials.dart';

/// Size of an [OhmyuiAvatar].
enum OhmyuiAvatarSize {
  /// 24 pixels.
  xs,

  /// 32 pixels.
  sm,

  /// 40 pixels.
  md,

  /// 52 pixels.
  lg,

  /// 68 pixels.
  xl,

  /// 88 pixels.
  xxl,
}

/// Shape of an [OhmyuiAvatar].
enum OhmyuiAvatarShape {
  /// Circle.
  circle,

  /// Square with rounded corners.
  rounded,

  /// Square with slightly rounded corners.
  square,
}

/// Color of the initials, of the icon and of the ring of an [OhmyuiAvatar].
enum OhmyuiAvatarVariant {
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

/// Presence that the dot of an [OhmyuiAvatar] shows.
enum OhmyuiAvatarDotStatus {
  /// No dot.
  none,

  /// Green dot.
  online,

  /// Gray dot.
  offline,

  /// Red dot.
  busy,

  /// Yellow dot.
  away,
}

/// Thickness of the ring of an [OhmyuiAvatar].
enum OhmyuiAvatarRingSize {
  /// 2 pixels.
  sm,

  /// 3 pixels.
  md,

  /// 4 pixels.
  lg,
}

/// Image of a person or of an entity.
///
/// Without an [image], while it loads and when it does not load, the avatar
/// shows the initials of the [name], or an icon without a name. It keeps its
/// size also where the container is larger.
///
/// ```dart
/// OhmyuiAvatar(
///   name: 'Ada Lovelace',
///   image: const NetworkImage('https://example.com/ada.jpg'),
///   dotStatus: .online,
/// )
/// ```
class OhmyuiAvatar extends StatelessWidget {
  /// Creates an avatar.
  const OhmyuiAvatar({
    super.key,
    this.image,
    this.name = '',
    this.size = OhmyuiAvatarSize.md,
    this.shape = OhmyuiAvatarShape.circle,
    this.variant = OhmyuiAvatarVariant.primary,
    this.showRing = false,
    this.ringSize = OhmyuiAvatarRingSize.md,
    this.ringColor,
    this.ringGap = true,
    this.dotStatus = OhmyuiAvatarDotStatus.none,
    this.semanticLabel = '',
    this.onPressed,
  });

  /// Image, such as a [NetworkImage] or an [AssetImage].
  final ImageProvider<Object>? image;

  /// Name of the person or of the entity: the source of the initials and what
  /// screen readers read.
  final String name;

  /// Size of the avatar, without the ring.
  final OhmyuiAvatarSize size;

  /// Shape.
  final OhmyuiAvatarShape shape;

  /// Color of the initials, of the icon and of the ring.
  final OhmyuiAvatarVariant variant;

  /// Whether the avatar has a ring around it.
  final bool showRing;

  /// Thickness of the ring.
  final OhmyuiAvatarRingSize ringSize;

  /// Color of the ring. When null, the one of the [variant].
  final Color? ringColor;

  /// Whether a space in the color of the surface is between the avatar and the
  /// ring.
  final bool ringGap;

  /// Presence that the dot shows. Screen readers read it after the name.
  final OhmyuiAvatarDotStatus dotStatus;

  /// Name that screen readers read, in place of the [name].
  final String semanticLabel;

  /// Called when the avatar is pressed. When null, it is only an image.
  final VoidCallback? onPressed;

  @override
  Widget build(BuildContext context) {
    final OhmyuiThemeData theme = OhmyuiTheme.of(context);
    final String label = _labelOf(OhmyuiI18n.of(context).avatar);
    final VoidCallback? onPressed = this.onPressed;
    // Keep the size also where the container asks to fill it.
    return Align(
      alignment: AlignmentDirectional.centerStart,
      widthFactor: 1,
      heightFactor: 1,
      child: onPressed == null
          ? Semantics(
              container: true,
              image: true,
              label: label,
              child: ExcludeSemantics(
                child: _picture(theme, const <WidgetState>{}),
              ),
            )
          : Pressable(
              label: label,
              onPressed: (Offset? position) => onPressed(),
              builder: (BuildContext context, Set<WidgetState> states) =>
                  _moving(theme, states, isStill: reducesMotionOf(context)),
            ),
    );
  }

  String _labelOf(OhmyuiAvatarMessages texts) {
    final String label = semanticLabel != ''
        ? semanticLabel
        : name != ''
        ? name
        : texts.label;
    final String? status = switch (dotStatus) {
      OhmyuiAvatarDotStatus.none => null,
      OhmyuiAvatarDotStatus.online => texts.online,
      OhmyuiAvatarDotStatus.offline => texts.offline,
      OhmyuiAvatarDotStatus.busy => texts.busy,
      OhmyuiAvatarDotStatus.away => texts.away,
    };
    if (status == null) return label;
    return interpolate(texts.labelWithStatus, <String, Object>{
      'label': label,
      'status': status,
    });
  }

  /// The picture, which grows under the mouse and shrinks when it is pressed.
  Widget _moving(
    OhmyuiThemeData theme,
    Set<WidgetState> states, {
    required bool isStill,
  }) {
    final bool isPressed = states.contains(WidgetState.pressed);
    final bool isHovered =
        states.contains(WidgetState.hovered) && !isTouchPlatform;
    return TweenAnimationBuilder<double>(
      tween: Tween<double>(
        end: isStill
            ? 1
            : isPressed
            ? 0.97
            : isHovered
            ? 1.06
            : 1,
      ),
      duration: OhmyuiTokens.transitionDurationFast,
      curve: OhmyuiTokens.transitionEasingEase,
      builder: (BuildContext context, double scale, Widget? child) =>
          Transform.scale(scale: scale, child: child),
      child: _picture(theme, states),
    );
  }

  /// The ring, the face and the dot.
  Widget _picture(OhmyuiThemeData theme, Set<WidgetState> states) {
    final OhmyuiColors colors = theme.colors;
    final _AvatarMetrics metrics = _metricsOf(size);
    final _AvatarLook look = _lookOf(theme);
    final double radius = switch (shape) {
      OhmyuiAvatarShape.circle => OhmyuiTokens.radiusFull,
      OhmyuiAvatarShape.rounded => OhmyuiTokens.radiusMd,
      OhmyuiAvatarShape.square => OhmyuiTokens.radiusSm,
    };
    final (double ringWidth, double gapWidth) = switch (ringSize) {
      _ when !showRing => (0, 0),
      OhmyuiAvatarRingSize.sm => (OhmyuiTokens.borderWidthSm, 2),
      OhmyuiAvatarRingSize.md => (3, 3),
      OhmyuiAvatarRingSize.lg => (OhmyuiTokens.borderWidthMd, 3),
    };
    final double gap = ringGap ? gapWidth : 0;
    final Color surface = theme.isDark
        ? colors.neutral.shade100
        : colors.neutral.shade0;

    return CustomPaint(
      painter: SurfacePainter(
        radius: radius + gap + ringWidth,
        color: gap > 0 ? surface : null,
        borderColor: ringColor ?? look.accent,
        borderWidth: ringWidth,
        shadows: <BoxShadow>[
          if (states.contains(WidgetState.hovered))
            cssShadow(const Color.fromRGBO(0, 0, 0, 0.15), y: 4, blur: 16),
        ],
        ringColor: states.contains(WidgetState.focused)
            ? colors.primary.focus
            : null,
      ),
      child: Padding(
        padding: EdgeInsets.all(gap + ringWidth),
        child: SizedBox.square(
          dimension: metrics.box,
          child: Stack(
            clipBehavior: Clip.none,
            children: <Widget>[
              Positioned.fill(
                child: CustomPaint(
                  painter: SurfacePainter(
                    radius: radius,
                    gradient: DiagonalGradient(look.start, look.end),
                  ),
                  child: _face(theme, metrics, look, radius),
                ),
              ),
              if (dotStatus != OhmyuiAvatarDotStatus.none)
                PositionedDirectional(
                  end: metrics.dotOffset,
                  bottom: metrics.dotOffset,
                  child: _dot(colors, metrics, surface),
                ),
            ],
          ),
        ),
      ),
    );
  }

  /// The image, or what takes its place.
  Widget _face(
    OhmyuiThemeData theme,
    _AvatarMetrics metrics,
    _AvatarLook look,
    double radius,
  ) {
    final String initials = initialsOf(name);
    final Widget fallback = Center(
      child: initials == ''
          ? Opacity(
              opacity: 0.7,
              child: Icon(
                OhmyuiIcons.userRound,
                size: metrics.iconSize,
                color: look.text,
              ),
            )
          : Text(
              initials,
              maxLines: 1,
              // Part of a picture, which does not grow with the text.
              textScaler: TextScaler.noScaling,
              style: TextStyle(
                color: look.text,
                fontFamily: theme.bodyFontFamily,
                fontSize: metrics.fontSize,
                fontWeight: OhmyuiTokens.fontWeightBold,
                letterSpacing: 0.03 * metrics.fontSize,
                height: OhmyuiTokens.fontLineHeightNone,
                leadingDistribution: TextLeadingDistribution.even,
                decoration: TextDecoration.none,
              ),
            ),
    );
    final ImageProvider<Object>? image = this.image;
    if (image == null) return fallback;
    return ClipRRect(
      borderRadius: BorderRadius.circular(radius),
      child: Image(
        image: image,
        fit: BoxFit.cover,
        frameBuilder: (
          BuildContext context,
          Widget child,
          int? frame,
          bool wasSynchronouslyLoaded,
        ) => frame == null && !wasSynchronouslyLoaded ? fallback : child,
        errorBuilder: (
          BuildContext context,
          Object error,
          StackTrace? stackTrace,
        ) => fallback,
      ),
    );
  }

  /// The presence, with a border in the color of the surface.
  Widget _dot(OhmyuiColors colors, _AvatarMetrics metrics, Color surface) {
    return DecoratedBox(
      decoration: ShapeDecoration(shape: const CircleBorder(), color: surface),
      child: Padding(
        padding: EdgeInsets.all(metrics.dotBorder),
        child: DecoratedBox(
          decoration: ShapeDecoration(
            shape: const CircleBorder(),
            color: switch (dotStatus) {
              OhmyuiAvatarDotStatus.none => null,
              OhmyuiAvatarDotStatus.online => colors.success.strong,
              OhmyuiAvatarDotStatus.offline => colors.borderControl,
              OhmyuiAvatarDotStatus.busy => colors.error.strong,
              OhmyuiAvatarDotStatus.away => colors.warning.strong,
            },
          ),
          child: SizedBox.square(dimension: metrics.dotSize),
        ),
      ),
    );
  }

  _AvatarLook _lookOf(OhmyuiThemeData theme) {
    final OhmyuiColors colors = theme.colors;
    final OhmyuiNeutralColors neutral = colors.neutral;
    _AvatarLook lookOf(OhmyuiColorSet color) => (
      start: color.light,
      end: color.dark,
      text: color.text,
      accent: theme.isDark ? color.light : color.dark,
    );
    return switch (variant) {
      OhmyuiAvatarVariant.primary => lookOf(colors.primary),
      OhmyuiAvatarVariant.secondary => lookOf(colors.secondary),
      OhmyuiAvatarVariant.tertiary => lookOf(colors.tertiary),
      OhmyuiAvatarVariant.success => lookOf(colors.success),
      OhmyuiAvatarVariant.warning => lookOf(colors.warning),
      OhmyuiAvatarVariant.error => lookOf(colors.error),
      OhmyuiAvatarVariant.info => lookOf(colors.info),
      OhmyuiAvatarVariant.neutral => (
        start: neutral.shade200,
        end: neutral.shade300,
        text: neutral.shade500,
        accent: neutral.shade400,
      ),
    };
  }
}

/// Colors of an avatar: its gradient, its text and its ring.
typedef _AvatarLook = ({Color start, Color end, Color text, Color accent});

/// Measures of an avatar.
typedef _AvatarMetrics = ({
  double box,
  double fontSize,
  double iconSize,
  double dotSize,
  double dotBorder,
  double dotOffset,
});

_AvatarMetrics _metricsOf(OhmyuiAvatarSize size) => switch (size) {
  OhmyuiAvatarSize.xs => (
    box: OhmyuiTokens.spacing6,
    fontSize: OhmyuiTokens.fontSize2xs,
    iconSize: OhmyuiTokens.iconSizeXs,
    dotSize: OhmyuiTokens.spacing1_5,
    dotBorder: 1.5,
    dotOffset: -OhmyuiTokens.spacingPx,
  ),
  OhmyuiAvatarSize.sm => (
    box: OhmyuiTokens.spacing8,
    fontSize: OhmyuiTokens.fontSizeXs,
    iconSize: OhmyuiTokens.iconSizeMd,
    dotSize: OhmyuiTokens.spacing2,
    dotBorder: OhmyuiTokens.borderWidthSm,
    dotOffset: 0,
  ),
  OhmyuiAvatarSize.md => (
    box: OhmyuiTokens.spacing10,
    fontSize: OhmyuiTokens.fontSizeSm,
    iconSize: OhmyuiTokens.iconSizeXl,
    dotSize: OhmyuiTokens.spacing2_5,
    dotBorder: OhmyuiTokens.borderWidthSm,
    dotOffset: 0,
  ),
  OhmyuiAvatarSize.lg => (
    box: 52,
    fontSize: OhmyuiTokens.fontSizeLg,
    iconSize: 26,
    dotSize: 13,
    dotBorder: OhmyuiTokens.borderWidthSm,
    dotOffset: 0,
  ),
  OhmyuiAvatarSize.xl => (
    box: 68,
    fontSize: OhmyuiTokens.fontSizeXl,
    iconSize: 32,
    dotSize: OhmyuiTokens.spacing4,
    dotBorder: 2.5,
    dotOffset: 0,
  ),
  OhmyuiAvatarSize.xxl => (
    box: 88,
    fontSize: OhmyuiTokens.fontSize3xl,
    iconSize: 40,
    dotSize: OhmyuiTokens.spacing5,
    dotBorder: 3,
    dotOffset: 0,
  ),
};
