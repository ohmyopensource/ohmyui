// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file virtual_list.dart
// @description OhmyuiVirtualList: a long list that draws only the rows in view,
// of any height. It loads more rows near the start or the end, stays at the end
// as a chat does, and scrolls to a row, in eight colors.

import 'dart:math' as math;

import 'package:flutter/foundation.dart';
import 'package:flutter/widgets.dart';

import '../empty_state/empty_state.dart';
import '../i18n/i18n.dart';
import '../i18n/messages.dart';
import '../spinner/spinner.dart';
import '../theme/theme.dart';
import '../tokens/colors.dart';
import '../tokens/tokens.dart';
import '../utils/css_paint.dart';
import '../utils/fill_width.dart';
import '../utils/keyboard_scroll.dart';
import '../utils/motion.dart';
import '../utils/neutral_set.dart';
import 'virtual_extents.dart';
import 'virtual_rows.dart';

export 'virtual_extents.dart'
    show OhmyuiVirtualListAlign, OhmyuiVirtualListRange;

/// Color of the focus, of the spinner and of the empty state of an
/// [OhmyuiVirtualList].
enum OhmyuiVirtualListVariant {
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

/// Scrolls an [OhmyuiVirtualList] to its rows.
///
/// It does nothing while no list has it, or while the list is empty.
class OhmyuiVirtualListController {
  /// Creates a controller, to give to one list.
  OhmyuiVirtualListController();

  void Function(VirtualPlace place, {required bool animated})? _scrollTo;

  /// Scrolls to the row at an [index], kept within the rows.
  ///
  /// The rows added in the same frame count too, so an application can add a
  /// row and scroll to it at once.
  void scrollToIndex(
    int index, {
    OhmyuiVirtualListAlign align = OhmyuiVirtualListAlign.auto,
    bool animated = false,
  }) => _scrollTo?.call(VirtualPlace(index, align), animated: animated);

  /// Scrolls to the end of the list.
  void scrollToEnd({bool animated = false}) =>
      _scrollTo?.call(const VirtualPlace.end(), animated: animated);
}

/// Long list that draws only the rows in view and a few around them: ten
/// thousand items cost as much as the ones on the screen.
///
/// The rows can have different heights, measured as they are drawn. When the
/// rows above the view change height, or rows are added above, the rows in view
/// stay where they are. With [stickToEnd] the list starts at the end and stays
/// there when rows are added, as a chat.
///
/// ```dart
/// OhmyuiVirtualList<Student>(
///   semanticLabel: 'Students',
///   items: students,
///   itemKey: (Student student) => student.id,
///   itemBuilder: (BuildContext context, Student student, int index) =>
///       StudentRow(student),
///   loading: loading,
///   onEndReached: loadMore,
/// )
/// ```
class OhmyuiVirtualList<T> extends StatefulWidget {
  /// Creates a list.
  const OhmyuiVirtualList({
    super.key,
    required this.items,
    this.itemKey,
    required this.itemBuilder,
    this.itemSize = 48,
    this.height = 384,
    this.threshold = 5,
    this.stickToEnd = false,
    this.loading = false,
    this.empty,
    this.variant = OhmyuiVirtualListVariant.primary,
    this.framed = false,
    this.semanticLabel = '',
    this.controller,
    this.onRangeChanged,
    this.onStartReached,
    this.onEndReached,
  }) : assert(itemSize > 0, 'A row has a height.');

  /// Items, one for each row, in order.
  final List<T> items;

  /// Key of an item, different for each one. The rows in view stay in their
  /// place, and their widgets keep their state, when items are added or removed
  /// above them. When null, the position of the item.
  final Object Function(T item)? itemKey;

  /// Builds the row of an item, as wide as the list and as high as its content.
  final Widget Function(BuildContext context, T item, int index) itemBuilder;

  /// Height in pixels of the rows before the first ones are measured. The rows
  /// not measured yet then take the average height of the others.
  final double itemSize;

  /// Height of the list in pixels. With [double.infinity] the list fills its
  /// container, such as an [Expanded].
  final double height;

  /// Rows from the start or from the end within which [onStartReached] and
  /// [onEndReached] are called.
  final int threshold;

  /// Whether the list starts at the end, and stays there when rows are added
  /// and it is there.
  final bool stickToEnd;

  /// Whether more rows are loading, with a message after the last row.
  /// [onStartReached] and [onEndReached] are not called in the meantime.
  final bool loading;

  /// Widget in place of the list when there are no items, such as an
  /// [OhmyuiEmptyState]. When null, a message in the language of the
  /// application.
  final Widget? empty;

  /// Color of the focus, of the spinner and of the empty state.
  final OhmyuiVirtualListVariant variant;

  /// Whether the list is in a frame like a card.
  final bool framed;

  /// Name of the list that screen readers read. When empty, "List" in the
  /// language of the application.
  final String semanticLabel;

  /// Scrolls the list to a row.
  final OhmyuiVirtualListController? controller;

  /// Called with the rows in view when they change.
  final ValueChanged<OhmyuiVirtualListRange>? onRangeChanged;

  /// Called when the view comes near the first row, after it has left it, to
  /// load the rows before it.
  final VoidCallback? onStartReached;

  /// Called when the view comes near the last row, once for each number of
  /// items, to load more of them.
  final VoidCallback? onEndReached;

  @override
  State<OhmyuiVirtualList<T>> createState() => _OhmyuiVirtualListState<T>();
}

class _OhmyuiVirtualListState<T> extends State<OhmyuiVirtualList<T>> {
  static const double _frameWidth = 1.5;

  /// Key of the row that says that more rows are loading.
  static const Object _loadingKey = _LoadingRow;

  final GlobalKey _rowsKey = GlobalKey();
  late VirtualKeys _keys = VirtualKeys(_listKeys());

  /// Rows in view at the last layout.
  OhmyuiVirtualListRange _visible = const OhmyuiVirtualListRange(0, 0);

  /// Rows in view that the application knows.
  OhmyuiVirtualListRange? _lastRange;
  bool _isReportScheduled = false;

  /// Number of items for which the end was reached, or -1.
  int _endFor = -1;

  /// Whether the view has left the start since the last time that it was
  /// reached.
  bool _hasLeftStart = false;

  @override
  void initState() {
    super.initState();
    widget.controller?._scrollTo = _scrollTo;
    _scheduleReport();
  }

  @override
  void didUpdateWidget(OhmyuiVirtualList<T> oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (widget.controller != oldWidget.controller) {
      _leave(oldWidget.controller);
      widget.controller?._scrollTo = _scrollTo;
    }
    // The application can change the same list, in place of making a new one.
    final List<Object> keys = _listKeys();
    if (!listEquals(keys, _keys.list)) _keys = VirtualKeys(keys);
    if (widget.items.length < _endFor) _endFor = -1;
    _scheduleReport();
  }

  @override
  void dispose() {
    _leave(widget.controller);
    super.dispose();
  }

  /// Not when another list has already taken the [controller].
  void _leave(OhmyuiVirtualListController? controller) {
    if (controller?._scrollTo == _scrollTo) controller?._scrollTo = null;
  }

  List<Object> _listKeys() => <Object>[
    for (final (int index, T item) in widget.items.indexed)
      widget.itemKey?.call(item) ?? index,
    if (widget.loading) _loadingKey,
  ];

  // Calls of the application.

  void _handleLayout(OhmyuiVirtualListRange range) {
    _visible = range;
    _scheduleReport();
  }

  /// Calls the application after the frame, when it can change its state.
  void _scheduleReport() {
    if (_isReportScheduled) return;
    _isReportScheduled = true;
    WidgetsBinding.instance.addPostFrameCallback((_) {
      _isReportScheduled = false;
      if (mounted) _report();
    });
  }

  void _report() {
    final int count = widget.items.length;
    final OhmyuiVirtualListRange range = OhmyuiVirtualListRange(
      math.min(_visible.start, count),
      math.min(_visible.end, count),
    );
    final bool hasMoved = range != _lastRange;
    _lastRange = range;

    final bool isReady = count > 0 && !widget.loading;
    final bool reachesEnd =
        isReady && range.end >= count - widget.threshold && _endFor != count;
    if (reachesEnd) _endFor = count;

    final bool isNearStart = range.start <= widget.threshold;
    final bool reachesStart = isReady && isNearStart && _hasLeftStart;
    if (!isNearStart) _hasLeftStart = true;
    if (reachesStart) _hasLeftStart = false;

    if (hasMoved) widget.onRangeChanged?.call(range);
    if (reachesStart) widget.onStartReached?.call();
    if (reachesEnd) widget.onEndReached?.call();
  }

  // Scroll to a row.

  RenderVirtualRows? get _rows =>
      _rowsKey.currentContext?.findRenderObject() as RenderVirtualRows?;

  void _scrollTo(VirtualPlace place, {required bool animated}) {
    if (!animated || reducesMotionOf(context)) {
      _jumpTo(place);
      return;
    }
    // After the frame, with the rows that the application has just added.
    WidgetsBinding.instance
      ..addPostFrameCallback((_) => _animateTo(place))
      ..ensureVisualUpdate();
  }

  void _jumpTo(VirtualPlace place) {
    final RenderVirtualRows? rows = _rows;
    if (rows == null) return;
    // End the scroll under way: it would move the list again.
    final ScrollPosition position = Scrollable.of(_rowsKey.currentContext!)
        .position;
    if (position.hasPixels) position.jumpTo(position.pixels);
    rows.scrollTo(place);
  }

  Future<void> _animateTo(VirtualPlace place) async {
    final double? target = _rows?.positionOf(place);
    if (target == null) return;
    final ScrollPosition position = Scrollable.of(_rowsKey.currentContext!)
        .position;
    await position.animateTo(
      target,
      duration: OhmyuiTokens.transitionDurationSlow,
      curve: OhmyuiTokens.transitionEasingEaseInOut,
    );
    // The rows on the way are measured now, and the place can be another one.
    // Not when the user has taken the list in the meantime.
    final double end = math.min(target, position.maxScrollExtent);
    if ((position.pixels - end).abs() < 1) _jumpTo(place);
  }

  // Look.

  @override
  Widget build(BuildContext context) {
    final OhmyuiThemeData theme = OhmyuiTheme.of(context);
    final OhmyuiVirtualListMessages texts = OhmyuiI18n.of(context).virtualList;
    final double radius = widget.framed ? OhmyuiTokens.radiusMd : 0;
    return DefaultTextStyle.merge(
      style: TextStyle(
        color: theme.colors.textDefault,
        fontFamily: theme.bodyFontFamily,
        fontSize: OhmyuiTokens.fontSizeMd,
        height: OhmyuiTokens.fontLineHeightNormal,
        leadingDistribution: TextLeadingDistribution.even,
      ),
      child: FillWidth(
        child: widget.items.isEmpty && !widget.loading
            ? _frame(theme, radius, _empty(texts))
            : SizedBox(
                height: widget.height,
                child: KeyboardScroll(
                  radius: radius,
                  ringColor: _colorOf(theme.colors).focus,
                  onEdge: ({required bool isEnd}) => _scrollTo(
                    isEnd
                        ? const VirtualPlace.end()
                        : const VirtualPlace(0, OhmyuiVirtualListAlign.start),
                    animated: true,
                  ),
                  builder: (
                    BuildContext context,
                    ScrollController horizontal,
                    ScrollController vertical,
                  ) => _frame(theme, radius, _list(texts, vertical)),
                ),
              ),
      ),
    );
  }

  Widget _frame(OhmyuiThemeData theme, double radius, Widget child) {
    if (!widget.framed) return child;
    final OhmyuiNeutralColors neutral = theme.colors.neutral;
    return CustomPaint(
      painter: SurfacePainter(
        radius: radius,
        color: theme.isDark ? neutral.shade100 : neutral.shade0,
        borderColor: theme.colors.borderDefault,
        borderWidth: _frameWidth,
        shadows: OhmyuiTokens.shadowSm,
      ),
      child: Padding(
        padding: const EdgeInsets.all(_frameWidth),
        child: ClipRRect(
          borderRadius: BorderRadius.circular(radius - _frameWidth),
          child: child,
        ),
      ),
    );
  }

  Widget _empty(OhmyuiVirtualListMessages texts) => Padding(
    padding: const EdgeInsets.all(OhmyuiTokens.spacing2),
    child:
        widget.empty ??
        OhmyuiEmptyState(
          title: texts.emptyTitle,
          description: texts.emptyDescription,
          size: OhmyuiEmptyStateSize.sm,
          variant: OhmyuiEmptyStateVariant.values.byName(widget.variant.name),
        ),
  );

  Widget _list(OhmyuiVirtualListMessages texts, ScrollController scroll) {
    final List<Object> keys = _keys.list;
    return Semantics(
      container: true,
      explicitChildNodes: true,
      label: widget.semanticLabel != '' ? widget.semanticLabel : texts.label,
      value: widget.loading ? texts.loading : null,
      liveRegion: widget.loading ? true : null,
      child: CustomScrollView(
        controller: scroll,
        semanticChildCount: widget.items.length,
        slivers: <Widget>[
          VirtualRows(
            key: _rowsKey,
            keys: _keys,
            itemSize: widget.itemSize,
            sticksToEnd: widget.stickToEnd,
            onLaidOut: _handleLayout,
            delegate: SliverChildBuilderDelegate(
              (BuildContext context, int index) => _KeptRow(
                key: ValueKey<Object>(keys[index]),
                child: index < widget.items.length
                    ? widget.itemBuilder(context, widget.items[index], index)
                    : _LoadingRow(
                        text: texts.loading,
                        variant: OhmyuiSpinnerVariant.values.byName(
                          widget.variant.name,
                        ),
                      ),
              ),
              childCount: keys.length,
              // The rows keep their state when others come before them.
              findChildIndexCallback: (Key key) =>
                  _keys.indexes[(key as ValueKey<Object>).value],
            ),
          ),
        ],
      ),
    );
  }

  OhmyuiColorSet _colorOf(OhmyuiColors colors) => switch (widget.variant) {
    OhmyuiVirtualListVariant.primary => colors.primary,
    OhmyuiVirtualListVariant.secondary => colors.secondary,
    OhmyuiVirtualListVariant.tertiary => colors.tertiary,
    OhmyuiVirtualListVariant.success => colors.success,
    OhmyuiVirtualListVariant.warning => colors.warning,
    OhmyuiVirtualListVariant.error => colors.error,
    OhmyuiVirtualListVariant.info => colors.info,
    OhmyuiVirtualListVariant.neutral => neutralSetOf(colors),
  };
}

/// Row that is not thrown away while a control inside it has the focus, even
/// when it is no longer in view.
class _KeptRow extends StatefulWidget {
  const _KeptRow({super.key, required this.child});

  final Widget child;

  @override
  State<_KeptRow> createState() => _KeptRowState();
}

class _KeptRowState extends State<_KeptRow>
    with AutomaticKeepAliveClientMixin<_KeptRow> {
  bool _hasFocus = false;

  @override
  bool get wantKeepAlive => _hasFocus;

  @override
  Widget build(BuildContext context) {
    super.build(context);
    return Focus(
      canRequestFocus: false,
      skipTraversal: true,
      includeSemantics: false,
      onFocusChange: (bool hasFocus) {
        _hasFocus = hasFocus;
        updateKeepAlive();
      },
      child: widget.child,
    );
  }
}

/// Message after the last row while more rows load. Screen readers read it
/// from the list, which can have this row out of sight.
class _LoadingRow extends StatelessWidget {
  const _LoadingRow({required this.text, required this.variant});

  final String text;
  final OhmyuiSpinnerVariant variant;

  @override
  Widget build(BuildContext context) {
    return ExcludeSemantics(
      child: Padding(
        padding: const EdgeInsets.all(OhmyuiTokens.spacing3),
        child: Row(
          mainAxisAlignment: MainAxisAlignment.center,
          spacing: OhmyuiTokens.spacing2,
          children: <Widget>[
            OhmyuiSpinner(size: OhmyuiSpinnerSize.sm, variant: variant),
            Flexible(
              child: Text(
                text,
                style: TextStyle(
                  color: OhmyuiTheme.of(context).colors.textSubtle,
                  fontSize: OhmyuiTokens.fontSizeSm,
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }
}
