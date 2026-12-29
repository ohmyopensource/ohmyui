// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file timeline_marker.dart
// @description Dot or icon of an event of OhmyuiTimeline: full when the event
// is done, empty when it is to come, and with a halo while it is in progress.

import 'package:flutter/widgets.dart';

import '../theme/theme.dart';
import '../tokens/colors.dart';
import '../tokens/tokens.dart';
import '../utils/css_paint.dart';
import '../utils/looping.dart';
import '../utils/motion.dart';
import 'timeline_item.dart';

/// Measures of a timeline, in pixels.
typedef TimelineMetrics = ({
  double fontSize,
  double noteFontSize,
  double marker,
  double icon,
  double dot,
});

/// Marker of an event.
class TimelineMarker extends StatelessWidget {
  /// Creates a marker.
  const TimelineMarker({
    super.key,
    required this.icon,
    required this.status,
    required this.color,
    required this.metrics,
  });

  /// Icon in the marker. When null, the marker is a dot.
  final Widget? icon;

  /// State of the event.
  final OhmyuiTimelineStatus? status;

  /// Colors of the event.
  final OhmyuiColorSet color;

  /// Measures of the timeline.
  final TimelineMetrics metrics;

  @override
  Widget build(BuildContext context) {
    return SizedBox.square(
      dimension: metrics.marker,
      child: Center(
        child: status != OhmyuiTimelineStatus.current
            ? _circle(context, halo: null)
            : reducesMotionOf(context)
            ? _circle(context, halo: 0)
            // Its frames do not paint what is around it again.
            : RepaintBoundary(
                child: Looping(
                  duration: const Duration(seconds: 2),
                  builder: (BuildContext context, Animation<double> progress) =>
                      AnimatedBuilder(
                        animation: progress,
                        builder: (BuildContext context, Widget? _) => _circle(
                          context,
                          // It goes and comes back.
                          halo: OhmyuiTokens.transitionEasingEaseInOut
                              .transform(1 - (2 * progress.value - 1).abs()),
                        ),
                      ),
                ),
              ),
      ),
    );
  }

  /// The circle, with a [halo] from 0, when it has its color, to 1, when it is
  /// wide and transparent.
  Widget _circle(BuildContext context, {required double? halo}) {
    final OhmyuiColors colors = OhmyuiTheme.of(context).colors;
    final double font = metrics.fontSize;
    final bool isUpcoming = status == OhmyuiTimelineStatus.upcoming;
    final bool isDone = status == OhmyuiTimelineStatus.done;
    return CustomPaint(
      painter: SurfacePainter(
        radius: OhmyuiTokens.radiusFull,
        color: isUpcoming ? colors.surfaceDefault : color.strong,
        gradient: isUpcoming || isDone
            ? null
            : DiagonalGradient(color.light, color.dark),
        borderColor: isUpcoming ? colors.borderControl : null,
        borderWidth: isUpcoming ? OhmyuiTokens.borderWidthSm : 0,
        ringColor: halo == null
            ? null
            : color.light.withValues(alpha: 0.45 * (1 - halo)),
        ringWidth: (0.25 + 0.2 * (halo ?? 0)) * font,
        ringOffset: 0,
      ),
      child: SizedBox.square(
        dimension: icon == null ? metrics.dot : metrics.marker,
        child: icon == null
            ? null
            : Center(
                child: IconTheme.merge(
                  data: IconThemeData(
                    size: metrics.icon,
                    color: isUpcoming
                        ? colors.textSubtle
                        : isDone
                        ? color.onStrong
                        : color.text,
                  ),
                  child: icon!,
                ),
              ),
      ),
    );
  }
}
