// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file skeleton.dart
// @description OhmyuiSkeleton: placeholders in the shape of the content that is
// loading (lines of text, circles, rectangles, buttons and badges), with three
// animations, or a spinner.

import 'dart:math' as math;
import 'dart:ui' as ui;

import 'package:flutter/widgets.dart';

import '../theme/theme.dart';
import '../tokens/tokens.dart';
import '../utils/fill_width.dart';
import '../utils/motion.dart';
import 'skeleton_status.dart';

/// Shape of the placeholders of an [OhmyuiSkeleton].
enum OhmyuiSkeletonVariant {
  /// Line of text, as high as the letters around it.
  text,

  /// Circle.
  circle,

  /// Rectangle, such as an image.
  rect,

  /// Button.
  button,

  /// Badge.
  badge,
}

/// Animation of an [OhmyuiSkeleton].
enum OhmyuiSkeletonAnimation {
  /// Light that crosses the placeholders.
  shimmer,

  /// Placeholders that fade.
  pulse,

  /// Wide light that crosses the placeholders.
  wave,

  /// Spinner in place of the placeholders.
  spinner,

  /// No animation.
  none,
}

/// Size of the placeholders of an [OhmyuiSkeleton].
enum OhmyuiSkeletonSize {
  /// Small.
  sm,

  /// Medium.
  md,

  /// Large.
  lg,

  /// As wide as the container. A rectangle is as high as its container, which
  /// sets a height.
  full,
}

/// Corner radius of the placeholders of an [OhmyuiSkeleton].
enum OhmyuiSkeletonRounded {
  /// Square corners.
  none,

  /// Small radius.
  sm,

  /// Medium radius.
  md,

  /// Large radius.
  lg,

  /// Round ends.
  full,
}

/// Placeholders in the shape of the content that is loading.
///
/// Screen readers read the loading message once, and not the shapes.
///
/// ```dart
/// if (exams == null) const OhmyuiSkeleton(count: 3) else ExamList(exams),
/// ```
class OhmyuiSkeleton extends StatefulWidget {
  /// Creates placeholders.
  const OhmyuiSkeleton({
    super.key,
    this.variant = OhmyuiSkeletonVariant.text,
    this.animation = OhmyuiSkeletonAnimation.shimmer,
    this.size = OhmyuiSkeletonSize.md,
    this.width,
    this.widthFactor,
    this.height,
    this.rounded = OhmyuiSkeletonRounded.md,
    this.count = 1,
    this.gap = OhmyuiTokens.spacing2_5,
    this.lastLineFactor = 0.7,
    this.inline = false,
    this.semanticLabel = '',
  }) : assert(count > 0, 'A skeleton has at least one placeholder.'),
       assert(
         width == null || widthFactor == null,
         'A placeholder has a width or a widthFactor, not both.',
       );

  /// Shape of the placeholders.
  final OhmyuiSkeletonVariant variant;

  /// Animation of the placeholders, or a spinner in their place.
  final OhmyuiSkeletonAnimation animation;

  /// Size of the placeholders, where [width] and [height] do not set it.
  final OhmyuiSkeletonSize size;

  /// Width in pixels. When null, the one of the [size].
  final double? width;

  /// Width as a part of the one of the container, from 0 to 1.
  final double? widthFactor;

  /// Height in pixels. When null, the one of the [size].
  final double? height;

  /// Corner radius. Circles stay round.
  final OhmyuiSkeletonRounded rounded;

  /// Number of placeholders, such as the lines of a paragraph.
  final int count;

  /// Space between the placeholders.
  final double gap;

  /// Width of the last line of a text with more lines, as a part of the one of
  /// the container.
  final double lastLineFactor;

  /// Whether the placeholders are in a row instead of a column.
  final bool inline;

  /// Loading message that screen readers read. When empty, the one of the
  /// language.
  final String semanticLabel;

  @override
  State<OhmyuiSkeleton> createState() => _OhmyuiSkeletonState();
}

class _OhmyuiSkeletonState extends State<OhmyuiSkeleton>
    with SingleTickerProviderStateMixin {
  late final AnimationController _progress = AnimationController(vsync: this);

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    _updateMotion();
  }

  @override
  void didUpdateWidget(OhmyuiSkeleton oldWidget) {
    super.didUpdateWidget(oldWidget);
    _updateMotion();
  }

  @override
  void dispose() {
    _progress.dispose();
    super.dispose();
  }

  void _updateMotion() {
    final bool isReduced = reducesMotionOf(context);
    final int milliseconds = switch (widget.animation) {
      OhmyuiSkeletonAnimation.shimmer => isReduced ? 1800 : 1600,
      OhmyuiSkeletonAnimation.wave => 1800,
      OhmyuiSkeletonAnimation.pulse => 1400,
      OhmyuiSkeletonAnimation.spinner => isReduced ? 1600 : 750,
      OhmyuiSkeletonAnimation.none => 0,
    };
    if (milliseconds == 0) {
      _progress.stop();
      return;
    }
    final Duration duration = Duration(milliseconds: milliseconds);
    if (_progress.isAnimating && _progress.duration == duration) return;
    _progress
      ..duration = duration
      ..repeat();
  }

  @override
  Widget build(BuildContext context) {
    return SkeletonStatus(
      label: widget.semanticLabel,
      // Its frames do not paint what is around it again.
      child: RepaintBoundary(
        child: widget.animation == OhmyuiSkeletonAnimation.spinner
            ? _spinner(OhmyuiTheme.of(context))
            : _placeholders(OhmyuiTheme.of(context)),
      ),
    );
  }

  Widget _placeholders(OhmyuiThemeData theme) {
    final Axis direction = widget.inline ? Axis.horizontal : Axis.vertical;
    final bool fillsHeight =
        widget.variant == OhmyuiSkeletonVariant.rect &&
        widget.size == OhmyuiSkeletonSize.full &&
        widget.height == null;
    final List<Widget> placeholders = <Widget>[
      for (int index = 0; index < widget.count; index++)
        _placeholder(theme, isLast: index == widget.count - 1),
    ];
    if (fillsHeight) {
      return Flex(
        direction: direction,
        crossAxisAlignment: widget.inline
            ? CrossAxisAlignment.stretch
            : CrossAxisAlignment.start,
        spacing: widget.gap,
        children: <Widget>[
          for (final Widget placeholder in placeholders)
            Expanded(child: placeholder),
        ],
      );
    }
    if (widget.inline) {
      return Wrap(
        spacing: widget.gap,
        runSpacing: widget.gap,
        crossAxisAlignment: WrapCrossAlignment.center,
        children: placeholders,
      );
    }
    return Column(
      mainAxisSize: MainAxisSize.min,
      crossAxisAlignment: CrossAxisAlignment.start,
      spacing: widget.gap,
      children: placeholders,
    );
  }

  Widget _placeholder(OhmyuiThemeData theme, {required bool isLast}) {
    final bool isCircle = widget.variant == OhmyuiSkeletonVariant.circle;
    final bool isLastLine =
        widget.variant == OhmyuiSkeletonVariant.text &&
        widget.count > 1 &&
        isLast;
    final (double? sizeWidth, double? sizeHeight) = _sizeOf(context);
    final double? factor = widget.width != null
        ? null
        : widget.widthFactor ??
              (isLastLine
                  ? widget.lastLineFactor
                  : sizeWidth == null
                  ? 1
                  : null);
    final Widget shape = CustomPaint(
      painter: _PlaceholderPainter(
        progress: _progress,
        animation:
            widget.animation != OhmyuiSkeletonAnimation.none &&
                reducesMotionOf(context)
            ? OhmyuiSkeletonAnimation.pulse
            : widget.animation,
        base: theme.isDark
            ? theme.colors.neutral.shade300
            : theme.colors.neutral.shade200,
        light: theme.isDark
            ? theme.colors.neutral.shade400
            : theme.colors.neutral.shade100,
        radius: switch (widget.rounded) {
          _ when isCircle => OhmyuiTokens.radiusFull,
          OhmyuiSkeletonRounded.none => OhmyuiTokens.radiusNone,
          OhmyuiSkeletonRounded.sm => OhmyuiTokens.radiusSm,
          OhmyuiSkeletonRounded.md => OhmyuiTokens.radiusMd,
          OhmyuiSkeletonRounded.lg => OhmyuiTokens.radiusLg,
          OhmyuiSkeletonRounded.full => OhmyuiTokens.radiusFull,
        },
      ),
    );
    if (isCircle) {
      return factor != null
          ? FillWidth(
              factor: factor,
              child: AspectRatio(aspectRatio: 1, child: shape),
            )
          : SizedBox.square(
              dimension: widget.width ?? widget.height ?? sizeWidth,
              child: shape,
            );
    }
    final Widget box = SizedBox(
      width: factor != null ? null : widget.width ?? sizeWidth,
      height: widget.height ?? sizeHeight,
      child: shape,
    );
    return factor != null ? FillWidth(factor: factor, child: box) : box;
  }

  /// Width and height of the size: null for the ones of the container.
  (double?, double?) _sizeOf(BuildContext context) {
    final OhmyuiSkeletonSize size = widget.size;
    double line(double factor) =>
        factor *
        MediaQuery.textScalerOf(context).scale(
          DefaultTextStyle.of(context).style.fontSize ??
              OhmyuiTokens.typescaleBodySizeMax,
        );
    return switch (widget.variant) {
      OhmyuiSkeletonVariant.text => (
        null,
        switch (size) {
          OhmyuiSkeletonSize.sm => line(0.7),
          OhmyuiSkeletonSize.md || OhmyuiSkeletonSize.full => line(0.9),
          OhmyuiSkeletonSize.lg => line(1.2),
        },
      ),
      OhmyuiSkeletonVariant.circle => switch (size) {
        OhmyuiSkeletonSize.sm => (OhmyuiTokens.spacing7, null),
        OhmyuiSkeletonSize.md => (OhmyuiTokens.spacing11, null),
        OhmyuiSkeletonSize.lg => (OhmyuiTokens.spacing16, null),
        OhmyuiSkeletonSize.full => (null, null),
      },
      OhmyuiSkeletonVariant.rect => switch (size) {
        OhmyuiSkeletonSize.sm => (null, OhmyuiTokens.spacing20),
        OhmyuiSkeletonSize.md => (null, 160),
        OhmyuiSkeletonSize.lg => (null, 260),
        OhmyuiSkeletonSize.full => (null, null),
      },
      OhmyuiSkeletonVariant.button => switch (size) {
        OhmyuiSkeletonSize.sm => (72, OhmyuiTokens.controlHeightSm),
        OhmyuiSkeletonSize.md => (
          OhmyuiTokens.spacing24,
          OhmyuiTokens.controlHeightMd,
        ),
        OhmyuiSkeletonSize.lg => (
          OhmyuiTokens.spacing32,
          OhmyuiTokens.controlHeightLg,
        ),
        OhmyuiSkeletonSize.full => (null, OhmyuiTokens.controlHeightMd),
      },
      OhmyuiSkeletonVariant.badge => (OhmyuiTokens.spacing14, 22),
    };
  }

  Widget _spinner(OhmyuiThemeData theme) {
    final (double size, double width) = switch (widget.size) {
      OhmyuiSkeletonSize.sm => (
        OhmyuiTokens.spacing4,
        OhmyuiTokens.borderWidthSm,
      ),
      OhmyuiSkeletonSize.md => (OhmyuiTokens.spacing6, 3.0),
      OhmyuiSkeletonSize.lg => (
        OhmyuiTokens.spacing9,
        OhmyuiTokens.borderWidthMd,
      ),
      OhmyuiSkeletonSize.full => (
        OhmyuiTokens.spacing12,
        OhmyuiTokens.borderWidthMd,
      ),
    };
    return Align(
      alignment: AlignmentDirectional.centerStart,
      widthFactor: 1,
      heightFactor: 1,
      child: RotationTransition(
        turns: _progress,
        child: CustomPaint(
          size: Size.square(widget.width ?? widget.height ?? size),
          painter: _SpinnerPainter(
            track: theme.isDark
                ? theme.colors.neutral.shade300
                : theme.colors.neutral.shade200,
            accent: theme.colors.primary.strong,
            width: width,
          ),
        ),
      ),
    );
  }
}

/// Paints a placeholder at a moment of its animation.
class _PlaceholderPainter extends CustomPainter {
  _PlaceholderPainter({
    required this.progress,
    required this.animation,
    required this.base,
    required this.light,
    required this.radius,
  }) : super(repaint: progress);

  /// Moment of the animation, from 0 to 1.
  final Animation<double> progress;
  final OhmyuiSkeletonAnimation animation;
  final Color base;
  final Color light;
  final double radius;

  @override
  void paint(Canvas canvas, Size size) {
    final RRect box = RRect.fromRectAndRadius(
      Offset.zero & size,
      Radius.circular(math.min(radius, size.shortestSide / 2)),
    );
    final double t = progress.value;
    switch (animation) {
      case OhmyuiSkeletonAnimation.pulse:
        final double fade = Curves.easeInOut.transform(1 - (2 * t - 1).abs());
        canvas.drawRRect(
          box,
          Paint()..color = base.withValues(alpha: base.a * (1 - 0.55 * fade)),
        );
      case OhmyuiSkeletonAnimation.shimmer:
        canvas.drawRRect(box, Paint()..color = base);
        _paintLight(
          canvas,
          box,
          moment: Curves.easeInOut.transform(t),
          reach: 2,
          degrees: 100,
          stops: const <double>[0.3, 0.5, 0.5, 0.7],
        );
      case OhmyuiSkeletonAnimation.wave:
        canvas.drawRRect(box, Paint()..color = base);
        _paintLight(
          canvas,
          box,
          moment: t,
          reach: 2.5,
          degrees: 115,
          stops: const <double>[0.25, 0.4, 0.6, 0.75],
        );
      case OhmyuiSkeletonAnimation.spinner || OhmyuiSkeletonAnimation.none:
        canvas.drawRRect(box, Paint()..color = base);
    }
  }

  /// Paints a gradient [reach] times as wide as the box, which repeats and moves
  /// as a background of CSS from `200%` to `-200%`.
  void _paintLight(
    Canvas canvas,
    RRect box, {
    required double moment,
    required double reach,
    required double degrees,
    required List<double> stops,
  }) {
    final double width = box.width * reach;
    if (width == 0) return;
    final double offset = (box.width - width) * (2 - 4 * moment) % width;
    final double angle = degrees * math.pi / 180;
    final double half =
        (width * math.sin(angle).abs() + box.height * math.cos(angle).abs()) /
        2;
    final Offset direction = Offset(math.sin(angle), -math.cos(angle)) * half;
    canvas
      ..save()
      ..clipRRect(box);
    for (final double left in <double>[offset - width, offset]) {
      final Rect tile = Rect.fromLTWH(left, 0, width, box.height);
      canvas.drawRect(
        tile,
        Paint()
          ..shader = ui.Gradient.linear(
            tile.center - direction,
            tile.center + direction,
            <Color>[base, light, light, base],
            stops,
          ),
      );
    }
    canvas.restore();
  }

  @override
  bool shouldRepaint(_PlaceholderPainter oldDelegate) =>
      progress != oldDelegate.progress ||
      animation != oldDelegate.animation ||
      base != oldDelegate.base ||
      light != oldDelegate.light ||
      radius != oldDelegate.radius;
}

/// Paints a ring with a quarter in the accent color.
class _SpinnerPainter extends CustomPainter {
  const _SpinnerPainter({
    required this.track,
    required this.accent,
    required this.width,
  });

  final Color track;
  final Color accent;

  /// Width of the ring.
  final double width;

  @override
  void paint(Canvas canvas, Size size) {
    final Rect ring = (Offset.zero & size).deflate(width / 2);
    final Paint paint = Paint()
      ..style = PaintingStyle.stroke
      ..strokeWidth = width;
    canvas
      ..drawArc(
        ring,
        -math.pi / 4,
        math.pi * 3 / 2,
        false,
        paint..color = track,
      )
      ..drawArc(
        ring,
        -math.pi * 3 / 4,
        math.pi / 2,
        false,
        paint..color = accent,
      );
  }

  @override
  bool shouldRepaint(_SpinnerPainter oldDelegate) =>
      track != oldDelegate.track ||
      accent != oldDelegate.accent ||
      width != oldDelegate.width;
}
