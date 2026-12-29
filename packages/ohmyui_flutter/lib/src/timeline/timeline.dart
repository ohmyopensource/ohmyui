// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file timeline.dart
// @description OhmyuiTimeline: events in order along a line, each with a
// marker, a title, a date and a text, done, in progress or to come, in a
// column, on both sides of the line or in a row, in eight colors and three
// sizes.

import 'dart:math' as math;

import 'package:flutter/rendering.dart';
import 'package:flutter/widgets.dart';

import '../calendar/date_language.dart';
import '../i18n/i18n.dart';
import '../i18n/messages.dart';
import '../stepper/step_header.dart' show paintStepLine;
import '../theme/theme.dart';
import '../time_picker/clock.dart';
import '../time_picker/time.dart';
import '../tokens/colors.dart';
import '../tokens/tokens.dart';
import '../utils/fill_width.dart';
import '../utils/keyboard_scroll.dart';
import '../utils/neutral_set.dart';
import 'timeline_item.dart';
import 'timeline_marker.dart';

/// Size of the markers and of the texts of an [OhmyuiTimeline].
enum OhmyuiTimelineSize {
  /// Text of 13 pixels.
  sm,

  /// Text of 15 pixels.
  md,

  /// Text of 17 pixels.
  lg,
}

/// Side of the line where the events of a vertical [OhmyuiTimeline] are.
enum OhmyuiTimelineAlign {
  /// All after the line.
  start,

  /// One on each side in turn, with the date on the other side. A narrow
  /// timeline has all the events after the line.
  alternate,
}

/// Events in order along a line.
///
/// With a [OhmyuiTimelineItem.status] the events show a process, such as a
/// delivery: screen readers read the state of each one.
///
/// ```dart
/// OhmyuiTimeline(
///   items: <OhmyuiTimelineItem>[
///     OhmyuiTimelineItem(
///       title: 'Application sent',
///       date: DateTime(2026, 12, 1),
///       status: .done,
///     ),
///     const OhmyuiTimelineItem(title: 'Interview', status: .current),
///     const OhmyuiTimelineItem(title: 'Answer', status: .upcoming),
///   ],
/// )
/// ```
class OhmyuiTimeline extends StatelessWidget {
  /// Creates a timeline.
  const OhmyuiTimeline({
    super.key,
    required this.items,
    this.orientation = Axis.vertical,
    this.align = OhmyuiTimelineAlign.start,
    this.variant = OhmyuiTimelineVariant.primary,
    this.size = OhmyuiTimelineSize.md,
    this.semanticLabel = '',
  });

  static const double _lineWidth = OhmyuiTokens.borderWidthSm;

  /// Events, from the first one.
  final List<OhmyuiTimelineItem> items;

  /// Direction of the line. A horizontal timeline scrolls when its events do
  /// not fit.
  final Axis orientation;

  /// Side of the line where the events of a vertical timeline are.
  final OhmyuiTimelineAlign align;

  /// Color of the markers and of the lines.
  final OhmyuiTimelineVariant variant;

  /// Size of the markers and of the texts.
  final OhmyuiTimelineSize size;

  /// Name of the list that screen readers read. When empty, the one of the
  /// language.
  final String semanticLabel;

  TimelineMetrics get _metrics => switch (size) {
    OhmyuiTimelineSize.sm => (
      fontSize: OhmyuiTokens.fontSizeSm,
      noteFontSize: OhmyuiTokens.fontSizeXs,
      marker: OhmyuiTokens.spacing6,
      icon: OhmyuiTokens.iconSizeSm,
      dot: OhmyuiTokens.spacing2_5,
    ),
    OhmyuiTimelineSize.md => (
      fontSize: OhmyuiTokens.fontSizeMd,
      noteFontSize: OhmyuiTokens.fontSizeSm,
      marker: OhmyuiTokens.spacing8,
      icon: OhmyuiTokens.iconSizeMd,
      dot: OhmyuiTokens.spacing3,
    ),
    OhmyuiTimelineSize.lg => (
      fontSize: OhmyuiTokens.fontSizeLg,
      noteFontSize: OhmyuiTokens.fontSizeMd,
      marker: OhmyuiTokens.spacing10,
      icon: OhmyuiTokens.iconSizeXl,
      dot: OhmyuiTokens.spacing3_5,
    ),
  };

  @override
  Widget build(BuildContext context) {
    if (items.isEmpty) return const SizedBox.shrink();
    return DefaultTextStyle.merge(
      style: TextStyle(
        fontSize: _metrics.fontSize,
        leadingDistribution: TextLeadingDistribution.even,
      ),
      child: FillWidth(
        child: LayoutBuilder(
          builder: (BuildContext context, BoxConstraints constraints) =>
              switch (orientation) {
                Axis.horizontal => _row(context, constraints.maxWidth),
                Axis.vertical => _column(context, constraints.maxWidth),
              },
        ),
      ),
    );
  }

  /// The list of the events, for screen readers.
  Widget _list(BuildContext context, Widget child) => Semantics(
    container: true,
    explicitChildNodes: true,
    role: SemanticsRole.list,
    label: semanticLabel != ''
        ? semanticLabel
        : OhmyuiI18n.of(context).timeline.label,
    child: child,
  );

  /// An event of the list.
  Widget _listItem(
    BuildContext context,
    OhmyuiTimelineItem item,
    Widget child,
  ) {
    final OhmyuiTimelineMessages texts = OhmyuiI18n.of(context).timeline;
    final String? status = switch (item.status) {
      OhmyuiTimelineStatus.done => texts.done,
      OhmyuiTimelineStatus.current => texts.current,
      OhmyuiTimelineStatus.upcoming => texts.upcoming,
      null => null,
    };
    final bool hasTexts = item.child == null;
    return Semantics(
      container: true,
      explicitChildNodes: !hasTexts,
      excludeSemantics: hasTexts,
      role: SemanticsRole.listItem,
      selected: item.status == OhmyuiTimelineStatus.current ? true : null,
      label: <String>[
        if (hasTexts)
          for (final String text in <String>[
            item.title,
            _dateOf(context, item),
            item.description,
          ])
            if (text != '') text,
        ?status,
      ].join(', '),
      child: child,
    );
  }

  // Events in a column.

  Widget _column(BuildContext context, double width) {
    final bool isAlternate =
        align == OhmyuiTimelineAlign.alternate &&
        width >= 30 * _metrics.fontSize &&
        width.isFinite;
    return _list(
      context,
      Column(
        mainAxisSize: MainAxisSize.min,
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: <Widget>[
          for (final (int index, OhmyuiTimelineItem item) in items.indexed)
            _listItem(
              context,
              item,
              _eventInColumn(
                context,
                item,
                isAlternate: isAlternate,
                isSwapped: isAlternate && index.isOdd,
                isLast: index == items.length - 1,
              ),
            ),
        ],
      ),
    );
  }

  Widget _eventInColumn(
    BuildContext context,
    OhmyuiTimelineItem item, {
    required bool isAlternate,
    required bool isSwapped,
    required bool isLast,
  }) {
    final double font = _metrics.fontSize;
    final double marker = _metrics.marker;
    // The first line of the title is at the center of the marker.
    final double top = math.max(
      0,
      (marker - OhmyuiTokens.fontLineHeightSnug * font) / 2,
    );
    final Widget body = Padding(
      padding: EdgeInsets.only(top: top, bottom: isLast ? 0 : 1.5 * font),
      child: _body(context, item, isAtEnd: isSwapped, showsDate: !isAlternate),
    );
    final Widget opposite = Padding(
      padding: EdgeInsets.only(top: top),
      child: Align(
        alignment: isSwapped
            ? AlignmentDirectional.topStart
            : AlignmentDirectional.topEnd,
        heightFactor: 1,
        child: _date(context, item),
      ),
    );
    return CustomPaint(
      foregroundPainter: isLast
          ? null
          : _LinePainter(
              color: _lineColorOf(context, item),
              marker: marker,
              space: 0.25 * font,
              isCentered: isAlternate,
              direction: Directionality.of(context),
            ),
      child: ConstrainedBox(
        constraints: BoxConstraints(
          minHeight: isLast ? marker : marker + 2 * font,
        ),
        child: Row(
          crossAxisAlignment: CrossAxisAlignment.start,
          spacing: 0.875 * font,
          children: <Widget>[
            if (isAlternate) Expanded(child: isSwapped ? body : opposite),
            _marker(context, item),
            Expanded(child: isSwapped ? opposite : body),
          ],
        ),
      ),
    );
  }

  // Events in a row.

  Widget _row(BuildContext context, double width) {
    final double font = _metrics.fontSize;
    final double smallest = 11 * font;
    final double event = width.isFinite
        ? math.max(smallest, width / items.length)
        : smallest;
    return KeyboardScroll(
      radius: OhmyuiTokens.radiusMd,
      ringColor: _colorOf(context, null).focus,
      builder:
          (
            BuildContext context,
            ScrollController horizontal,
            ScrollController vertical,
          ) => SingleChildScrollView(
            controller: horizontal,
            scrollDirection: Axis.horizontal,
            // The items of the list are inside it, not inside what scrolls.
            child: _list(
              context,
              Row(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: <Widget>[
                  for (final (int index, OhmyuiTimelineItem item)
                      in items.indexed)
                    SizedBox(
                      width: event,
                      child: _listItem(
                        context,
                        item,
                        _eventInRow(
                          context,
                          item,
                          isLast: index == items.length - 1,
                        ),
                      ),
                    ),
                ],
              ),
            ),
          ),
    );
  }

  Widget _eventInRow(
    BuildContext context,
    OhmyuiTimelineItem item, {
    required bool isLast,
  }) {
    final double font = _metrics.fontSize;
    return Column(
      mainAxisSize: MainAxisSize.min,
      crossAxisAlignment: CrossAxisAlignment.start,
      children: <Widget>[
        Row(
          children: <Widget>[
            _marker(context, item),
            if (!isLast)
              Expanded(
                child: Padding(
                  padding: EdgeInsets.symmetric(horizontal: 0.25 * font),
                  child: DecoratedBox(
                    decoration: ShapeDecoration(
                      shape: const StadiumBorder(),
                      color: _lineColorOf(context, item),
                    ),
                    child: const SizedBox(height: _lineWidth),
                  ),
                ),
              ),
          ],
        ),
        Padding(
          padding: EdgeInsetsDirectional.fromSTEB(
            0,
            0.75 * font,
            1.5 * font,
            0.25 * font,
          ),
          child: _body(context, item, isAtEnd: false, showsDate: true),
        ),
      ],
    );
  }

  // Parts of an event.

  Widget _marker(BuildContext context, OhmyuiTimelineItem item) =>
      TimelineMarker(
        icon: item.icon,
        status: item.status,
        color: _colorOf(context, item),
        metrics: _metrics,
      );

  Widget _body(
    BuildContext context,
    OhmyuiTimelineItem item, {
    required bool isAtEnd,
    required bool showsDate,
  }) {
    if (item.child case final Widget child) return child;
    final OhmyuiThemeData theme = OhmyuiTheme.of(context);
    final TextAlign align = isAtEnd ? TextAlign.end : TextAlign.start;
    return Column(
      mainAxisSize: MainAxisSize.min,
      crossAxisAlignment: CrossAxisAlignment.stretch,
      spacing: 0.25 * _metrics.fontSize,
      children: <Widget>[
        if (item.title != '')
          Text(
            item.title,
            textAlign: align,
            style: TextStyle(
              color: item.status == OhmyuiTimelineStatus.upcoming
                  ? theme.colors.textMuted
                  : theme.colors.textDefault,
              fontFamily: theme.headingFontFamily,
              fontWeight: OhmyuiTokens.fontWeightSemibold,
              height: OhmyuiTokens.fontLineHeightSnug,
            ),
          ),
        if (showsDate && _dateOf(context, item) != '') _date(context, item),
        if (item.description != '')
          Text(
            item.description,
            textAlign: align,
            style: TextStyle(
              color: theme.colors.textMuted,
              fontFamily: theme.bodyFontFamily,
              height: OhmyuiTokens.fontLineHeightRelaxed,
            ),
          ),
      ],
    );
  }

  Widget _date(BuildContext context, OhmyuiTimelineItem item) {
    final OhmyuiThemeData theme = OhmyuiTheme.of(context);
    return Text(
      _dateOf(context, item),
      style: TextStyle(
        color: theme.colors.textSubtle,
        fontFamily: theme.bodyFontFamily,
        fontSize: _metrics.noteFontSize,
        height: OhmyuiTokens.fontLineHeightNormal,
      ),
    );
  }

  /// Written date of an event, empty when it has none.
  String _dateOf(BuildContext context, OhmyuiTimelineItem item) {
    if (item.dateLabel != '') return item.dateLabel;
    final DateTime? date = item.date;
    if (date == null) return '';
    final String day = DateLanguage.of(OhmyuiI18n.languageOf(context))
        .shortLabel(date);
    if (!item.showTime) return day;
    final String time = formatClock(
      clockOf(OhmyuiTime.fromDateTime(date)),
      OhmyuiI18n.of(context).timePicker,
      hourCycleOf(context, null),
      hasSeconds: false,
    );
    return '$day, $time';
  }

  Color _lineColorOf(BuildContext context, OhmyuiTimelineItem item) =>
      item.status == OhmyuiTimelineStatus.done
      ? _colorOf(context, item).strong
      : OhmyuiTheme.of(context).colors.borderDefault;

  /// Colors of an event, or of the timeline.
  OhmyuiColorSet _colorOf(BuildContext context, OhmyuiTimelineItem? item) {
    final OhmyuiColors colors = OhmyuiTheme.of(context).colors;
    return switch (item?.variant ?? variant) {
      OhmyuiTimelineVariant.primary => colors.primary,
      OhmyuiTimelineVariant.secondary => colors.secondary,
      OhmyuiTimelineVariant.tertiary => colors.tertiary,
      OhmyuiTimelineVariant.success => colors.success,
      OhmyuiTimelineVariant.warning => colors.warning,
      OhmyuiTimelineVariant.error => colors.error,
      OhmyuiTimelineVariant.info => colors.info,
      OhmyuiTimelineVariant.neutral => neutralSetOf(colors),
    };
  }
}

/// Paints the line from the marker of an event down to the next one.
class _LinePainter extends CustomPainter {
  const _LinePainter({
    required this.color,
    required this.marker,
    required this.space,
    required this.isCentered,
    required this.direction,
  });

  final Color color;

  /// Diameter of the marker.
  final double marker;

  /// Space between a marker and the line.
  final double space;

  /// Whether the marker is at the center of the event, and not at its start.
  final bool isCentered;
  final TextDirection direction;

  @override
  void paint(Canvas canvas, Size size) {
    const double width = OhmyuiTimeline._lineWidth;
    final double center = isCentered
        ? size.width / 2
        : direction == TextDirection.ltr
        ? marker / 2
        : size.width - marker / 2;
    paintStepLine(
      canvas,
      Rect.fromLTRB(
        center - width / 2,
        marker + space,
        center + width / 2,
        size.height - space,
      ),
      color,
    );
  }

  @override
  bool shouldRepaint(_LinePainter oldDelegate) =>
      color != oldDelegate.color ||
      marker != oldDelegate.marker ||
      space != oldDelegate.space ||
      isCentered != oldDelegate.isCentered ||
      direction != oldDelegate.direction;
}
